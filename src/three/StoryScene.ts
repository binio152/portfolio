import {inspection} from "./inspection";
import * as T from "three";
import gsap from "gsap";
import {buildAtelier} from "./atelier";
import {arrivalFacing,facingAt,focusDistance,groundHeight,homeDistance,isFocusIndex,pointAt,routeLength,walkDuration,type FocusIndex} from "./navigation";

export type Theme="light"|"dark";
export interface StoryScene{
 setProgress(progress:number):void;
 setTheme(theme:Theme):void;
 /** Reports actual arrival. A superseding action or disposal resolves false. */
 navigate(index:number|null,options?:{reducedMotion?:boolean}):Promise<boolean>;
 focus(index:number|null):void;
 resize():void;
 dispose():void;
}

/** One invalidation-driven renderer, one owner of scene navigation. */
export function createStoryScene(canvas:HTMLCanvasElement,onReady:(ready:boolean)=>void,onFocus:(index:number|null)=>void=()=>{}):StoryScene|null{
 const context=canvas.getContext("webgl2",{alpha:true,antialias:true});
 if(!context)return null;
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,55);
 // Neutral, broad cel lighting. No point-light stacks, bloom or render passes.
 const ambient=new T.HemisphereLight(0xedf3fa,0x9aa8b4,1.05);
 const key=new T.DirectionalLight(0xfff6ed,1.55);key.position.set(-4,8,5);key.castShadow=true;
 key.shadow.mapSize.set(512,512);
 Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:22});
 key.shadow.normalBias=.019;key.shadow.bias=-.00035;
 const rim=new T.DirectionalLight(0xb5d9e8,.43);rim.position.set(4,5,-5);
 scene.add(ambient,key,rim);
 const atelier=buildAtelier(scene);
 const bounds=new T.Box3().setFromObject(scene),corners:T.Vector3[]=[];
 for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])corners.push(new T.Vector3(x,y,z));
 const projected=new T.Vector3();
 const markerMaterial=new T.MeshBasicMaterial({color:0x8ce6e4,transparent:true,opacity:.82,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const marker=new T.Mesh(new T.RingGeometry(.18,.24,24),markerMaterial);
 marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
 let lastProgress=-1,current=0,width=0,height=0,raf=0,inView=false,disposed=false,lost=false,ready=false;
 const walk={distance:homeDistance(0)};
 let yaw=arrivalFacing(null,0),walking=false,direction=1,walkTween:gsap.core.Tween|undefined;
 type Navigation={index:FocusIndex|undefined;target:number;facing:number;resolve:(arrived:boolean)=>void;walkDone:boolean;cameraDone:boolean};
 let navigation:Navigation|undefined;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),aim=new T.Vector3();
 const view={azimuth:.55,elevation:.385,x:-.38,y:1.48,width:15.12};
 const timeline=gsap.timeline({paused:true,defaults:{duration:.84,ease:"sine.inOut"}})
 .to(view,{azimuth:.17,elevation:.56,x:-.16,y:1.53,width:13.56},.08)
 .to(view,{azimuth:.43,elevation:.46,x:-.03,y:1.51,width:14.84},1.08)
 .to({},{duration:.08},1.92);
 const inspect=inspection(canvas,camera,request,onFocus,()=>cancelNavigation(),distance=>{void wander(distance)});
 function render(){
  raf=0;if(!inView||document.hidden||disposed||lost||!width||!height)return;
  const progress=reduced.matches?Math.round(current*2)/2:current;
  if(lastProgress!==progress){
   timeline.progress(progress);atelier.update(progress);renderer.shadowMap.needsUpdate=true;lastProgress=progress;
  }
  atelier.explorer.pose(pointAt(walk.distance),yaw,walk.distance,walking);
  const push=1-.018*Math.sin(progress*Math.PI*2)**2,span=Math.max(view.width,(11.96*width)/height)*push;
  const halfHeight=span*height/width/2;
  Object.assign(camera,{left:-span/2,right:span/2,top:halfHeight,bottom:-halfHeight});
  aim.set(view.x,view.y,0);inspect.adjust(aim,view.azimuth,view.elevation);camera.updateProjectionMatrix();
  camera.position.add(aim);camera.lookAt(aim);camera.updateMatrixWorld();
  // Fit the whole room during orbit, even from rear/top angles. Focused
  // shots intentionally crop; blend the wide fit away during their zoom.
  const weight=inspect.fitWeight();
  if(weight>.001){
   let edge=1;for(const corner of corners){projected.copy(corner).project(camera);edge=Math.max(edge,Math.abs(projected.x)/.96,Math.abs(projected.y)/.96)}
   const fit=1+(edge-1)*weight;
   if(fit>1){camera.left*=fit;camera.right*=fit;camera.top*=fit;camera.bottom*=fit;camera.updateProjectionMatrix()}
  }
  renderer.render(scene,camera);inspect.project();
  if(!ready){ready=true;onReady(true)}
  if(navigation?.walkDone&&navigation.cameraDone)deliverArrival(navigation);
 }
 function request(){if(!raf&&inView&&!document.hidden&&!disposed&&!lost)raf=requestAnimationFrame(render)}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
 function cancelNavigation(){
  walkTween?.kill();walkTween=undefined;inspect.cancel();walking=false;marker.visible=false;
  if(navigation){const prior=navigation;navigation=undefined;prior.resolve(false)}
  request();
 }
 function deliverArrival(n:Navigation){
  if(navigation!==n||!n.walkDone||!n.cameraDone)return;
  navigation=undefined;n.resolve(true);
 }
 function finish(n:Navigation){
  if(navigation!==n||!n.walkDone||!n.cameraDone)return;
  walk.distance=n.target;walking=false;yaw=n.facing;marker.visible=false;
  if(!inView||document.hidden||!width||!height){deliverArrival(n);return}
  // The detail receipt follows the actual final rendered view, not merely
  // the tween clock. A later click can still supersede before that draw.
  request();
 }
 function finishImmediately(){
  if(!navigation)return;
  const n=navigation;walkTween?.kill();walkTween=undefined;walk.distance=n.target;walking=false;
  n.walkDone=true;yaw=n.facing;marker.visible=false;
  if(n.index===undefined){n.cameraDone=true;finish(n);return}
  inspect.transition(n.index,0,()=>{n.cameraDone=true;finish(n)});
 }
 function moveTo(target:number,index:FocusIndex|undefined,immediate:boolean):Promise<boolean>{
  cancelNavigation();
  const delta=target-walk.distance;
  const facing=index===undefined?(Math.abs(delta)>.025?facingAt(target,Math.sign(delta)):yaw):arrivalFacing(index,current);
  return new Promise(resolve=>{
   const n:Navigation={index,target,facing,resolve,walkDone:false,cameraDone:index===undefined};navigation=n;
   if(immediate||reduced.matches||!inView||document.hidden){finishImmediately();return}
   direction=Math.sign(delta)||1;walking=Math.abs(delta)>.025;
   const duration=walking?walkDuration(walk.distance,target):.48;
   if(index===undefined&&walking){
    const p=pointAt(target);marker.position.set(p.x,groundHeight(p)+.012,p.z);marker.visible=true;
   }
   walkTween=gsap.to(walk,{distance:target,duration,ease:"sine.inOut",onUpdate:()=>{
    if(walking)yaw=facingAt(walk.distance,direction);request();
   },onComplete:()=>{walkTween=undefined;n.walkDone=true;walking=false;yaw=n.facing;finish(n)}});
   if(index!==undefined)inspect.transition(index,duration,()=>{n.cameraDone=true;finish(n)});
   request();
  });
 }
 function navigate(index:number|null,options?:{reducedMotion?:boolean}):Promise<boolean>{
  if(disposed||lost||!isFocusIndex(index))return Promise.resolve(false);
  const target=focusDistance(index,current);
  if(!navigation&&Math.abs(walk.distance-target)<.0001&&inspect.isSettled(index))return Promise.resolve(true);
  return moveTo(target,index,!!options?.reducedMotion);
 }
 function wander(distance:number):Promise<boolean>{
  if(disposed||lost||!Number.isFinite(distance)||distance<0||distance>routeLength)return Promise.resolve(false);
  if(!navigation&&Math.abs(walk.distance-distance)<.025)return Promise.resolve(true);
  return moveTo(distance,undefined,false);
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio,w<540?1.25:1.5,Math.sqrt(1300000/w/h));
  const nextWidth=Math.floor(w*dpr),nextHeight=Math.floor(h*dpr);
  width=w;height=h;
  // Avoid clearing the framebuffer on redundant ResizeObserver callbacks.
  if(canvas.width!==nextWidth||canvas.height!==nextHeight){
   renderer.setDrawingBufferSize(w,h,dpr);
   // A resized framebuffer is cleared by WebGL. Draw immediately only when
   // visible rather than presenting an empty canvas for a scheduled frame.
   if(inView&&!document.hidden&&!disposed&&!lost){stop();render();return}
  }
  request();
 }
 function setTheme(theme:Theme){
  const night=theme==="dark";
  ambient.color.set(night?0xaec1d8:0xedf3fa);ambient.groundColor.set(night?0x8b97a9:0xb8bab3);
  ambient.intensity=night?.98:1.16;key.intensity=night?1.38:1.57;rim.intensity=night?.48:.32;
  key.color.set(night?0xe9edf6:0xfff9f0);request();
 }
 function visibility(){if(document.hidden||!inView){finishImmediately();stop()}else request()}
 function onLost(event:Event){event.preventDefault();lost=true;cancelNavigation();stop();ready=false;onReady(false)}
 function onRestored(){lost=false;lastProgress=-1;resize()}
 function motionChanged(){if(reduced.matches)finishImmediately();request()}
 const intersection=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;visibility()});
 const sizes=new ResizeObserver(resize);sizes.observe(canvas);intersection.observe(canvas);
 canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onRestored);
 document.addEventListener("visibilitychange",visibility);reduced.addEventListener("change",motionChanged);window.addEventListener("resize",resize);
 resize();
 return{
  setProgress(value){
   if(!Number.isFinite(value))return;const next=T.MathUtils.clamp(value,0,1);if(next===current)return;
   cancelNavigation();inspect.reset();current=next;
   const progress=reduced.matches?Math.round(next*2)/2:next;
   const nextDistance=homeDistance(progress);
   // Scroll owns the pose only when it really changes. No focus tween fights
   // a later scroll event, and reduced motion remains discrete.
   walking=!reduced.matches&&((progress>.08&&progress<.42)||(progress>.58&&progress<.92));walk.distance=nextDistance;yaw=arrivalFacing(null,progress);request();
  },
  navigate,focus(index){void navigate(index)},setTheme,resize,
  dispose(){
   if(disposed)return;disposed=true;cancelNavigation();stop();intersection.disconnect();sizes.disconnect();
   document.removeEventListener("visibilitychange",visibility);reduced.removeEventListener("change",motionChanged);window.removeEventListener("resize",resize);
   canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onRestored);
   inspect.dispose();timeline.kill();atelier.dispose();markerMaterial.dispose();key.shadow.dispose();renderer.dispose();
  }
 }
}
