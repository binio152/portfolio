import * as T from "three";
import gsap from "gsap";
import {refineGuideLabels} from "./guide-labels";
import {createIdleDevices} from "./idle-devices";
import {createStreetLamp} from "./StreetLamp";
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
/** World-space, softly feathered grounding plane; no change to asset bounds,
 * camera fit, raycasting or actual room geometry. Small static RGBA texture. */
function makeGroundTexture(){
 const n=64,bytes=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2));
  // Strongest near the authored plinth, transparent at perimeter. Fixed
  // texture in world space (not a view-dependent CSS ellipse).
  const a=1-T.MathUtils.smoothstep(r,.50,.99),i=(y*n+x)*4;
  bytes[i]=255;bytes[i+1]=255;bytes[i+2]=255;bytes[i+3]=Math.round(a*255);
 }
 const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}
/** Soft fixed red/cyan floor spill; same 64px texture/alpha and no extra pass. */
function tintGroundTexture(texture:T.DataTexture,dark:boolean){
 const bytes=texture.image.data as Uint8Array,n=texture.image.width;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=T.MathUtils.smoothstep(x/(n-1),.12,.88),i=(y*n+x)*4;
  bytes[i]=dark?Math.round(T.MathUtils.lerp(255,111,k)):255;
  bytes[i+1]=dark?Math.round(T.MathUtils.lerp(120,250,k)):255;
  bytes[i+2]=dark?Math.round(T.MathUtils.lerp(151,244,k)):255;
 }
 texture.needsUpdate=true;
}
const initialYaw=.22,initialPitch=.12,minGroundPitch=.08,maxGroundPitch=1.37;
export function createStoryScene(canvas:HTMLCanvasElement,onReady:(ready:boolean)=>void,
 onFocus:(id:ScreenId|null,source:SceneSelectionSource,trusted:boolean)=>void=()=>{},onProjection:(projection:ScreenProjection|null)=>void=()=>{},options:{initiallyInteractive?:boolean;onLoadProgress?:(progress:RoomLoadProgress|{phase:"frame"})=>void}={}):StoryScene|null{
 const context=canvas.getContext("webgl2",{alpha:true,antialias:true});if(!context)return null;
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.03,150);
 const ambient=new T.HemisphereLight(0xedf3fa,0xb7b9b5,1.25),key=new T.DirectionalLight(0xfffaf3,1.7),rim=new T.DirectionalLight(0xc4dcf0,.28);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00075;key.shadow.normalBias=.033;scene.add(ambient,key,key.target,rim);
 // Render-only scene grounding; excluded from RoomAsset interaction/bounds.
 const groundTexture=makeGroundTexture();
 const groundMaterial=new T.MeshBasicMaterial({color:0x1b2631,map:groundTexture,transparent:true,depthWrite:false,opacity:.92});
 const shadowMaterial=new T.ShadowMaterial({opacity:.32,transparent:true,depthWrite:false});
 const groundGeometry=new T.PlaneGeometry(1,1);const ground=new T.Mesh(groundGeometry,groundMaterial),contactShadow=new T.Mesh(groundGeometry,shadowMaterial);
 for(const surface of [ground,contactShadow]){surface.rotation.x=-Math.PI/2;surface.visible=false;scene.add(surface)}
 ground.renderOrder=-2;contactShadow.renderOrder=-1;contactShadow.receiveShadow=true;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),controller=new AbortController();
 const practicalLights:{light:T.PointLight|T.SpotLight;base:number}[]=[];let currentTheme:Theme="light";
 const screenEmissions=new Map<T.MeshStandardMaterial,{base:number;night:number}>();
 let deskWash:{light:T.SpotLight;dayColor:T.Color;base:number;distance:number}|undefined;
 let shelfWash:{light:T.SpotLight;dayTarget:T.Vector3;nightTarget:T.Vector3;distance:number;base:number}|undefined;
 let projector:{light:T.SpotLight;target:T.Vector3;color:T.Color;radius:number;period:number}|undefined;const violet=new T.Color("#b58bff");
 let idleDevices:ReturnType<typeof createIdleDevices>|undefined;
 let streetLamp:ReturnType<typeof createStreetLamp>|undefined;
 let interactive=options.initiallyInteractive!==false;
 let room:RoomAsset|undefined,disposed=false,lost=false,ready=false,inView=false,raf=0,width=0,height=0,active:ScreenId|null=null,committed:ScreenId|null=null,tween:gsap.core.Timeline|undefined;
 let pending:((ok:boolean)=>void)|undefined,complete=false,projectionDirty=true,navigationTimer=0,navigationStarted=0;
 let spinTimer=0,spinLast=0,spinAngle=0,spinBase=0,rotorVisible=false,projectorVisible=false,projectorAngle=0,projectorDelay=85;
 const home=new T.Vector3(),size=new T.Vector3(),corners:T.Vector3[]=[],scratch=new T.Vector3(),world=new T.Vector3(),spinProjection=new T.Vector3();
 const pointer=new T.Vector2(),ray=new T.Raycaster(),axis=new T.Vector3(0,1,0);
 let exteriorDistance=20,orbitYaw=initialYaw,orbitPitch=initialPitch,projectionKey="";
 const view={px:0,py:0,pz:20,x:0,y:0,z:0,ux:0,uy:1,uz:0,fit:0,fw:1,fh:1,zoom:1};
 let zoomTarget=view.zoom,zoomLast=0;
 function zooming(){return zoomLast!==0}
 function stopZoom(finish=false){if(finish&&zooming())view.zoom=zoomTarget;zoomTarget=view.zoom;zoomLast=0}
 function advanceZoom(now:number){
  if(!zooming())return;
  const dt=clamp(now-zoomLast,0,80);zoomLast=now;
  const current=Math.log(view.zoom),goal=Math.log(zoomTarget);
  // Time-based damping in magnification, not a fixed per-frame step. The
  // target accumulates rapid wheel ticks while the rendered pose catches up.
  const next=T.MathUtils.lerp(current,goal,1-Math.exp(-dt/90));
  view.zoom=Math.exp(next);
  if(Math.abs(goal-next)<.001)stopZoom(true);
 }
 function vectorFor(yaw:number,pitch:number,dist=exteriorDistance){return new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist)}
 function position(v:T.Vector3){return{px:v.x,py:v.y,pz:v.z}}
 function target(v:T.Vector3){return{x:v.x,y:v.y,z:v.z}}
 function up(v:T.Vector3){return{ux:v.x,uy:v.y,uz:v.z}}
 function clearSpin(){if(spinTimer){clearTimeout(spinTimer);spinTimer=0}}
 function request(dirty=true){if(dirty)projectionDirty=true;clearSpin();if(!raf&&room&&inView&&!document.hidden&&!lost&&!disposed)raf=requestAnimationFrame(render)}
 function clearProjection(){if(projectionKey){projectionKey="";onProjection(null)}}
 function settle(ok:boolean){if(navigationTimer){clearTimeout(navigationTimer);navigationTimer=0}const done=pending;pending=undefined;complete=false;if(ok)committed=active;else active=committed;done?.(ok)}
 function cancel(){tween?.kill();tween=undefined;stopZoom();clearProjection();settle(false)}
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
  idleDevices?.updateVisibility(camera,pointVisible);
 }
 function canSpin(){return interactive&&!!((room?.roofRotor&&rotorVisible)||(projector&&projectorVisible)||idleDevices?.anyVisible())&&!reduced.matches&&active===null&&!pending&&!tween&&!zooming()&&!drag&&!document.hidden&&inView&&!lost&&!disposed}
 function updateSpin(){
  if(!canSpin()){
   spinLast=0;clearSpin();idleDevices?.pause();
   // Keep a steady local light for reduced motion and focused detail views.
   if(projector&&(reduced.matches||active!==null)){projector.light.target.position.copy(projector.target);projector.light.color.copy(projector.color)}
   return;
  }
  const now=performance.now(),elapsed=spinLast?now-spinLast:0,dt=Math.min(250,elapsed);spinLast=now;
  idleDevices?.tick(dt);
  if((projector&&projectorVisible||idleDevices?.anyVisible())&&elapsed>0){if(elapsed>160)projectorDelay=Math.min(250,projectorDelay+24);else if(elapsed<120)projectorDelay=Math.max(85,projectorDelay-6)}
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
  const now=performance.now();
  // Advance the existing waypoint timeline on rendered frames using real
  // elapsed time. GSAP's global lag smoothing cannot stretch this camera
  // flight and then force a late jump to its watchdog deadline.
  if(tween)tween.totalTime(Math.min(tween.duration(),(now-navigationStarted)/1000));
  advanceZoom(now);
  camera.position.set(view.px,view.py,view.pz);camera.up.set(view.ux,view.uy,view.uz).normalize();camera.lookAt(view.x,view.y,view.z);
  camera.near=.025;camera.far=Math.max(80,size.length()*8);camera.updateMatrixWorld();
  let roomHalf=0;const aspect=width/height,homeCamera=scratch.copy(home).applyMatrix4(camera.matrixWorldInverse);
  for(const c of corners){world.copy(c).applyMatrix4(camera.matrixWorldInverse).sub(homeCamera);roomHalf=Math.max(roomHalf,Math.abs(world.x),Math.abs(world.y)*aspect)}
  const screenHalf=Math.max(view.fw/2,view.fh*aspect/2)*1.10;
  const overviewHalf=roomHalf*1.075;
  // Orthographic magnification is inverse frustum width. Geometric blending
  // spreads scale change across the flight instead of rushing the last few
  // pixels near a device. Preserve both exact authored endpoint frusta.
  const fitHalf=view.fit<=0?overviewHalf:view.fit>=1?screenHalf:Math.exp(T.MathUtils.lerp(Math.log(overviewHalf),Math.log(screenHalf),view.fit));
  const half=fitHalf/view.zoom;
  Object.assign(camera,{left:-half,right:half,top:half/aspect,bottom:-half/aspect});camera.updateProjectionMatrix();
  if(projectionDirty&&!tween&&!zooming()&&!drag)updateEffects();
  updateSpin();renderer.render(scene,camera);
  if(projectionDirty&&!tween&&!zooming()&&!drag){projectionDirty=false;publishProjection()}
  if(!ready){ready=true;onReady(true)}
  if(complete)settle(true);
  if(zooming())request();else if(!raf&&canSpin())spinTimer=window.setTimeout(()=>{spinTimer=0;request(false)},room.roofRotor&&rotorVisible?42:projectorDelay);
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
   const timeline=gsap.timeline({paused:true,defaults:{ease:"sine.inOut",onUpdate:()=>request()},onComplete:()=>{tween=undefined;complete=true;orbitYaw=initialYaw;orbitPitch=initialPitch;request()}});
   // Stay on the same world-up and ground plane throughout the exterior
   // orbit. A low interior eye must not be normalized into a below-ground
   // exterior eye. Approach interior devices through the open front aisle.
   const current=new T.Vector3(view.px,view.py,view.pz),frontZ=room!.bounds.max.z+.65;
   const interior=current.x>-4.3&&current.x<4.3&&current.z>room!.bounds.min.z&&current.z<frontZ&&current.y<5.4;
   const exit=interior?new T.Vector3(clamp(current.x,-3.35,3.35),clamp(current.y,1.3,3.1),frontZ):current;
   if(interior){
    const exitAim=new T.Vector3(home.x,Math.min(home.y,exit.y-.10),home.z);
    timeline.to(view,{...position(exit),...target(exitAim),fit:.34,zoom:1,...up(axis),duration:.40});
   }
   const radial=exit.clone().sub(home);if(radial.length()<.1)radial.set(0,0,1);
   const fromYaw=Math.atan2(radial.x,radial.z),fromPitch=clamp(Math.atan2(radial.y,Math.hypot(radial.x,radial.z)),minGroundPitch,maxGroundPitch);
   const farFrom=home.clone().add(vectorFor(fromYaw,fromPitch));
   timeline.to(view,{...position(farFrom),...target(home),...up(axis),fit:0,zoom:1,duration:.34});
   const inside=screen&&(screen.id==="about"||screen.id==="experience"||screen.id==="skills");
   let approach=finalPos;
   if(screen){
    if(inside){
     // CRT faces inward across the room. For the two desk screens, use the
     // authored normal to meet the entrance, rather than cut a side wall.
     const x=screen.id==="about"?screen.view.x:screen.view.x+(frontZ-screen.view.z)*screen.normal.x/Math.max(.2,screen.normal.z);
     approach=new T.Vector3(clamp(x,-3.35,3.35),screen.view.y,frontZ);
    }else approach=screen.center.clone().addScaledVector(screen.normal,exteriorDistance);
   }
   const toward=approach.clone().sub(home),toYaw=Math.atan2(toward.x,toward.z),toPitch=clamp(Math.atan2(toward.y,Math.hypot(toward.x,toward.z)),minGroundPitch,maxGroundPitch);
   const arc={yaw:fromYaw,pitch:fromPitch};
   timeline.to(arc,{yaw:fromYaw+wrap(toYaw-fromYaw),pitch:toPitch,duration:.48,onUpdate:()=>{
    Object.assign(view,position(home.clone().add(vectorFor(arc.yaw,arc.pitch))));request()
   }});
   if(screen){
    // Keep the world horizon level until the last authored screen alignment.
    timeline.to(view,{...position(approach),...target(screen.center),...up(axis),fw:screen.width,fh:screen.height,duration:.40});
    timeline.to(view,{...next,duration:.72});
   }else timeline.to(view,{...next,duration:.36});
   tween=timeline;navigationStarted=performance.now();request();
   // A blocked renderer must not delay navigation indefinitely: finish the exact
   // camera state on a wall-clock deadline, then acknowledge only after the
   // next actual renderer frame. Cancellation clears the deadline.
   navigationTimer=window.setTimeout(()=>{
    navigationTimer=0;
    if(!pending||tween!==timeline||disposed||lost)return;
    timeline.kill();tween=undefined;Object.assign(view,next);complete=true;
    orbitYaw=initialYaw;orbitPitch=initialPitch;request();
   },3400);
  });
 }
 function setTheme(theme:Theme){currentTheme=theme;const dark=theme==="dark";streetLamp?.setTheme(dark);
  // Cool readable night fill plus the authored warm practicals and cyan /
  // lilac device accents. Day maintains previous lighting parameters.
  ambient.intensity=dark?1.08:1.25;ambient.color.setHex(dark?0xe4e6ec:0xedf3fa);ambient.groundColor.setHex(dark?0x9b9ca6:0xb7b9b5);
  key.intensity=dark?2.08:1.7;key.color.setHex(dark?0xff6083:0xfffaf3);
  rim.intensity=dark?1.72:.28;rim.color.setHex(dark?0x53e9e2:0xc4dcf0);
  tintGroundTexture(groundTexture,dark);groundMaterial.color.setHex(dark?0x67646f:0x2b3a45);groundMaterial.opacity=dark?.96:.83;shadowMaterial.opacity=dark?.32:.28;
  if(room){ground.scale.set(size.x*(dark?1.89:1.55),size.z*(dark?2.15:1.82),1);}
  // Authored screen maps are self-lit in the night scene. Tune their
  // existing emission without postprocessing or extra light/shadow passes.
  // Shared display materials are deduplicated and day restores base exactly.
  for(const [material,{base,night}] of screenEmissions)material.emissiveIntensity=base*(dark?night:1);
  practicalLights.forEach(({light,base})=>light.intensity=base*(dark?1.32:.78));
  // Existing shelf ceiling spot: reach the CRT/books rather than only the rear wall.
  if(shelfWash){const {light,dayTarget,nightTarget,distance,base}=shelfWash;
   light.target.position.copy(dark?nightTarget:dayTarget);light.distance=dark?4.6:distance;
   light.intensity=base*(dark?2.25:.78);light.target.updateMatrixWorld();
  }
  // Static split gaming color: cyan/lilac desk strips with a local soft violet wash.
  if(deskWash){const {light,dayColor,base,distance}=deskWash;
   if(dark)light.color.setHex(0xb9b2ff);else light.color.copy(dayColor);
   light.intensity=base*(dark?1.85:.78);light.distance=dark?3.8:distance;
  }
  idleDevices?.setTheme(dark);
  renderer.shadowMap.needsUpdate=true;request()
 }
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;width=w;height=h;const dpr=Math.min(devicePixelRatio,1.5,Math.sqrt(1300000/w/h));if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setDrawingBufferSize(w,h,dpr);request()}
 let drag:{id:number;x:number;y:number;yaw:number;pitch:number}|undefined,moved=false;
 function down(e:PointerEvent){if(!interactive||!e.isPrimary||e.button!==0)return;moved=false;if(active!==null||pending)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:orbitYaw,pitch:orbitPitch};clearSpin();spinLast=0;canvas.setPointerCapture(e.pointerId)}
 function move(e:PointerEvent){if(!interactive)return;if(!drag||drag.id!==e.pointerId){if(room)canvas.style.cursor=pick(e)?"zoom-in":active!==null?"zoom-out":"grab";return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<5)return;
  if(!moved){cancel();moved=true}canvas.style.cursor="grabbing";
  orbitYaw=wrap(drag.yaw-dx/Math.max(width,1)*Math.PI*2);orbitPitch=clamp(drag.pitch+dy/Math.max(height,1)*1.35,minGroundPitch,maxGroundPitch);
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
 function wheel(e:WheelEvent){
  if(!interactive||!room||active!==null||pending)return;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?Math.max(height,1):1);
  const zoom=clamp((zooming()?zoomTarget:view.zoom)*Math.exp(-delta*.0015),.85,3.4);
  if(zoom===(zooming()?zoomTarget:view.zoom))return;e.preventDefault();
  if(reduced.matches){view.zoom=zoom;stopZoom()}else{zoomTarget=zoom;if(!zooming())zoomLast=performance.now()}
  request();
 }
 function escape(e:KeyboardEvent){if(interactive&&e.key==="Escape"&&!(e.target instanceof HTMLElement&&e.target.closest("dialog[open]")))onFocus(null,"back",e.isTrusted)}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;clearSpin();spinLast=0;idleDevices?.pause()}
 function visibility(){if(document.hidden||!inView){if(pending){tween?.progress(1);tween=undefined;complete=true}stopZoom(true);stop()}else request()}
 function onLost(e:Event){e.preventDefault();lost=true;ready=false;cancel();stop();onReady(false)}
 function onRestored(){lost=false;renderer.shadowMap.needsUpdate=true;resize();request()}
 function motionChanged(){if(reduced.matches){clearSpin();spinLast=0;stopZoom(true);if(pending){tween?.progress(1);tween=undefined;complete=true}}request()}
 const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;visibility()});observer.observe(canvas);
 const sizes=new ResizeObserver(resize);sizes.observe(canvas);
 canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("lostpointercapture",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("click",click);canvas.addEventListener("wheel",wheel,{passive:false});canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onRestored);
 document.addEventListener("visibilitychange",visibility);window.addEventListener("keydown",escape);reduced.addEventListener("change",motionChanged);canvas.style.cursor="grab";
 let loadTimer=0;
 function dispose(){if(disposed)return;disposed=true;clearTimeout(loadTimer);controller.abort();cancel();stop();observer.disconnect();sizes.disconnect();canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("lostpointercapture",end);canvas.removeEventListener("pointercancel",end);canvas.removeEventListener("click",click);canvas.removeEventListener("wheel",wheel);canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onRestored);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("keydown",escape);reduced.removeEventListener("change",motionChanged);screenEmissions.clear();idleDevices?.dispose();streetLamp?.dispose();room?.dispose();groundGeometry.dispose();groundMaterial.dispose();shadowMaterial.dispose();groundTexture.dispose();key.shadow.dispose();renderer.dispose()}
 loadTimer=window.setTimeout(()=>{if(!room&&!disposed){dispose();onReady(false)}},15000);
 void loadRoom("/art/room.glb",controller.signal,options.onLoadProgress).then(asset=>{
  clearTimeout(loadTimer);if(disposed){asset.dispose();return}room=asset;scene.add(asset.root);streetLamp=createStreetLamp();scene.add(streetLamp.root);spinBase=asset.roofRotor?.rotation.y??0;
  refineGuideLabels(asset,renderer.capabilities.getMaxAnisotropy());
  asset.bounds.getCenter(home);asset.bounds.getSize(size);exteriorDistance=Math.max(4,size.length()*3);
  const floor=asset.bounds.min.y-.018;ground.position.set(home.x,floor,home.z);contactShadow.position.set(home.x,floor+.004,home.z);
  ground.scale.set(size.x*1.55,size.z*1.82,1);contactShadow.scale.copy(ground.scale);ground.visible=contactShadow.visible=true;
  const shelfAnchor=asset.root.getObjectByName("light_interior_shelf")?.getWorldPosition(new T.Vector3());
  const deskAnchor=asset.root.getObjectByName("light_interior")?.getWorldPosition(new T.Vector3());
  const crtAnchor=asset.root.getObjectByName("screen_about")?.getWorldPosition(new T.Vector3());
  for(const fixture of asset.practicals){
   const light=fixture.target?new T.SpotLight(fixture.color,fixture.intensity,fixture.distance,.72,.72,2):new T.PointLight(fixture.color,fixture.intensity,fixture.distance,2);
   light.position.copy(fixture.position);light.castShadow=false;
   if(light instanceof T.SpotLight&&fixture.target){light.target.position.copy(fixture.target);scene.add(light.target);
    if(shelfAnchor&&crtAnchor&&fixture.position.distanceToSquared(shelfAnchor)<1e-6){
     shelfWash={light,dayTarget:fixture.target.clone(),nightTarget:crtAnchor.clone().add(new T.Vector3(.36,0,-.55)),distance:fixture.distance,base:fixture.intensity};
    }
    if(deskAnchor&&fixture.position.distanceToSquared(deskAnchor)<1e-6)
     deskWash={light,dayColor:fixture.color.clone(),base:fixture.intensity,distance:fixture.distance};
    if(fixture.kind==="projector")projector={light,target:fixture.target.clone(),color:fixture.color.clone(),radius:fixture.sweepRadius??.4,period:fixture.periodMs??16000};
   }
   scene.add(light);practicalLights.push({light,base:fixture.intensity});
  }
  // Only device screen materials already carrying authored emission maps.
  // Includes decorative portrait, physical arcade/Projects, vending and LED.
  // The CRT shares its atlas with the desk; isolate its material, not its texture.
  // It faces into the room, so a stronger but bounded glow reads better obliquely.
  asset.root.getObjectByName("screen_about")?.traverse(o=>{if(o instanceof T.Mesh){
   const isolate=(m:T.Material)=>m instanceof T.MeshStandardMaterial&&m.emissiveMap?m.clone():m;
   o.material=Array.isArray(o.material)?o.material.map(isolate):isolate(o.material);
  }});
  for(const [name,night] of [["screen_about",4.2],["screen_experience",1.9],["screen_skills",1.9],["screen_projects",2.2],["screen_arcade",2.2],["screen_certificates",1.8],["screen_contact",1.28]] as const){
   asset.root.getObjectByName(name)?.traverse(o=>{if(o instanceof T.Mesh){for(const material of Array.isArray(o.material)?o.material:[o.material]){
    if(material instanceof T.MeshStandardMaterial&&material.emissiveMap&&Number.isFinite(material.emissiveIntensity)){
     const prior=screenEmissions.get(material);if(prior)prior.night=Math.max(prior.night,night);else screenEmissions.set(material,{base:material.emissiveIntensity,night});
    }
   }}});
  }
  // The authored ceiling diffuser already exists: let its own surface read as a lit fixture.
  asset.root.getObjectByName("Surface / 19 · neutral ceiling light")?.traverse(o=>{if(o instanceof T.Mesh){
   for(const material of Array.isArray(o.material)?o.material:[o.material])
    if(material instanceof T.MeshStandardMaterial&&material.emissive.getHex()!==0&&!screenEmissions.has(material))
     screenEmissions.set(material,{base:material.emissiveIntensity,night:1.35});
  }});
  for(const [name,night] of [["GamingWorkstationCyanStrip",2.6],["GamingWorkstationLilacStrip",2.8]] as const)
   asset.root.getObjectByName(name)?.traverse(o=>{if(o instanceof T.Mesh){
    for(const material of Array.isArray(o.material)?o.material:[o.material])
     if(material instanceof T.MeshStandardMaterial&&material.emissive.getHex()!==0&&!screenEmissions.has(material))
      screenEmissions.set(material,{base:material.emissiveIntensity,night});
   }});
  idleDevices=createIdleDevices(asset,scene);
  setTheme(currentTheme);
  Object.assign(view,position(home.clone().add(vectorFor(initialYaw,initialPitch))),target(home));
  for(const x of [asset.bounds.min.x,asset.bounds.max.x])for(const y of [asset.bounds.min.y,asset.bounds.max.y])for(const z of [asset.bounds.min.z,asset.bounds.max.z])corners.push(new T.Vector3(x,y,z));
  const radius=size.length()*.65;key.target.position.copy(home);key.position.copy(home).add(new T.Vector3(-.65,1.35,.75).multiplyScalar(radius));rim.position.copy(home).add(new T.Vector3(.8,1,-1).multiplyScalar(radius));
  Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:radius*5});key.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;options.onLoadProgress?.({phase:"frame"});resize();request();
 }).catch(()=>{if(!disposed){dispose();onReady(false)}});
 function setInteractive(enabled:boolean){if(interactive===enabled)return;interactive=enabled;if(enabled)request();else{stopZoom(true);stop()}}
 resize();return{setTheme,setInteractive,navigate,resize,dispose}
}
