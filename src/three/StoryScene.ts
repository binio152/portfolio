import * as T from "three";
import gsap from "gsap";
import {MobileRenderBudget,mobileRenderProfile} from "./mobile-quality";
import {refineGuideLabels} from "./guide-labels";
import {createIdleDevices} from "./idle-devices";
import {createStreetLamp} from "./StreetLamp";
import {refineInteriorMaterials} from "./interior-materials";
import {refineExteriorDetails} from "./exterior-details";
import {createCourtyard} from "./courtyard";
import {sunsetSkyDirection} from "./sunset-sky";
import {refineSunsetReceiver} from "./sunset-receiver";
import {sunsetFinishes,sunsetDeviceShells} from "./sunset-materials";
import {loadRoom,type RoomAsset,type ScreenSurface,type RoomLoadProgress} from "./room-asset";
import {isScreenId,type ScreenId,type ScreenProjection,type SceneSelectionSource} from "./screen-types";
export type Theme="light"|"dark";
export interface StoryScene {
 setTheme(theme:Theme):void;
 setInteractive(enabled:boolean):void;
 navigate(id:ScreenId|null,options?:{reducedMotion?:boolean;source?:SceneSelectionSource|"navigate"}):Promise<boolean>;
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
const initialYaw=.585,initialPitch=.515,settledYaw=.34,settledPitch=.228,minZoom=.85/1.3,maxZoom=3.4,minGroundPitch=.08,minFreeOrbitPitch=Math.PI/30,maxGroundPitch=1.37;
export function createStoryScene(canvas:HTMLCanvasElement,onReady:(ready:boolean)=>void,
 onFocus:(id:ScreenId|null,source:SceneSelectionSource,trusted:boolean)=>void=()=>{},onProjection:(projection:ScreenProjection|null)=>void=()=>{},options:{initiallyInteractive?:boolean;onIntroStart?:()=>void;onIntroSettle?:()=>void;onLoadProgress?:(progress:RoomLoadProgress|{phase:"frame"})=>void}={}):StoryScene|null{
 const mobile=mobileRenderProfile(),quality=mobile?new MobileRenderBudget():undefined;
 // Open 20% larger than V6.17 on both desktop and touch.
 const initialZoom=mobile ? .83*1.2 : .83;
 // Final overview is 12% closer on desktop. Mobile already fills almost
 // the entire horizontal frustum, so cap the additional zoom to 4%.
 const settledZoom=initialZoom*(mobile?1.04:1.12);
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
 const skyViewport=canvas.parentElement;let skySignature="";
 const practicalLights:{light:T.PointLight|T.SpotLight;base:number}[]=[];let currentTheme:Theme="light";
 const screenEmissions=new Map<T.MeshStandardMaterial,{base:number;night:number}>();
 let deskWash:{light:T.SpotLight;dayColor:T.Color;base:number;distance:number}|undefined;
 const roofWashes:{light:T.PointLight|T.SpotLight;base:number;distance:number;night:number;nightDistance:number}[]=[];
 let billboardWash:T.SpotLight|undefined;
 let shelfWash:{light:T.SpotLight;dayTarget:T.Vector3;nightTarget:T.Vector3;distance:number;base:number}|undefined;
 let projector:{light:T.SpotLight;target:T.Vector3;color:T.Color;radius:number;period:number}|undefined;const violet=new T.Color("#b58bff");
 let idleDevices:ReturnType<typeof createIdleDevices>|undefined;
 let streetLamp:ReturnType<typeof createStreetLamp>|undefined,leftStreetLamp:ReturnType<typeof createStreetLamp>|undefined;
 let exterior:ReturnType<typeof refineExteriorDetails>|undefined;
 let courtyard:ReturnType<typeof createCourtyard>|undefined,applySunset:ReturnType<typeof sunsetFinishes>|undefined,applyDeviceSunset:ReturnType<typeof sunsetDeviceShells>|undefined;
 let interactive=options.initiallyInteractive!==false;
 // Start is a one-time, 2.5 s exterior reveal. Existing default yaw/pitch
 // and constant overview frustum remain the exact destination.
 let introPlayed=interactive,introAt=0,introSettleEmitted=false;
 const introDuration=2500,settleDuration=800;
 function finishIntro(){if(!introAt)return;introAt=0;orbitYaw=orbitTargetYaw=settledYaw;orbitPitch=orbitTargetPitch=settledPitch;view.zoom=zoomTarget=settledZoom;applyOrbit();canvas.style.cursor="grab";projectionDirty=true}
 function advanceIntro(now:number){
  if(!introAt)return;
  const elapsed=now-introAt;
  if(elapsed>=introDuration+settleDuration){finishIntro();return}
  if(elapsed>=introDuration&&!introSettleEmitted){introSettleEmitted=true;try{options.onIntroSettle?.()}catch{/* optional sound only */}}
  const t=clamp(elapsed/introDuration,0,1),ease=.5-.5*Math.cos(Math.PI*t);
  orbitYaw=initialYaw-Math.PI*(1-ease);
  // First arrive at the old angle; then ease into the lower, narrower
  // facade view while keeping the reference framing and zoom continuous.
  const lower=clamp((elapsed-introDuration)/settleDuration,0,1),lowerEase=.5-.5*Math.cos(Math.PI*lower);
  orbitYaw+=T.MathUtils.lerp(0,settledYaw-initialYaw,lowerEase);
  orbitPitch=T.MathUtils.lerp(initialPitch,settledPitch,lowerEase);
  view.zoom=zoomTarget=T.MathUtils.lerp(initialZoom,settledZoom,lowerEase);applyOrbit();
 }
 let room:RoomAsset|undefined,disposed=false,lost=false,ready=false,inView=false,raf=0,width=0,height=0,active:ScreenId|null=null,committed:ScreenId|null=null,tween:gsap.core.Timeline|undefined;
 let pending:((ok:boolean)=>void)|undefined,complete=false,projectionDirty=true,navigationTimer=0,navigationStarted=0;
 let spinTimer=0,spinLast=0,motionLast=0,spinAngle=0,spinBase=0,rotorVisible=false,projectorVisible=false,projectorAngle=0,projectorDelay=85;
 let movingFrameAt=0,qualityDirty=false,usingMovingBudget=false;
 const home=new T.Vector3(),size=new T.Vector3(),corners:T.Vector3[]=[],scratch=new T.Vector3(),world=new T.Vector3(),spinProjection=new T.Vector3();
 const pointer=new T.Vector2(),ray=new T.Raycaster(),axis=new T.Vector3(0,1,0);
 // Keep desktop manual magnification anchored to the approved initial
 // orientation for each viewport aspect. Rotated AABB refitting otherwise
 // changes apparent zoom by almost 30% over a constant-zoom full turn.
 let referenceAspect=0,referenceHalf=0;
 function referenceOverviewHalf(aspect:number){
  if(referenceAspect===aspect&&referenceHalf>0)return referenceHalf;
  const right=new T.Vector3(Math.cos(initialYaw),0,-Math.sin(initialYaw));
  const up=new T.Vector3(-Math.sin(initialYaw)*Math.sin(initialPitch),Math.cos(initialPitch),-Math.cos(initialYaw)*Math.sin(initialPitch));
  const relative=new T.Vector3();let half=0;
  for(const corner of corners){relative.copy(corner).sub(home);half=Math.max(half,Math.abs(relative.dot(right)),Math.abs(relative.dot(up))*aspect)}
  referenceAspect=aspect;referenceHalf=half;return half;
 }
 let exteriorDistance=20,orbitYaw=settledYaw,orbitPitch=settledPitch,projectionKey="";
 type OverviewPose={yaw:number;pitch:number;zoom:number};
 let overviewReturn:OverviewPose|undefined;
 // Navigation framing follows one continuous scale envelope,
 // independently of the changing physical camera aim/rotated bounds.
 type RouteFraming={startHalf:number;progress:number;width:number;height:number;zoom:number;overview:boolean};
 let routeFraming:RouteFraming|undefined,lastNaturalFitHalf=0;
 const view={px:0,py:0,pz:20,x:0,y:0,z:0,ux:0,uy:1,uz:0,fit:0,fw:1,fh:1,zoom:settledZoom};
 let zoomTarget=view.zoom,zoomLast=0,orbitTargetYaw=orbitYaw,orbitTargetPitch=orbitPitch,orbitLast=0;
 function orbiting(){return orbitLast!==0}
 function applyOrbit(){
  const cp=Math.cos(orbitPitch);
  Object.assign(view,{px:home.x+Math.sin(orbitYaw)*cp*exteriorDistance,py:home.y+Math.sin(orbitPitch)*exteriorDistance,pz:home.z+Math.cos(orbitYaw)*cp*exteriorDistance,x:home.x,y:home.y,z:home.z,ux:0,uy:1,uz:0,fit:0});
 }
 function stopOrbit(finish=false){
  if(finish&&orbiting()){orbitYaw=orbitTargetYaw;orbitPitch=orbitTargetPitch;applyOrbit()}
  orbitTargetYaw=orbitYaw;orbitTargetPitch=orbitPitch;orbitLast=0;
 }
 function advanceOrbit(now:number){
  if(!orbiting())return;
  const dt=clamp(now-orbitLast,0,64),blend=1-Math.exp(-dt/28);orbitLast=now;
  orbitYaw=T.MathUtils.lerp(orbitYaw,orbitTargetYaw,blend);orbitPitch=T.MathUtils.lerp(orbitPitch,orbitTargetPitch,blend);
  if(Math.abs(orbitTargetYaw-orbitYaw)<.001&&Math.abs(orbitTargetPitch-orbitPitch)<.001)stopOrbit(true);else applyOrbit();
 }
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
 function settle(ok:boolean){if(navigationTimer){clearTimeout(navigationTimer);navigationTimer=0}const done=pending;pending=undefined;complete=false;if(ok){committed=active;if(active===null)overviewReturn=undefined}else active=committed;done?.(ok)}
 function cancel(){tween?.kill();tween=undefined;
  // Continue a replacement flight from its actually rendered magnification,
  // even if a scale envelope was interrupted before arrival.
  if(routeFraming){if(lastNaturalFitHalf>0&&camera.right>0)view.zoom=lastNaturalFitHalf/camera.right;routeFraming=undefined}
  stopZoom();stopOrbit();clearHover();clearProjection();settle(false)}
 function pointVisible(point:T.Vector3,epsilon=.15){
  spinProjection.copy(point).project(camera);
  if(Math.abs(spinProjection.x)>=1.05||Math.abs(spinProjection.y)>=1.05||Math.abs(spinProjection.z)>=1)return false;
  pointer.set(spinProjection.x,spinProjection.y);ray.setFromCamera(pointer,camera);
  const distance=ray.ray.direction.dot(world.copy(point).sub(ray.ray.origin)),hit=ray.intersectObjects(room!.rotorOccluders,false)[0];
  return !hit||hit.distance>=distance-epsilon;
 }
 function updateEffects(){
  rotorVisible=false;projectorVisible=false;if(!room)return;
  if(room.roofRotor)rotorVisible=pointVisible(room.roofRotor.getWorldPosition(new T.Vector3()));
  if(active!==null){idleDevices?.updateMotionVisibility(camera,pointVisible);return}
  if(projector)projectorVisible=pointVisible(projector.light.position,.35)||pointVisible(projector.target,.35);
  idleDevices?.updateVisibility(camera,pointVisible);
 }
 function motionEnabled(){return interactive&&!reduced.matches&&!document.hidden&&inView&&!lost&&!disposed}
 function canSpin(){return motionEnabled()&&!introAt&&!!((projector&&projectorVisible)||idleDevices?.decorationVisible())&&active===null&&!pending&&!tween&&!zooming()&&!orbiting()&&!drag&&!touching()}
 function shouldScheduleMotion(){return motionEnabled()&&!!(rotorVisible||idleDevices?.motionVisible()||drag||touching())}
 function updateSpin(){
  const now=performance.now();
  if(motionEnabled()){
   const dt=motionLast?Math.max(0,now-motionLast):0;motionLast=now;
   idleDevices?.tickMotion(dt);
   if(room?.roofRotor){spinAngle=(spinAngle+(dt%room.rotationPeriodMs)*Math.PI*2/room.rotationPeriodMs)%(Math.PI*2);room.roofRotor.rotation.y=spinBase+spinAngle}
  }else motionLast=0;
  if(!canSpin()){
   spinLast=0;clearSpin();idleDevices?.pause();
   if(projector&&(reduced.matches||active!==null)){projector.light.target.position.copy(projector.target);projector.light.color.copy(projector.color)}
   return;
  }
  const elapsed=spinLast?now-spinLast:0,dt=Math.min(250,elapsed);spinLast=now;
  idleDevices?.tick(dt);
  if((projector&&projectorVisible||idleDevices?.decorationVisible())&&elapsed>0){if(elapsed>160)projectorDelay=Math.min(250,projectorDelay+24);else if(elapsed<120)projectorDelay=Math.max(85,projectorDelay-6)}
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
  const moving=!!(introAt||tween||zooming()||orbiting());
  // On touch hardware keep a bounded 30 fps interaction budget, without
  // delaying first/static/settled frames or slowing time-based animation.
  if(quality&&moving&&movingFrameAt&&now-movingFrameAt<28){request(false);return}
  if(quality){
   if(moving)movingFrameAt=now;else{movingFrameAt=0;quality.resetTiming()}
   if(qualityDirty||usingMovingBudget!==moving){qualityDirty=false;usingMovingBudget=moving;applyDrawingBuffer()}
  }
  // Advance the existing waypoint timeline on rendered frames using real
  // elapsed time. GSAP's global lag smoothing cannot stretch this camera
  // flight and then force a late jump to its watchdog deadline.
  if(tween)tween.totalTime(Math.min(tween.duration(),(now-navigationStarted)/1000));
  advanceIntro(now);advanceZoom(now);advanceOrbit(now);
  // All authored end poses are above ground and level/downward. Enforce the
  // same horizon during cancelled/intermediate flights so a moving aim never
  // points above the eye or reveals the underside of the grounding plane.
  const eyeY=Math.max(view.py,room.bounds.min.y+.25),aimY=Math.min(view.y,eyeY);
  camera.position.set(view.px,eyeY,view.pz);camera.up.set(view.ux,view.uy,view.uz).normalize();camera.lookAt(view.x,aimY,view.z);
  camera.near=.025;camera.far=Math.max(80,size.length()*8);camera.updateMatrixWorld();
  let roomHalf=0,aimedHalf=0;const aspect=width/height,homeCamera=scratch.copy(home).applyMatrix4(camera.matrixWorldInverse);
  for(const c of corners){
   world.copy(c).applyMatrix4(camera.matrixWorldInverse);
   aimedHalf=Math.max(aimedHalf,Math.abs(world.x),Math.abs(world.y)*aspect);
   world.sub(homeCamera);roomHalf=Math.max(roomHalf,Math.abs(world.x),Math.abs(world.y)*aspect);
  }
  const screenHalf=Math.max(view.fw/2,view.fh*aspect/2)*1.10;
  // During an aisle approach the aim is offset from home. Fitting only
  // home-centred extents crops and displaces the house relative to its floor.
  // Include the actual aimed extents until the authored screen fit takes over.
  // Retain that constant-zoom reference during pure overview
  // orbit, blending smoothly back to the existing fitted framing as a
  // device flight develops. Preserve the extra space for off-center aims.
  const overviewHalf=(T.MathUtils.lerp(referenceOverviewHalf(aspect),roomHalf,T.MathUtils.smoothstep(view.fit,0,.35))
    +Math.max(0,aimedHalf-roomHalf))*1.075;
  // Orthographic magnification is inverse frustum width. Geometric blending
  // spreads scale change across the flight instead of rushing the last few
  // pixels near a device. Preserve both exact authored endpoint frusta.
  const fitHalf=view.fit<=0?overviewHalf:view.fit>=1?screenHalf:Math.exp(T.MathUtils.lerp(Math.log(overviewHalf),Math.log(screenHalf),view.fit));
  lastNaturalFitHalf=fitHalf;
  // Fix visual size while a guide wraps; then ease once in log
  // frustum space to the exact native fit. No off-center expansion dip.
  const framing=routeFraming;
  const framedEnd=framing?(framing.overview?referenceOverviewHalf(aspect)*1.075/framing.zoom:
   Math.max(framing.width/2,framing.height*aspect/2)*1.10/framing.zoom):0;
  const half=framing?Math.exp(T.MathUtils.lerp(Math.log(framing.startHalf),Math.log(framedEnd),framing.progress)):fitHalf/view.zoom;
  Object.assign(camera,{left:-half,right:half,top:half/aspect,bottom:-half/aspect});camera.updateProjectionMatrix();
  // Give the actual sunlight a discreet position in the sky behind the
  // canvas. Quantise updates so idle animation frames do not touch DOM.
  if(skyViewport&&currentTheme==="dark"){
   const sun=sunsetSkyDirection(camera,world.copy(key.position).sub(home),view.fit);
   const x=sun.x.toFixed(1),y=sun.y.toFixed(1),a=sun.visibility.toFixed(2),edgeX=sun.edgeX.toFixed(1),edgeA=sun.edgeVisibility.toFixed(2),signature=[x,y,a,edgeX,edgeA].join(",");
   if(signature!==skySignature){
    skySignature=signature;
    skyViewport.style.setProperty("--sun-x",x+"%");skyViewport.style.setProperty("--sun-y",y+"%");
    skyViewport.style.setProperty("--sun-visibility",a);
    skyViewport.style.setProperty("--sun-edge-x",edgeX+"%");skyViewport.style.setProperty("--sun-edge-visibility",edgeA);
   }
  }
  if(projectionDirty&&!introAt&&!tween&&!zooming()&&!orbiting()&&!drag&&!touching())updateEffects();
  updateSpin();renderer.render(scene,camera);
  if(quality&&moving&&quality.observe(now,performance.now()-now)){qualityDirty=true;request(false)}
  // End poses return to the normal mobile pixel cap while the cheaper
  // adaptive budget is remembered for the next flight/gesture.
  if(quality&&usingMovingBudget&&!introAt&&!tween&&!zooming()&&!orbiting())request(false);
  if(projectionDirty&&!introAt&&!tween&&!zooming()&&!orbiting()&&!drag&&!touching()){projectionDirty=false;publishProjection()}
  if(!ready){ready=true;onReady(true)}
  if(complete)settle(true);
  if(introAt||zooming()||orbiting())request();else if(!raf&&(canSpin()||shouldScheduleMotion())){
   const delay=shouldScheduleMotion()?(mobile?83:42):(mobile?Math.max(83,projectorDelay):projectorDelay);
   spinTimer=window.setTimeout(()=>{spinTimer=0;request(false)},delay);
  }
 }
 /** Direct clicks are already nearest-visible mesh hits. Still check the
  * camera eye's actual swept segments: an orthographic pick ray does not
  * originate at the camera eye. Avoid crossing opaque geometry and only
  * take a short alignment bend when both segments are clear. */
 function directDeviceRoute(current:T.Vector3,screen:ScreenSurface):T.Vector3[]|null{
  if(!room)return null;
  const destination=screen.view,base=room.bounds.min.y+.25,pathRay=new T.Raycaster();
  const direction=new T.Vector3();
  const clear=(from:T.Vector3,to:T.Vector3)=>{
   if(from.y<base-.001||to.y<base-.001)return false;
   const delta=direction.copy(to).sub(from),length=delta.length();
   if(length<.09)return true;
   pathRay.set(from,delta.multiplyScalar(1/length));pathRay.near=.025;pathRay.far=length-.045;
   return pathRay.intersectObjects(room!.pickMeshes,false).length===0;
  };
  if(clear(current,destination))return [];
  const outward=camera.getWorldDirection(new T.Vector3()).negate();
  const directLength=current.distanceTo(destination);
  // Stay near the device, on its front/visible side. Never orbit outward
  // to a distant exterior waypoint just to align a visible device.
  for(const offset of [1.15,2.4,4.2]){
   for(const axis of [screen.normal,outward]){
    const bend=destination.clone().addScaledVector(axis,offset);
    if(bend.dot(screen.normal)-screen.center.dot(screen.normal)<.12)continue;
    if(current.distanceTo(bend)+bend.distanceTo(destination)>directLength+3.2)continue;
    if(clear(current,bend)&&clear(bend,destination))return[bend];
   }
  }
  return null;
 }
 function navigate(id:ScreenId|null,options?:{reducedMotion?:boolean;source?:SceneSelectionSource|"navigate"}):Promise<boolean>{
  if(!interactive||!room||disposed||lost||(id!==null&&!isScreenId(id)))return Promise.resolve(false);
  if(introAt)finishIntro();
  const screen=id===null?null:room.screens.get(id);if(id!==null&&!screen)return Promise.resolve(false);
  const returningAbout=id===null&&(active==="about"||committed==="about");
  const directPick=screen&&options?.source==="device"&&active===null&&committed===null&&!pending&&view.fit<.001;
  const settledOverview=active===null&&committed===null&&!pending&&!tween&&view.fit<.001;
  const startHalf=camera.right;
  // Capture the actual currently displayed overview once, before stopping
  // damping/gestures. A focus→focus or interrupted return must retain the
  // original overview rather than replacing it with an in-flight device pose.
  if(screen&&!overviewReturn&&active===null&&committed===null&&!pending)
   overviewReturn={yaw:orbitYaw,pitch:orbitPitch,zoom:view.zoom};
  const returnPose=overviewReturn??{yaw:settledYaw,pitch:settledPitch,zoom:settledZoom};
  const restoreOrbit=()=>{orbitYaw=returnPose.yaw;orbitPitch=returnPose.pitch;orbitTargetYaw=orbitYaw;orbitTargetPitch=orbitPitch};
  releaseDrag();releaseTouches();cancel();active=id;
  view.py=Math.max(view.py,room.bounds.min.y+.25);view.y=Math.min(view.y,view.py);
  const finalPos=screen?.view??home.clone().add(vectorFor(returnPose.yaw,returnPose.pitch));
  const finalAim=screen?.center??home,finalUp=screen?.up??axis;
  const next={...position(finalPos),...target(finalAim),...up(finalUp),fit:screen?1:0,fw:screen?.width??1,fh:screen?.height??1,zoom:screen?1:returnPose.zoom};
  return new Promise(resolve=>{
   pending=resolve;
   if(options?.reducedMotion||reduced.matches||!inView||document.hidden){Object.assign(view,next);complete=true;restoreOrbit();request();return}
   const timeline=gsap.timeline({paused:true,defaults:{ease:"sine.inOut",onUpdate:()=>request()},onComplete:()=>{tween=undefined;routeFraming=undefined;complete=true;restoreOrbit();request()}});
   // The room's open front faces +Z. Straight-line segments staying in
   // front of its outer bounds cannot cut a side/rear wall. Approach the
   // inward-facing CRT through its authored aisle, only orbit when needed.
   const current=new T.Vector3(view.px,view.py,view.pz),frontZ=room!.bounds.max.z+.65;
   const interior=current.x>-4.3&&current.x<4.3&&current.z>room!.bounds.min.z&&current.z<frontZ&&current.y<5.4;
   const exit=interior?new T.Vector3(clamp(current.x,-3.35,3.35),clamp(current.y,1.3,3.1),frontZ):current;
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
   const directRoute=directPick&&screen?directDeviceRoute(current,screen):null;
   if(startHalf>0&&Number.isFinite(startHalf))
    routeFraming={startHalf,progress:0,width:screen?.width??1,height:screen?.height??1,zoom:screen?1:returnPose.zoom,overview:!screen};
   let framingAt=0;
   // Translational joins on the same aisle retain a matched, bounded eye
   // speed. A sharp corner or the exterior arc still decelerates safely.
   // Only the time parameter changes; every geometric segment is unchanged.
   type Leg={delta:T.Vector3;duration:number;entry:number;exit:number;animation:gsap.core.Tween};
   const legs:Leg[]=[];
   let legStart=current.clone(),previous:Leg|undefined;
   function move(values:Partial<typeof view>&{duration:number}){
    const end=new T.Vector3(values.px??legStart.x,values.py??legStart.y,values.pz??legStart.z);
    const delta=end.clone().sub(legStart);legStart=end;
    timeline.to(view,values);
    const animation=timeline.getChildren(false,true,false).at(-1) as gsap.core.Tween;
    const leg:Leg={delta,duration:values.duration,entry:0,exit:0,animation};
    if(!mobile&&previous){
     const a=previous.delta.length(),b=delta.length();
     if(a>.01&&b>.01){
      const alignment=previous.delta.dot(delta)/(a*b);
      // Keep near-collinear aisle passages moving. Do not carry fast
      // velocity around a corner or alter the obstacle-checked path.
      const carry=T.MathUtils.smoothstep(alignment,.82,.995)*.70*Math.min(a/previous.duration,b/leg.duration);
      previous.exit=carry*previous.duration/a;leg.entry=carry*leg.duration/b;
     }
    }
    legs.push(leg);previous=leg;
   }
   if(directRoute){
    if(directRoute.length){
     move({...position(directRoute[0]),...target(screen!.center),...up(axis),fit:.48,fw:screen!.width,fh:screen!.height,duration:.64});
     move({...next,duration:.46});
    }else move({...next,duration:1.10});
   }else{
   if(interior){
    // Backing out of About, keep the CRT in sight while moving into the
    // front aisle; rotate toward the overview only after leaving the room.
    const crt=returningAbout?room!.screens.get("about"):undefined;
    const exitAim=crt?crt.center.clone():new T.Vector3(home.x,Math.min(home.y,exit.y-.10),home.z);
    exitAim.y=Math.min(exitAim.y,exit.y);
    move({...position(exit),...target(exitAim),fit:.34,zoom:1,...up(axis),duration:.40});
   }
   if(screen?.id==="about"&&exit.z>=frontZ-.001){
    // A front-facing overview needs neither a trip back to the orbit radius
    // nor an extra arc. Retain manual magnification as we move to the aisle.
    move({...position(approach),...target(screen.center),...up(axis),fit:0,fw:screen.width,fh:screen.height,duration:.58});
    move({...next,duration:.72});
   }else if(returningAbout&&exit.z>=frontZ-.001&&finalPos.z>=frontZ-.001){
    // Both endpoints are outside the front face: return directly to the
    // original grounded overview without a redundant orbit.
    move({...next,duration:.72});
   }else{
    const radial=exit.clone().sub(home);if(radial.length()<.1)radial.set(0,0,1);
    const fromYaw=Math.atan2(radial.x,radial.z),fromPitch=clamp(Math.atan2(radial.y,Math.hypot(radial.x,radial.z)),minGroundPitch,maxGroundPitch);
    const farFrom=home.clone().add(vectorFor(fromYaw,fromPitch));
    const alreadyOrbit=(!mobile&&settledOverview||screen?.id==="about")&&!interior&&current.distanceToSquared(farFrom)<1e-5&&view.fit<.001&&Math.hypot(view.x-home.x,view.y-home.y,view.z-home.z)<.01;
    if(!alreadyOrbit)move({...position(farFrom),...target(home),...up(axis),fit:0,zoom:1,duration:.34});
    const toward=approach.clone().sub(home),toYaw=Math.atan2(toward.x,toward.z),toPitch=clamp(Math.atan2(toward.y,Math.hypot(toward.x,toward.z)),minGroundPitch,maxGroundPitch);
    const arc={yaw:fromYaw,pitch:fromPitch};
    timeline.to(arc,{yaw:fromYaw+wrap(toYaw-fromYaw),pitch:toPitch,duration:.48,onUpdate:()=>{
     Object.assign(view,position(home.clone().add(vectorFor(arc.yaw,arc.pitch))));request()
    }});
    previous=undefined;legStart=home.clone().add(vectorFor(toYaw,toPitch));
    if(screen){
     // Keep the world horizon level until the last authored screen alignment.
     // An overview-origin guide holds actual departure magnification
     // throughout its exterior arc. Start the single scale ease when the
     // camera actually advances toward the destination.
     if(settledOverview)framingAt=timeline.duration();
     move({...position(approach),...target(screen.center),...up(axis),fw:screen.width,fh:screen.height,duration:.40});
     move({...next,duration:.72});
    }else move({...next,duration:.36});
   }
   }
   if(!mobile)for(const leg of legs){
    if(!leg.entry&&!leg.exit)continue;
    const {entry,exit}=leg;
    // Unit cubic Hermite, monotonic with endpoint slopes in [0,.70].
    // Equal physical tangential speed on either side of a straight join.
    leg.animation.vars.ease=(t:number)=>t*t*(3-2*t)+entry*t*(1-t)*(1-t)-exit*t*t*(1-t);
    leg.animation.invalidate();
   }
   // Keep existing movement coordinates, waypoints and wall-clock duration.
   // Direct focus, Back and interrupted focus-to-focus smoothly interpolate
   // their projection across the full remaining path. Guided entrances only
   // hold the scale during the approach orbit, not a needless zoom-out/in.
   if(routeFraming){
    const framingDuration=timeline.duration()-framingAt;
    if(framingDuration>0)timeline.to(routeFraming,{progress:1,duration:framingDuration,ease:"sine.inOut"},framingAt);
   }
   tween=timeline;navigationStarted=performance.now();request();
   // A blocked renderer must not delay navigation indefinitely: finish the exact
   // camera state on a wall-clock deadline, then acknowledge only after the
   // next actual renderer frame. Cancellation clears the deadline.
   navigationTimer=window.setTimeout(()=>{
    navigationTimer=0;
    if(!pending||tween!==timeline||disposed||lost)return;
    timeline.kill();tween=undefined;routeFraming=undefined;Object.assign(view,next);complete=true;
    restoreOrbit();request();
   },3400);
  });
 }
 function setTheme(theme:Theme){currentTheme=theme;const dark=theme==="dark";streetLamp?.setTheme(dark);leftStreetLamp?.setTheme(dark);
  // Sunset experiment: a neutral warm fill, soft apricot key, subtle
  // mauve rim. Day keeps its previous lighting and device parameters.
  ambient.intensity=dark?1.42:1.25;ambient.color.setHex(dark?0xfff0df:0xedf3fa);ambient.groundColor.setHex(dark?0xd1b9aa:0xb7b9b5);
  key.intensity=dark?2.24:1.7;key.color.setHex(dark?0xffdfb9:0xfffaf3);
  rim.intensity=dark?.39:.28;rim.color.setHex(dark?0xc5c0d8:0xc4dcf0);
  groundMaterial.color.setHex(dark?0x8b7976:0x2b3a45);groundMaterial.opacity=dark?.42:.83;shadowMaterial.opacity=dark?.30:.28;
  exterior?.setTheme(dark);courtyard?.setTheme(dark);applySunset?.(dark);applyDeviceSunset?.(dark);
  if(room){
   ground.scale.set(size.x*(dark?2.36*1.5:1.55),size.z*(dark?2.52*1.5:1.82),1);
   // Warm sunlight comes farther from the upper-left in sunset mode,
   // giving real right/back shadows like the concept. Day keeps its pose.
   const radius=size.length()*.65;key.target.position.copy(home);
   key.position.copy(home).add(new T.Vector3(dark?-.92:-.65,dark?1.29:1.35,dark?.53:.75).multiplyScalar(radius));
  }
  // Authored screen maps are self-lit in the night scene. Tune their
  // existing emission without postprocessing or extra light/shadow passes.
  // Shared display materials are deduplicated and day restores base exactly.
  for(const [material,{base,night}] of screenEmissions)material.emissiveIntensity=base*(dark?night:1);
  practicalLights.forEach(({light,base})=>{light.intensity=dark?0:base*.78;light.visible=!dark;});
  // Keep roof-local reflection soft and bounded; reuse the authored roof
  // and projector practicals. Billboard bounce has no shadow allocation.
  for(const {light,base,distance,nightDistance} of roofWashes){
   light.intensity=dark?0:base*.78;light.visible=!dark;light.distance=dark?nightDistance:distance;
  }
  if(billboardWash){billboardWash.intensity=0;billboardWash.visible=false;}
  // Existing shelf ceiling spot: reach the CRT/books rather than only the rear wall.
  if(shelfWash){const {light,dayTarget,nightTarget,distance,base}=shelfWash;
   light.target.position.copy(dark?nightTarget:dayTarget);light.distance=dark?4.6:distance;
   light.intensity=dark?0:base*.78;light.visible=!dark;light.target.updateMatrixWorld();
  }
  // Interior warm white practical: RGB strips are restrained accents only.
  if(deskWash){const {light,dayColor,base,distance}=deskWash;
   if(dark)light.color.setHex(0xffe6c3);else light.color.copy(dayColor);
   light.intensity=dark?0:base*.78;light.visible=!dark;light.distance=dark?4.6:distance;
  }
  idleDevices?.setTheme(dark);
  renderer.shadowMap.needsUpdate=true;request()
 }
 function applyDrawingBuffer(){
  const w=width,h=height;if(!w||!h)return;
  const dpr=quality?quality.pixelRatio(w,h,devicePixelRatio,usingMovingBudget):Math.min(devicePixelRatio,1.5,Math.sqrt(1300000/w/h));
  if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setDrawingBufferSize(w,h,dpr);
 }
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;if((width!==w||height!==h)&&touching()){releaseTouches();stopOrbit();stopZoom()}width=w;height=h;applyDrawingBuffer();request()}
 let drag:{id:number;x:number;y:number;yaw:number;pitch:number;w:number;h:number}|undefined,moved=false;
 type TouchPoint={x:number;y:number};
 const touches=new Map<number,TouchPoint>();
 let touchAnchor:{x:number;y:number;yaw:number;pitch:number;w:number;h:number;since:number}|undefined;
 let pinch:{distance:number;zoom:number}|undefined,touchMoved=false,touchClickUntil=0;
 const touching=()=>touches.size>0;
 function releaseTouches(){
  if(!touching())return;
  const ids=[...touches.keys()];touches.clear();touchAnchor=undefined;pinch=undefined;touchMoved=true;touchClickUntil=performance.now()+900;
  for(const id of ids)try{if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)}catch{/* capture already lost */}
 }
 function startTouchAnchor(point:TouchPoint){
  touchAnchor={...point,yaw:orbitYaw,pitch:orbitPitch,w:Math.max(width,1),h:Math.max(height,1),since:performance.now()};
 }
 function distanceBetweenTouches(){
  const points=touches.values(),a=points.next().value,b=points.next().value;
  return a&&b?Math.max(8,Math.hypot(a.x-b.x,a.y-b.y)):0;
 }
 function startPinch(){
  touchMoved=true;touchAnchor=undefined;stopOrbit();stopZoom();
  pinch={distance:distanceBetweenTouches(),zoom:view.zoom};
 }
 function touchDown(e:PointerEvent){
  if(!interactive||introAt||!room||pending||disposed||lost)return;
  clearHover();clearSpin();spinLast=0;
  if(!touching()){
   touchMoved=false;pinch=undefined;touchClickUntil=performance.now()+900;
   stopOrbit();stopZoom();orbitYaw=wrap(orbitYaw);orbitTargetYaw=orbitYaw;
  }
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  try{canvas.setPointerCapture(e.pointerId)}catch{/* fallback to actual pointer target */}
  if(touches.size===1)startTouchAnchor({x:e.clientX,y:e.clientY});
  else if(touches.size===2)startPinch();
  else touchMoved=true;
 }
 function touchMove(e:PointerEvent){
  if(!interactive||!touches.has(e.pointerId))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size>=2&&pinch){
   if(active!==null||pending||!pinch.distance)return;
   const zoom=clamp(pinch.zoom*distanceBetweenTouches()/pinch.distance,minZoom,maxZoom);
   if(reduced.matches){view.zoom=zoom;stopZoom()}else{zoomTarget=zoom;if(!zooming())zoomLast=performance.now()}
   request();return;
  }
  const anchor=touchAnchor;if(!anchor)return;
  const dx=e.clientX-anchor.x,dy=e.clientY-anchor.y;
  if(!touchMoved&&Math.hypot(dx,dy)<9)return;
  touchMoved=true;if(active!==null||pending)return;
  orbitTargetYaw=anchor.yaw-dx/anchor.w*Math.PI*2;
  orbitTargetPitch=clamp(anchor.pitch+dy/anchor.h*1.35,minFreeOrbitPitch,maxGroundPitch);
  if(reduced.matches){orbitYaw=orbitTargetYaw;orbitPitch=orbitTargetPitch;stopOrbit();applyOrbit()}else if(!orbiting())orbitLast=performance.now();
  request();
 }
 function touchEnd(e:PointerEvent){
  const point=touches.get(e.pointerId);if(!point)return;
  if(e.type!=="pointerup"){releaseTouches();stopOrbit();stopZoom();request();return}
  const tap=e.type==="pointerup"&&touches.size===1&&!touchMoved&&touchAnchor&&!pending&&interactive&&Math.hypot(e.clientX-touchAnchor.x,e.clientY-touchAnchor.y)<9&&performance.now()-touchAnchor.since<900;
  touches.delete(e.pointerId);touchClickUntil=performance.now()+900;
  if(touching()){
   touchMoved=true;stopOrbit();
   if(touches.size>=2)startPinch();else{pinch=undefined;const remaining=touches.values().next().value;if(remaining)startTouchAnchor(remaining)}
  }else{
   touchAnchor=undefined;pinch=undefined;
   if(tap){const selection=pick(e);if(selection)onFocus(selection.id,selection.source,e.isTrusted);else if(active!==null)onFocus(null,"back",e.isTrusted)}
  }
  request();
 }
 let hoverRaf=0,hoverPoint:{clientX:number;clientY:number}|undefined;
 function clearHover(){if(hoverRaf)cancelAnimationFrame(hoverRaf);hoverRaf=0;hoverPoint=undefined}
 function hover(e:PointerEvent){
  if(!room||introAt||tween||orbiting()||zooming()||pending||lost||disposed||!inView||document.hidden)return;
  hoverPoint={clientX:e.clientX,clientY:e.clientY};if(hoverRaf)return;
  // Coalesce expensive mesh picking once per displayed frame, without
  // requesting another 3D render merely to update the pointer cursor.
  hoverRaf=requestAnimationFrame(()=>{hoverRaf=0;const point=hoverPoint;hoverPoint=undefined;if(point&&interactive&&!drag&&!tween&&!orbiting()&&!zooming()&&!pending&&!lost&&!disposed)canvas.style.cursor=pick(point)?"zoom-in":active!==null?"zoom-out":"grab"});
 }
 function releaseDrag(){if(!drag)return;const id=drag.id;drag=undefined;moved=true;try{if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)}catch{/* already released */}}
 function down(e:PointerEvent){
  if(e.pointerType==="touch"){touchDown(e);return}
  if(introAt){moved=true;return}if(!interactive||!e.isPrimary||e.button!==0)return;moved=false;clearHover();if(active!==null||pending)return;
  stopOrbit();orbitYaw=wrap(orbitYaw);orbitTargetYaw=orbitYaw;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:orbitYaw,pitch:orbitPitch,w:Math.max(width,1),h:Math.max(height,1)};clearSpin();spinLast=0;canvas.setPointerCapture(e.pointerId)
 }
 function move(e:PointerEvent){if(e.pointerType==="touch"){touchMove(e);return}if(!interactive)return;if(!drag||drag.id!==e.pointerId){hover(e);return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<5)return;
  if(!moved){cancel();moved=true}canvas.style.cursor="grabbing";
  // Keep yaw unwrapped until the next gesture, so crossing ±pi or making
  // a rapid full turn never reverses direction due to angle wrapping.
  orbitTargetYaw=drag.yaw-dx/drag.w*Math.PI*2;orbitTargetPitch=clamp(drag.pitch+dy/drag.h*1.35,minFreeOrbitPitch,maxGroundPitch);
  if(reduced.matches){orbitYaw=orbitTargetYaw;orbitPitch=orbitTargetPitch;stopOrbit();applyOrbit()}else if(!orbiting())orbitLast=performance.now();
  request()
 }
 function end(e:PointerEvent){if(e.pointerType==="touch"||touches.has(e.pointerId)){touchEnd(e);return}if(drag?.id===e.pointerId){drag=undefined;if(e.type==="pointercancel")stopOrbit();canvas.style.cursor="grab";request()}}
 function touchPointerUp(e:PointerEvent){if(e.pointerType==="touch"||touches.has(e.pointerId))touchEnd(e)}
 function pick(e:Pick<MouseEvent,"clientX"|"clientY">):{id:ScreenId;source:"guide"|"device"}|null{
  if(!room)return null;const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return null;
  pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pointer,camera);
  if(!room.hitBounds.some(box=>ray.ray.intersectsBox(box)))return null;
  const hit=ray.intersectObjects(room.pickMeshes,false)[0];if(!hit)return null;const id=room.hitByMesh.get(hit.object);return id?{id,source:room.guideMeshes.has(hit.object)?"guide":"device"}:null;
 }
 function click(e:MouseEvent){
  // Touch tap is dispatched once on trusted pointerup. Ignore the synthetic
  // compatibility click, but never block a real mouse on hybrid hardware.
  const pointerType=(e as PointerEvent).pointerType,fromTouch=(e as MouseEvent&{sourceCapabilities?:{firesTouchEvents?:boolean}}).sourceCapabilities?.firesTouchEvents;
  if(pointerType==="touch"||fromTouch||(!pointerType&&performance.now()<touchClickUntil))return;
  if(!interactive||introAt||moved||!room)return;const selection=pick(e);if(selection)onFocus(selection.id,selection.source,e.isTrusted);else if(active!==null)onFocus(null,"back",e.isTrusted)}
 function wheel(e:WheelEvent){
  if(!interactive||introAt||!room||active!==null||pending)return;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?Math.max(height,1):1);
  const impulse=-delta*.0015,pendingDirection=zooming()?Math.sign(zoomTarget-view.zoom):0;
  // A reversed desktop wheel should immediately head the requested way,
  // not keep chasing an unfinished zoom target from the previous direction.
  const reversing=!mobile&&impulse!==0&&pendingDirection!==0&&Math.sign(impulse)!==pendingDirection;
  const zoom=clamp((zooming()&&!reversing?zoomTarget:view.zoom)*Math.exp(impulse),minZoom,maxZoom);
  if(zoom===(zooming()?zoomTarget:view.zoom))return;e.preventDefault();
  if(reduced.matches){view.zoom=zoom;stopZoom()}else{zoomTarget=zoom;if(!zooming())zoomLast=performance.now()}
  request();
 }
 function escape(e:KeyboardEvent){if(interactive&&!introAt&&e.key==="Escape"&&!(e.target instanceof HTMLElement&&e.target.closest("dialog[open]")))onFocus(null,"back",e.isTrusted)}
 function stop(){releaseTouches();if(raf)cancelAnimationFrame(raf);raf=0;clearHover();clearSpin();spinLast=0;motionLast=0;idleDevices?.pause()}
 function visibility(){if(document.hidden||!inView){finishIntro();if(pending){tween?.progress(1);tween=undefined;complete=true}stopZoom(true);stopOrbit(true);stop()}else request()}
 function onLost(e:Event){e.preventDefault();lost=true;ready=false;cancel();stop();onReady(false)}
 function onRestored(){lost=false;renderer.shadowMap.needsUpdate=true;resize();request()}
 function motionChanged(){if(reduced.matches){finishIntro();clearSpin();spinLast=0;motionLast=0;stopZoom(true);stopOrbit(true);if(pending){tween?.progress(1);tween=undefined;complete=true}}request()}
 const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;visibility()});observer.observe(canvas);
 const sizes=new ResizeObserver(resize);sizes.observe(canvas);
 canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",touchPointerUp);canvas.addEventListener("lostpointercapture",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("click",click);canvas.addEventListener("wheel",wheel,{passive:false});canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onRestored);
 document.addEventListener("visibilitychange",visibility);window.addEventListener("keydown",escape);reduced.addEventListener("change",motionChanged);canvas.style.cursor="grab";
 let loadTimer=0;
 function dispose(){if(disposed)return;disposed=true;for(const key of ["--sun-x","--sun-y","--sun-visibility","--sun-edge-x","--sun-edge-visibility"])skyViewport?.style.removeProperty(key);clearTimeout(loadTimer);controller.abort();cancel();stop();observer.disconnect();sizes.disconnect();canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",touchPointerUp);canvas.removeEventListener("lostpointercapture",end);canvas.removeEventListener("pointercancel",end);canvas.removeEventListener("click",click);canvas.removeEventListener("wheel",wheel);canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onRestored);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("keydown",escape);reduced.removeEventListener("change",motionChanged);screenEmissions.clear();if(billboardWash){scene.remove(billboardWash,billboardWash.target);billboardWash.dispose()}idleDevices?.dispose();courtyard?.dispose();exterior?.dispose();streetLamp?.dispose();leftStreetLamp?.dispose();room?.dispose();groundGeometry.dispose();groundMaterial.dispose();shadowMaterial.dispose();groundTexture.dispose();key.shadow.dispose();renderer.dispose()}
 // Keep a finite 15s inactivity timeout, but do not abort a slow transfer
 // that is actively receiving bytes. The absolute asset budget stays 55s.
 const loadStarted=performance.now();let lastLoaded=0;
 const armLoad=()=>{clearTimeout(loadTimer);loadTimer=window.setTimeout(()=>{if(!room&&!disposed){dispose();onReady(false)}},Math.max(0,Math.min(15000,55000-(performance.now()-loadStarted))))};
 armLoad();
 void loadRoom("/art/room.glb",controller.signal,progress=>{
  if(disposed)return;
  if(progress.phase==="prepare"||(progress.phase==="download"&&progress.loaded>lastLoaded)){if(progress.phase==="download")lastLoaded=progress.loaded;armLoad()}
  options.onLoadProgress?.(progress);
 }).then(asset=>{
  clearTimeout(loadTimer);if(disposed){asset.dispose();return}room=asset;scene.add(asset.root);streetLamp=createStreetLamp();leftStreetLamp=createStreetLamp("left");scene.add(streetLamp.root,leftStreetLamp.root);spinBase=asset.roofRotor?.rotation.y??0;
  refineGuideLabels(asset,renderer.capabilities.getMaxAnisotropy());
  asset.bounds.getCenter(home);asset.bounds.getSize(size);exteriorDistance=Math.max(4,size.length()*3);
  const floor=asset.bounds.min.y-.018;ground.position.set(home.x,floor,home.z);contactShadow.position.set(home.x,floor+.004,home.z);
  ground.scale.set(size.x*1.55,size.z*1.82,1);contactShadow.scale.copy(ground.scale);ground.visible=contactShadow.visible=true;
  exterior=refineExteriorDetails(asset,scene,floor);
  refineInteriorMaterials(asset.root);
  refineSunsetReceiver(asset.root);
  applySunset=sunsetFinishes(asset.root);
  courtyard=createCourtyard(scene,floor);courtyard.applyGroundAir(groundMaterial);
  const shelfAnchor=asset.root.getObjectByName("light_interior_shelf")?.getWorldPosition(new T.Vector3());
  const deskAnchor=asset.root.getObjectByName("light_interior")?.getWorldPosition(new T.Vector3());
  const crtAnchor=asset.root.getObjectByName("screen_about")?.getWorldPosition(new T.Vector3());
  for(const fixture of asset.practicals){
   // The old guide and roof spots remain disabled; the guide shades are unlit.
   if(fixture.kind==="guide"||fixture.kind==="roof")continue;
   const light=fixture.target?new T.SpotLight(fixture.color,fixture.intensity,fixture.distance,.72,.72,2):new T.PointLight(fixture.color,fixture.intensity,fixture.distance,2);
   light.position.copy(fixture.position);light.castShadow=false;
   if(light instanceof T.SpotLight&&fixture.target){light.target.position.copy(fixture.target);scene.add(light.target);
    if(shelfAnchor&&crtAnchor&&fixture.position.distanceToSquared(shelfAnchor)<1e-6){
     shelfWash={light,dayTarget:fixture.target.clone(),nightTarget:crtAnchor.clone().add(new T.Vector3(.36,0,-.55)),distance:fixture.distance,base:fixture.intensity};
    }
    if(deskAnchor&&fixture.position.distanceToSquared(deskAnchor)<1e-6)
     deskWash={light,dayColor:fixture.color.clone(),base:fixture.intensity,distance:fixture.distance};
    if(fixture.kind==="projector"){light.color.setHex(0xe994ae);light.angle=.88;light.penumbra=.90;}
   }
   scene.add(light);practicalLights.push({light,base:fixture.intensity});
   if(fixture.kind==="projector"){
    roofWashes.push({light,base:fixture.intensity,distance:fixture.distance,
     night:.75,nightDistance:2.6});
   }
  }
  // Existing artist-authored billboard fixture is a small static LED
  // reflection down onto its own roof cabinet, not a room-filling light.
  const billboardAnchor=asset.root.getObjectByName("light_billboard");
  if(billboardAnchor){
   const p=billboardAnchor.getWorldPosition(new T.Vector3());
   if([p.x,p.y,p.z].every(Number.isFinite)){
    billboardWash=new T.SpotLight(0x96e0e0,0,4.4,.68,.90,2);
    billboardWash.name="billboardRoofBounce";billboardWash.castShadow=false;
    billboardWash.position.copy(p);billboardWash.target.position.copy(p).add(new T.Vector3(0,-1.5,.65));
    scene.add(billboardWash,billboardWash.target);
   }
  }
  // Only device screen materials already carrying authored emission maps.
  // Includes decorative portrait, physical arcade/Projects, vending and LED.
  // The CRT shares its atlas with the desk; isolate its material, not its texture.
  // It faces into the room, so a stronger but bounded glow reads better obliquely.
  asset.root.getObjectByName("screen_about")?.traverse(o=>{if(o instanceof T.Mesh){
   const isolate=(m:T.Material)=>m instanceof T.MeshStandardMaterial&&m.emissiveMap?m.clone():m;
   o.material=Array.isArray(o.material)?o.material.map(isolate):isolate(o.material);
  }});
  for(const [name,night] of [["screen_about",4.2],["screen_experience",1.9],["screen_skills",1.9],["screen_projects",1.20],["screen_arcade",1.20],["screen_certificates",1.15],["screen_contact",.98]] as const){
   asset.root.getObjectByName(name)?.traverse(o=>{if(o instanceof T.Mesh){for(const material of Array.isArray(o.material)?o.material:[o.material]){
    if(material instanceof T.MeshStandardMaterial&&material.emissiveMap&&Number.isFinite(material.emissiveIntensity)){
     const prior=screenEmissions.get(material);if(prior)prior.night=Math.max(prior.night,night);else screenEmissions.set(material,{base:material.emissiveIntensity,night});
    }
   }}});
  }
  // The authored ceiling diffuser remains physical but unlit in sunset.
  ;(asset.root.getObjectByName("Surface / 19 · neutral ceiling light")??asset.root.getObjectByName(T.PropertyBinding.sanitizeNodeName("Surface / 19 · neutral ceiling light")))?.traverse(o=>{if(o instanceof T.Mesh){
   for(const material of Array.isArray(o.material)?o.material:[o.material])
    if(material instanceof T.MeshStandardMaterial&&material.emissive.getHex()!==0&&!screenEmissions.has(material))
     screenEmissions.set(material,{base:material.emissiveIntensity,night:0});
  }});
  for(const [name,night] of [["GamingWorkstationCyanStrip",.58],["GamingWorkstationLilacStrip",.58]] as const)
   asset.root.getObjectByName(name)?.traverse(o=>{if(o instanceof T.Mesh){
    for(const material of Array.isArray(o.material)?o.material:[o.material])
     if(material instanceof T.MeshStandardMaterial&&material.emissive.getHex()!==0&&!screenEmissions.has(material))
      screenEmissions.set(material,{base:material.emissiveIntensity,night});
   }});
  for(const [name,night] of [["LeftArcadePair_DecorativeScreens",1.15],["ByteJuiceV2DisplayLight",.45],["LeftPrizeCabinet_lamp",.52],["BinioStudioBrandLights",.64]] as const)
   asset.root.getObjectByName(name)?.traverse(o=>{if(o instanceof T.Mesh)for(const material of Array.isArray(o.material)?o.material:[o.material])
    if(material instanceof T.MeshStandardMaterial&&material.emissive.getHex()!==0&&!screenEmissions.has(material))
     screenEmissions.set(material,{base:material.emissiveIntensity,night});
   });
  idleDevices=createIdleDevices(asset,scene,mobile);
  applyDeviceSunset=sunsetDeviceShells(asset.root);
  setTheme(currentTheme);
  Object.assign(view,position(home.clone().add(vectorFor(settledYaw,settledPitch))),target(home));
  for(const x of [asset.bounds.min.x,asset.bounds.max.x])for(const y of [asset.bounds.min.y,asset.bounds.max.y])for(const z of [asset.bounds.min.z,asset.bounds.max.z])corners.push(new T.Vector3(x,y,z));
  const radius=size.length()*.65;rim.position.copy(home).add(new T.Vector3(.8,1,-1).multiplyScalar(radius));
  Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:radius*5});key.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;options.onLoadProgress?.({phase:"frame"});resize();request();
 }).catch(()=>{if(!disposed){dispose();onReady(false)}});
 function setInteractive(enabled:boolean){
  if(interactive===enabled)return;interactive=enabled;
  if(enabled){
   if(!introPlayed&&room){introPlayed=true;if(!reduced.matches&&inView&&!document.hidden){
    stopOrbit();stopZoom();view.zoom=zoomTarget=initialZoom;orbitYaw=initialYaw-Math.PI;orbitPitch=initialPitch;applyOrbit();introSettleEmitted=false;introAt=performance.now();canvas.style.cursor="default";
    try{options.onIntroStart?.()}catch{/* optional audio must never interrupt the orbit */}
   }}
   request();
  }else{finishIntro();releaseDrag();stopZoom(true);stopOrbit(true);stop()}
 }
 resize();return{setTheme,setInteractive,navigate,resize,dispose}
}
