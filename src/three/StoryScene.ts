import * as T from "three";
import gsap from "gsap";
import {loadRoom,type RoomAsset,type ScreenSurface,type RoomLoadProgress} from "./room-asset";
import {isScreenId,type ScreenId,type ScreenProjection,type SceneSelectionSource} from "./screen-types";
export type Theme="light"|"dark";
export interface StoryScene {
 setTheme(theme:Theme):void;
 setInteractive(enabled:boolean):void;
 navigate(id:ScreenId|null,options?:{reducedMotion?:boolean}):Promise<boolean>;
 resize():void;
 dispose():void;
}
const clamp=T.MathUtils.clamp;
const wrap=(n:number)=>((n+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
const initialYaw=.22,initialPitch=.12;
export function createStoryScene(canvas:HTMLCanvasElement,onReady:(ready:boolean)=>void,
 onFocus:(id:ScreenId|null,source:SceneSelectionSource,trusted:boolean)=>void=()=>{},onProjection:(projection:ScreenProjection|null)=>void=()=>{},options:{initiallyInteractive?:boolean;onLoadProgress?:(progress:RoomLoadProgress|{phase:"frame"})=>void}={}):StoryScene|null{
 const context=canvas.getContext("webgl2",{alpha:true,antialias:true});if(!context)return null;
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.03,150);
 const ambient=new T.HemisphereLight(0xedf3fa,0xb7b9b5,1.25),key=new T.DirectionalLight(0xfffaf3,1.7),rim=new T.DirectionalLight(0xc4dcf0,.28);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00075;key.shadow.normalBias=.033;scene.add(ambient,key,key.target,rim);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),controller=new AbortController();
 const practicalLights:{light:T.PointLight|T.SpotLight;base:number}[]=[];let currentTheme:Theme="light";
 let projector:{light:T.SpotLight;target:T.Vector3;color:T.Color;radius:number;period:number}|undefined;const violet=new T.Color("#b58bff");
 let interactive=options.initiallyInteractive!==false;
 let room:RoomAsset|undefined,disposed=false,lost=false,ready=false,inView=false,raf=0,width=0,height=0,active:ScreenId|null=null,committed:ScreenId|null=null,tween:gsap.core.Timeline|undefined;
 let pending:((ok:boolean)=>void)|undefined,complete=false,projectionDirty=true,navigationTimer=0;
 let spinTimer=0,spinLast=0,spinAngle=0,spinBase=0,rotorVisible=false,projectorVisible=false,projectorAngle=0,projectorDelay=85;
 const home=new T.Vector3(),size=new T.Vector3(),corners:T.Vector3[]=[],scratch=new T.Vector3(),world=new T.Vector3(),spinProjection=new T.Vector3();
 const pointer=new T.Vector2(),ray=new T.Raycaster(),axis=new T.Vector3(0,1,0);
 let exteriorDistance=20,orbitYaw=initialYaw,orbitPitch=initialPitch,projectionKey="";
 const view={px:0,py:0,pz:20,x:0,y:0,z:0,ux:0,uy:1,uz:0,fit:0,fw:1,fh:1,zoom:1};
 function vectorFor(yaw:number,pitch:number,dist=exteriorDistance){return new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist)}
 function position(v:T.Vector3){return{px:v.x,py:v.y,pz:v.z}}
 function target(v:T.Vector3){return{x:v.x,y:v.y,z:v.z}}
 function up(v:T.Vector3){return{ux:v.x,uy:v.y,uz:v.z}}
 function clearSpin(){if(spinTimer){clearTimeout(spinTimer);spinTimer=0}}
 function request(dirty=true){if(dirty)projectionDirty=true;clearSpin();if(!raf&&room&&inView&&!document.hidden&&!lost&&!disposed)raf=requestAnimationFrame(render)}
 function clearProjection(){if(projectionKey){projectionKey="";onProjection(null)}}
 function settle(ok:boolean){if(navigationTimer){clearTimeout(navigationTimer);navigationTimer=0}const done=pending;pending=undefined;complete=false;if(ok)committed=active;else active=committed;done?.(ok)}
 function cancel(){tween?.kill();tween=undefined;clearProjection();settle(false)}
 function pointVisible(point:T.Vector3,epsilon=.15){
  spinProjection.copy(point).project(camera);
  if(Math.abs(spinProjection.x)>=1.05||Math.abs(spinProjection.y)>=1.05||Math.abs(spinProjection.z)>=1)return false;
  pointer.set(spinProjection.x,spinProjection.y);ray.setFromCamera(pointer,camera);
  const distance=ray.ray.direction.dot(world.copy(point).sub(ray.ray.origin)),hit=ray.intersectObjects(room!.rotorOccluders,false)[0];
  return !hit||hit.distance>=distance-epsilon;
 }
 function updateEffects(){
  rotorVisible=false;projectorVisible=false;if(!room||active!==null)return;
  if(room.roofRotor)rotorVisible=pointVisible(room.roofRotor.getWorldPosition(new T.Vector3()));
  if(projector)projectorVisible=pointVisible(projector.light.position,.35)||pointVisible(projector.target,.35);
 }
 function canSpin(){return interactive&&!!((room?.roofRotor&&rotorVisible)||(projector&&projectorVisible))&&!reduced.matches&&active===null&&!pending&&!tween&&!drag&&!document.hidden&&inView&&!lost&&!disposed}
 function updateSpin(){
  if(!canSpin()){
   spinLast=0;clearSpin();
   // Keep a steady local light for reduced motion and focused detail views.
   if(projector&&(reduced.matches||active!==null)){projector.light.target.position.copy(projector.target);projector.light.color.copy(projector.color)}
   return;
  }
  const now=performance.now(),elapsed=spinLast?now-spinLast:0,dt=Math.min(250,elapsed);spinLast=now;
  if(projector&&projectorVisible&&elapsed>0){if(elapsed>160)projectorDelay=Math.min(250,projectorDelay+24);else if(elapsed<120)projectorDelay=Math.max(85,projectorDelay-6)}
  if(room?.roofRotor&&rotorVisible){spinAngle=(spinAngle+dt*Math.PI*2/room.rotationPeriodMs)%(Math.PI*2);room.roofRotor.rotation.y=spinBase+spinAngle}
  if(projector&&projectorVisible){
   projectorAngle=(projectorAngle+dt*Math.PI*2/projector.period)%(Math.PI*2);
   projector.light.target.position.copy(projector.target);
   projector.light.target.position.x+=Math.sin(projectorAngle)*projector.radius;
   projector.light.target.position.z+=Math.cos(projectorAngle)*projector.radius*.45;
   projector.light.color.copy(projector.color).lerp(violet,.18+.18*Math.sin(projectorAngle));
  }
 }
 function getProjection(surface:ScreenSurface):ScreenProjection{
  const points: [number,number][]=[];let visible=true;
  for(const [u,v] of [[-.49,.49],[.49,.49],[-.49,-.49],[.49,-.49],[0,0]]){
   const pos=world.copy(surface.center).addScaledVector(surface.right,u*surface.width).addScaledVector(surface.up,v*surface.height);
   scratch.copy(pos).project(camera);if(Math.abs(scratch.x)>1.01||Math.abs(scratch.y)>1.01||Math.abs(scratch.z)>1)visible=false;
   pointer.set(scratch.x,scratch.y);ray.setFromCamera(pointer,camera);
   const hit=ray.intersectObjects(room!.pickMeshes,false)[0],distance=ray.ray.direction.dot(pos.sub(ray.ray.origin));
   if(hit&&!surface.meshes.has(hit.object)&&hit.distance<distance-.012)visible=false;
   points.push([(scratch.x*.5+.5)*width,(.5-scratch.y*.5)*height]);
  }
  return{id:surface.id,topLeft:points[0],topRight:points[1],bottomLeft:points[2],bottomRight:points[3],visible};
 }
 function publishProjection(){
  if(!room||!active||tween||view.fit<.999){clearProjection();return}
  const screen=room.screens.get(active);if(!screen){clearProjection();return}
  const p=getProjection(screen),key=JSON.stringify([p.id,p.visible,...[p.topLeft,p.topRight,p.bottomLeft,p.bottomRight].flat().map(n=>Math.round(n*10))]);
  if(key!==projectionKey){projectionKey=key;onProjection(p)}
 }
 function render(){
  raf=0;if(!room||!inView||document.hidden||lost||disposed||!width||!height)return;
  camera.position.set(view.px,view.py,view.pz);camera.up.set(view.ux,view.uy,view.uz).normalize();camera.lookAt(view.x,view.y,view.z);
  camera.near=.025;camera.far=Math.max(80,size.length()*8);camera.updateMatrixWorld();
  let roomHalf=0;const aspect=width/height,homeCamera=scratch.copy(home).applyMatrix4(camera.matrixWorldInverse);
  for(const c of corners){world.copy(c).applyMatrix4(camera.matrixWorldInverse).sub(homeCamera);roomHalf=Math.max(roomHalf,Math.abs(world.x),Math.abs(world.y)*aspect)}
  const screenHalf=Math.max(view.fw/2,view.fh*aspect/2)*1.10;
  const half=T.MathUtils.lerp(roomHalf*1.075,screenHalf,view.fit)/view.zoom;
  Object.assign(camera,{left:-half,right:half,top:half/aspect,bottom:-half/aspect});camera.updateProjectionMatrix();
  if(projectionDirty&&!tween&&!drag)updateEffects();
  updateSpin();renderer.render(scene,camera);
  if(projectionDirty&&!tween&&!drag){projectionDirty=false;publishProjection()}
  if(!ready){ready=true;onReady(true)}
  if(complete)settle(true);
  if(canSpin())spinTimer=window.setTimeout(()=>{spinTimer=0;request(false)},room.roofRotor&&rotorVisible?42:projectorDelay);
 }
 function navigate(id:ScreenId|null,options?:{reducedMotion?:boolean}):Promise<boolean>{
  if(!interactive||!room||disposed||lost||(id!==null&&!isScreenId(id)))return Promise.resolve(false);
  const screen=id===null?null:room.screens.get(id);if(id!==null&&!screen)return Promise.resolve(false);
  cancel();active=id;
  const finalPos=screen?.view??home.clone().add(vectorFor(initialYaw,initialPitch));
  const finalAim=screen?.center??home,finalUp=screen?.up??axis;
  const next={...position(finalPos),...target(finalAim),...up(finalUp),fit:screen?1:0,fw:screen?.width??1,fh:screen?.height??1,zoom:1};
  return new Promise(resolve=>{
   pending=resolve;
   if(options?.reducedMotion||reduced.matches||!inView||document.hidden){Object.assign(view,next);complete=true;orbitYaw=initialYaw;orbitPitch=initialPitch;request();return}
   const timeline=gsap.timeline({defaults:{ease:"power2.inOut",onUpdate:()=>request()},onComplete:()=>{tween=undefined;complete=true;orbitYaw=initialYaw;orbitPitch=initialPitch;request()}});
   // Leave interior screens through the existing open front aisle before
   // orbiting around the exterior; side machines and roof remain outside.
   const current=new T.Vector3(view.px,view.py,view.pz);
   const interior=current.x>-4.3&&current.x<4.3&&current.z>room!.bounds.min.z&&current.z<room!.bounds.max.z+.1&&current.y<5.4;
   const exit=interior?new T.Vector3(current.x,clamp(current.y,1.3,3.1),room!.bounds.max.z+.65):current;
   if(interior)timeline.to(view,{...position(exit),fit:0,zoom:1,...up(axis),duration:.30});
   const radial=exit.clone().sub(home);if(radial.length()<.1)radial.set(0,0,1);
   const fromYaw=Math.atan2(radial.x,radial.z),fromPitch=Math.atan2(radial.y,Math.hypot(radial.x,radial.z)),farFrom=home.clone().add(radial.normalize().multiplyScalar(exteriorDistance));
   timeline.to(view,{...position(farFrom),...target(home),...up(axis),fit:0,zoom:1,duration:.24});
   const about=screen?.id==="about";
   const approach=screen?(about?new T.Vector3(screen.view.x,screen.view.y,room!.bounds.max.z+.7):screen.center.clone().addScaledVector(screen.normal,exteriorDistance)):finalPos;
   const toward=approach.clone().sub(home),toYaw=Math.atan2(toward.x,toward.z),toPitch=Math.atan2(toward.y,Math.hypot(toward.x,toward.z));
   const arc={yaw:fromYaw,pitch:fromPitch};
   timeline.to(arc,{yaw:fromYaw+wrap(toYaw-fromYaw),pitch:toPitch,duration:.32,onUpdate:()=>{
    Object.assign(view,position(home.clone().add(vectorFor(arc.yaw,arc.pitch))));request()
   }});
   if(screen){
    timeline.to(view,{...position(approach),...target(screen.center),...up(screen.up),fw:screen.width,fh:screen.height,duration:.28});
    timeline.to(view,{...next,duration:.45});
   }else timeline.to(view,{...next,duration:.24});
   tween=timeline;
   // GSAP lag smoothing may extend a flight on a software/slow GPU. Do not
   // let decorative motion delay navigation indefinitely: finish the exact
   // camera state on a wall-clock deadline, then acknowledge only after the
   // next actual renderer frame. Cancellation clears the deadline.
   navigationTimer=window.setTimeout(()=>{
    navigationTimer=0;
    if(!pending||tween!==timeline||disposed||lost)return;
    timeline.kill();tween=undefined;Object.assign(view,next);complete=true;
    orbitYaw=initialYaw;orbitPitch=initialPitch;request();
   },2300);
  });
 }
 function setTheme(theme:Theme){currentTheme=theme;const dark=theme==="dark";ambient.intensity=dark?1.03:1.25;key.intensity=dark?1.43:1.7;rim.intensity=dark?.38:.28;
  practicalLights.forEach(({light,base})=>light.intensity=base*(dark?1.1:.78));renderer.shadowMap.needsUpdate=true;request()
 }
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;width=w;height=h;const dpr=Math.min(devicePixelRatio,1.5,Math.sqrt(1300000/w/h));if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setDrawingBufferSize(w,h,dpr);request()}
 let drag:{id:number;x:number;y:number;yaw:number;pitch:number}|undefined,moved=false;
 function down(e:PointerEvent){if(!interactive||!e.isPrimary||e.button!==0)return;moved=false;if(active!==null||pending)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:orbitYaw,pitch:orbitPitch};clearSpin();spinLast=0;canvas.setPointerCapture(e.pointerId)}
 function move(e:PointerEvent){if(!interactive)return;if(!drag||drag.id!==e.pointerId){if(room)canvas.style.cursor=pick(e)?"zoom-in":active!==null?"zoom-out":"grab";return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<5)return;
  if(!moved){cancel();moved=true}canvas.style.cursor="grabbing";
  orbitYaw=wrap(drag.yaw-dx/Math.max(width,1)*Math.PI*2);orbitPitch=clamp(drag.pitch+dy/Math.max(height,1)*1.35,-.18,1.37);
  Object.assign(view,position(home.clone().add(vectorFor(orbitYaw,orbitPitch))),target(home),up(axis),{fit:0});request()
 }
 function end(e:PointerEvent){if(drag?.id===e.pointerId){drag=undefined;canvas.style.cursor="grab";request()}}
 function pick(e:MouseEvent):{id:ScreenId;source:"guide"|"device"}|null{
  if(!room)return null;const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return null;
  pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pointer,camera);
  if(!room.hitBounds.some(box=>ray.ray.intersectsBox(box)))return null;
  const hit=ray.intersectObjects(room.pickMeshes,false)[0];if(!hit)return null;const id=room.hitByMesh.get(hit.object);return id?{id,source:room.guideMeshes.has(hit.object)?"guide":"device"}:null;
 }
 function click(e:MouseEvent){if(!interactive||moved||!room)return;const selection=pick(e);if(selection)onFocus(selection.id,selection.source,e.isTrusted);else if(active!==null)onFocus(null,"back",e.isTrusted)}
 function wheel(e:WheelEvent){if(!interactive||!room||active!==null||pending)return;const zoom=clamp(view.zoom*Math.exp(-e.deltaY*.0015),.85,3.4);if(zoom===view.zoom)return;e.preventDefault();cancel();view.zoom=zoom;request()}
 function escape(e:KeyboardEvent){if(interactive&&e.key==="Escape"&&!(e.target instanceof HTMLElement&&e.target.closest("dialog[open]")))onFocus(null,"back",e.isTrusted)}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;clearSpin();spinLast=0}
 function visibility(){if(document.hidden||!inView){if(pending){tween?.progress(1);tween=undefined;complete=true}stop()}else request()}
 function onLost(e:Event){e.preventDefault();lost=true;ready=false;cancel();stop();onReady(false)}
 function onRestored(){lost=false;renderer.shadowMap.needsUpdate=true;resize();request()}
 function motionChanged(){if(reduced.matches){clearSpin();spinLast=0;if(pending){tween?.progress(1);tween=undefined;complete=true}}request()}
 const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;visibility()});observer.observe(canvas);
 const sizes=new ResizeObserver(resize);sizes.observe(canvas);
 canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("lostpointercapture",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("click",click);canvas.addEventListener("wheel",wheel,{passive:false});canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onRestored);
 document.addEventListener("visibilitychange",visibility);window.addEventListener("keydown",escape);reduced.addEventListener("change",motionChanged);canvas.style.cursor="grab";
 let loadTimer=0;
 function dispose(){if(disposed)return;disposed=true;clearTimeout(loadTimer);controller.abort();cancel();stop();observer.disconnect();sizes.disconnect();canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("lostpointercapture",end);canvas.removeEventListener("pointercancel",end);canvas.removeEventListener("click",click);canvas.removeEventListener("wheel",wheel);canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onRestored);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("keydown",escape);reduced.removeEventListener("change",motionChanged);room?.dispose();key.shadow.dispose();renderer.dispose()}
 loadTimer=window.setTimeout(()=>{if(!room&&!disposed){dispose();onReady(false)}},15000);
 void loadRoom("/art/room.glb",controller.signal,options.onLoadProgress).then(asset=>{
  clearTimeout(loadTimer);if(disposed){asset.dispose();return}room=asset;scene.add(asset.root);spinBase=asset.roofRotor?.rotation.y??0;
  asset.bounds.getCenter(home);asset.bounds.getSize(size);exteriorDistance=Math.max(4,size.length()*3);
  for(const fixture of asset.practicals){
   const light=fixture.target?new T.SpotLight(fixture.color,fixture.intensity,fixture.distance,.72,.72,2):new T.PointLight(fixture.color,fixture.intensity,fixture.distance,2);
   light.position.copy(fixture.position);light.castShadow=false;
   if(light instanceof T.SpotLight&&fixture.target){light.target.position.copy(fixture.target);scene.add(light.target);
    if(fixture.kind==="projector")projector={light,target:fixture.target.clone(),color:fixture.color.clone(),radius:fixture.sweepRadius??.4,period:fixture.periodMs??16000};
   }
   scene.add(light);practicalLights.push({light,base:fixture.intensity});
  }
  setTheme(currentTheme);
  Object.assign(view,position(home.clone().add(vectorFor(initialYaw,initialPitch))),target(home));
  for(const x of [asset.bounds.min.x,asset.bounds.max.x])for(const y of [asset.bounds.min.y,asset.bounds.max.y])for(const z of [asset.bounds.min.z,asset.bounds.max.z])corners.push(new T.Vector3(x,y,z));
  const radius=size.length()*.65;key.target.position.copy(home);key.position.copy(home).add(new T.Vector3(-.65,1.35,.75).multiplyScalar(radius));rim.position.copy(home).add(new T.Vector3(.8,1,-1).multiplyScalar(radius));
  Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:radius*5});key.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;options.onLoadProgress?.({phase:"frame"});resize();request();
 }).catch(()=>{if(!disposed){dispose();onReady(false)}});
 function setInteractive(enabled:boolean){if(interactive===enabled)return;interactive=enabled;if(enabled)request();else stop()}
 resize();return{setTheme,setInteractive,navigate,resize,dispose}
}
