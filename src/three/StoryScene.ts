import * as T from "three";
import gsap from "gsap";
import {loadRoom,type RoomAsset} from "./room-asset";
export type Theme="light"|"dark";
export interface StoryScene {
 setTheme(theme:Theme):void;
 navigate(index:number|null,options?:{reducedMotion?:boolean}):Promise<boolean>;
 resize():void;
 dispose():void;
}
type Station=0|1|2|null;
const valid=(i:number|null):i is Station=>i===null||i===0||i===1||i===2;
const clamp=T.MathUtils.clamp;
const wrap=(n:number)=>((n+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
/** Camera-only scene. The GLB, not the old procedural atelier, owns all art. */
export function createStoryScene(canvas:HTMLCanvasElement,onReady:(ready:boolean)=>void,onFocus:(index:number|null)=>void=()=>{}):StoryScene|null{
 const context=canvas.getContext("webgl2",{alpha:true,antialias:true});if(!context)return null;
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.01,150);
 const ambient=new T.HemisphereLight(0xedf3fa,0xb7b9b5,1.25),key=new T.DirectionalLight(0xfffaf3,1.7),rim=new T.DirectionalLight(0xc4dcf0,.28);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00075;key.shadow.normalBias=.033;scene.add(ambient,key,key.target,rim);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),controller=new AbortController();
 let room:RoomAsset|undefined,disposed=false,lost=false,ready=false,inView=false,raf=0,width=0,height=0,active:Station=null,committed:Station=null,tween:gsap.core.Tween|gsap.core.Timeline|undefined;
 let pending:((ok:boolean)=>void)|undefined,complete=false;
 const home=new T.Vector3(),aim=new T.Vector3(),size=new T.Vector3(),corners:T.Vector3[]=[],scratch=new T.Vector3(),world=new T.Vector3();
 const overviewYaw=.22,overviewPitch=.12;let exteriorDistance=20;
 const view={x:0,y:0,z:0,yaw:overviewYaw,pitch:overviewPitch,zoom:1,distance:20},ray=new T.Raycaster(),pointer=new T.Vector2();

 const container=canvas.parentElement;
 function request(){if(!raf&&room&&inView&&!document.hidden&&!lost&&!disposed)raf=requestAnimationFrame(render)}
 function settle(ok:boolean){const done=pending;pending=undefined;complete=false;if(ok)committed=active;else active=committed;done?.(ok)}
 function cancel(){tween?.kill();tween=undefined;settle(false)}
 function render(){
  raf=0;if(!room||!inView||document.hidden||lost||disposed||!width||!height)return;
  aim.set(view.x,view.y,view.z);const dist=view.distance;camera.near=Math.max(.03,dist-size.length()*2);camera.far=dist+size.length()*3;
  camera.position.set(Math.sin(view.yaw)*Math.cos(view.pitch),Math.sin(view.pitch),Math.cos(view.yaw)*Math.cos(view.pitch)).multiplyScalar(dist).add(aim);camera.lookAt(aim);camera.updateMatrixWorld();
  let half=0;const aspect=width/height;
  // Fit projected model bounds around the overview center, not the focus point.
  // Zoom is explicit; the overview always fits every angle including rear.
  const homeCamera=scratch.copy(home).applyMatrix4(camera.matrixWorldInverse);
  for(const c of corners){world.copy(c).applyMatrix4(camera.matrixWorldInverse).sub(homeCamera);half=Math.max(half,Math.abs(world.x),Math.abs(world.y)*aspect)}
  half=half*1.075/view.zoom;
  Object.assign(camera,{left:-half,right:half,top:half/aspect,bottom:-half/aspect});camera.updateProjectionMatrix();
  renderer.render(scene,camera);
  // Keep the expensive occlusion rays and DOM marker coordinates out of
  // transitional frames. The physical picker still tests the live camera.
  if(!tween&&!drag)for(let i=0;i<room.stations.length;i++){
   const p=room.stations[i].point;scratch.copy(p).project(camera);
   container?.style.setProperty("--spot-x"+i,(.5+scratch.x*.5)*100+"%");container?.style.setProperty("--spot-y"+i,(.5-scratch.y*.5)*100+"%");
   container?.style.setProperty("--spot-visibility"+i,active===null&&visibleStation(i)?"visible":"hidden");
  }
  if(!ready){ready=true;onReady(true)}
  if(complete)settle(true);
 }
 function visibleStation(i:number){
  if(!room)return false;const p=room.stations[i].point;
  // Orthographic rays originate in the camera plane at the target's position.
  pointer.copy(scratch.copy(p).project(camera));ray.setFromCamera(pointer,camera);
  const d=ray.ray.direction.dot(world.copy(p).sub(ray.ray.origin));
  const hit=ray.intersectObjects(room.pickMeshes,false).find(h=>h.distance>0);
  return !hit||hit.distance>=d-room.stations[i].radius;
 }
 function navigate(index:number|null,options?:{reducedMotion?:boolean}):Promise<boolean>{
  if(!room||disposed||lost||!valid(index))return Promise.resolve(false);
  cancel();active=index;
  const station=index===null?null:room.stations[index],target=station?.aim??home;
  const next={x:target.x,y:target.y,z:target.z,yaw:view.yaw+wrap((station?.yaw??overviewYaw)-view.yaw),pitch:station?.pitch??overviewPitch,zoom:station?.zoom??1,distance:station?.distance??exteriorDistance};
  return new Promise(resolve=>{
   pending=resolve;
   if(options?.reducedMotion||reduced.matches||!inView||document.hidden){Object.assign(view,next);complete=true;request();return}
   const timeline=gsap.timeline({defaults:{ease:"power2.inOut",onUpdate:request},onComplete:()=>{tween=undefined;complete=true;request()}});
   // Exit the previous authored close-up through its open sightline before
   // rotating outside, align to the new view's sightline, then enter. This
   // avoids cutting directly through the roof or rear walls.
   if(view.distance<exteriorDistance*.92)timeline.to(view,{distance:exteriorDistance,zoom:1,duration:.30});
   if(next.distance<exteriorDistance*.92){
    timeline.to(view,{x:next.x,y:next.y,z:next.z,yaw:next.yaw,pitch:next.pitch,distance:exteriorDistance,zoom:1,duration:.32});
    timeline.to(view,{distance:next.distance,zoom:next.zoom,duration:.48});
   }else timeline.to(view,{...next,duration:.55});
   tween=timeline;
  });
 }
 function setTheme(theme:Theme){const dark=theme==="dark";ambient.intensity=dark?1.03:1.25;key.intensity=dark?1.43:1.7;rim.intensity=dark?.38:.28;renderer.shadowMap.needsUpdate=true;request()}
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;width=w;height=h;const dpr=Math.min(devicePixelRatio,1.5,Math.sqrt(1300000/w/h));if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setDrawingBufferSize(w,h,dpr);request()}
 let drag:{id:number;x:number;y:number;yaw:number;pitch:number}|undefined,moved=false;
 function down(e:PointerEvent){if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch};moved=false;canvas.setPointerCapture(e.pointerId)}
 function move(e:PointerEvent){if(!drag||drag.id!==e.pointerId){if(room)canvas.style.cursor=pick(e)!==null?"zoom-in":active!==null?"zoom-out":"grab";return;}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<5)return;if(!moved){cancel();moved=true;drag.yaw=view.yaw;drag.pitch=view.pitch}canvas.style.cursor="grabbing";
 const close=view.distance<exteriorDistance*.5;
 const station=active===null?null:room?.stations[active];
 // A close-up is inside the exhibit opening; keep local look-around
 // bounded. Reset to overview restores unrestricted external orbit.
 const yaw=drag.yaw-dx/Math.max(width,1)*(close?1.4:Math.PI*2);
 const pitch=drag.pitch+dy/Math.max(height,1)*(close?.7:1.35);
 view.yaw=wrap(close&&station?station.yaw+clamp(wrap(yaw-station.yaw),-.20,.20):yaw);
 view.pitch=close&&station?clamp(pitch,station.pitch-.12,station.pitch+.12):clamp(pitch,-.18,1.37);request()}
 function end(e:PointerEvent){if(drag?.id===e.pointerId){drag=undefined;canvas.style.cursor="grab";request()}}
 function pick(e:MouseEvent):Station {
  if(!room)return null;const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return null;
  pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pointer,camera);
  let best=Infinity,index:Station=null;
  for(let i=0;i<room.stations.length;i++){const station=room.stations[i],hit=ray.ray.intersectSphere(new T.Sphere(station.point,station.radius),scratch);if(hit){const d=hit.distanceTo(ray.ray.origin);if(d<best){best=d;index=i as Station}}}
  if(index!==null){const hit=ray.intersectObjects(room.pickMeshes,false)[0];if(!hit||hit.distance>=best-.03)return index}
  return null;
 }
 function click(e:MouseEvent){if(moved||!room)return;const index=pick(e);if(index!==null&&index!==active)onFocus(index);else if(active!==null)onFocus(null)}
 function wheel(e:WheelEvent){if(!room)return;const zoom=clamp(view.zoom*Math.exp(-e.deltaY*.0015),.85,3.4);if(zoom===view.zoom)return;e.preventDefault();cancel();view.zoom=zoom;request()}
 function escape(e:KeyboardEvent){if(e.key==="Escape")onFocus(null)}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
 function visibility(){if(document.hidden||!inView){if(pending){tween?.progress(1);tween=undefined;complete=true}stop()}else request()}
 function onLost(e:Event){e.preventDefault();lost=true;ready=false;cancel();stop();onReady(false)}
 function onRestored(){lost=false;renderer.shadowMap.needsUpdate=true;resize();request()}
 function motionChanged(){if(reduced.matches&&pending){tween?.progress(1);tween=undefined;complete=true;request()}}
 const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;visibility()});observer.observe(canvas);
 const sizes=new ResizeObserver(resize);sizes.observe(canvas);
 canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("lostpointercapture",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("click",click);canvas.addEventListener("wheel",wheel,{passive:false});canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onRestored);
 document.addEventListener("visibilitychange",visibility);window.addEventListener("keydown",escape);reduced.addEventListener("change",motionChanged);canvas.style.cursor="grab";
 let loadTimer=0;
 function dispose(){if(disposed)return;disposed=true;clearTimeout(loadTimer);controller.abort();cancel();stop();observer.disconnect();sizes.disconnect();canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("lostpointercapture",end);canvas.removeEventListener("pointercancel",end);canvas.removeEventListener("click",click);canvas.removeEventListener("wheel",wheel);canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onRestored);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("keydown",escape);reduced.removeEventListener("change",motionChanged);room?.dispose();key.shadow.dispose();renderer.dispose()}
 loadTimer=window.setTimeout(()=>{if(!room&&!disposed){dispose();onReady(false)}},15000);
 void loadRoom("/art/room.glb",controller.signal).then(asset=>{
  clearTimeout(loadTimer);
  if(disposed){asset.dispose();return}room=asset;scene.add(asset.root);asset.bounds.getCenter(home);asset.bounds.getSize(size);exteriorDistance=Math.max(4,size.length()*3);Object.assign(view,{x:home.x,y:home.y,z:home.z,distance:exteriorDistance});
  for(const x of [asset.bounds.min.x,asset.bounds.max.x])for(const y of [asset.bounds.min.y,asset.bounds.max.y])for(const z of [asset.bounds.min.z,asset.bounds.max.z])corners.push(new T.Vector3(x,y,z));
  const radius=size.length()*.65;key.target.position.copy(home);key.position.copy(home).add(new T.Vector3(-.65,1.35,.75).multiplyScalar(radius));rim.position.copy(home).add(new T.Vector3(.8,1,-1).multiplyScalar(radius));
  Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:radius*5});key.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;resize();request();
 }).catch(()=>{if(!disposed){dispose();onReady(false)}});
 resize();
 return{setTheme,navigate,resize,dispose}
}
