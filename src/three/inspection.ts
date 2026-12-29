import * as T from "three";
import gsap from "gsap";
import type {FocusIndex} from "./navigation";

// Lightweight picking volumes keep targets selectable after geometry merging.
const spots=[
 {point:new T.Vector3(-4.78,1.87,1.55),radius:1.36,aim:new T.Vector3(-3.75,1.13,1.66),zoom:1.83,yaw:.8,pitch:.35},
 {point:new T.Vector3(.04,1.13,-1),radius:1.46,aim:new T.Vector3(.05,1.02,1.04),zoom:1.82,yaw:.22,pitch:.46},
 {point:new T.Vector3(3.02,3.18,-3.01),radius:1.58,aim:new T.Vector3(3.42,1.85,-1.98),zoom:1.78,yaw:.26,pitch:.31},
];
export function inspection(canvas:HTMLCanvasElement,camera:T.OrthographicCamera,request:()=>void,onSelect:(index:FocusIndex)=>void,onManual:()=>void){
 const raycaster=new T.Raycaster(),mouse=new T.Vector2(),projected=new T.Vector3();
 const volumes=spots.map(({point,radius})=>new T.Sphere(point,radius)),luggage=new T.Sphere(new T.Vector3(-4.58,-.62,3.14),.89);
 const state={mix:0,x:0,y:0,z:0,zoom:1,yaw:0,pitch:0,dx:0,dy:0};
 let active:FocusIndex=null,tween:gsap.core.Tween|undefined;
 let drag:{id:number;x:number;y:number;dx:number;dy:number}|undefined,moved=false;
 const clamp=T.MathUtils.clamp,target=new T.Vector3();
 function cancel(){tween?.kill();tween=undefined}
 function transition(index:FocusIndex,duration:number,done:()=>void){
  cancel();const spot=index===null?null:spots[index];
  const values=spot?{x:spot.aim.x,y:spot.aim.y,z:spot.aim.z,zoom:spot.zoom,yaw:spot.yaw,pitch:spot.pitch}:{};
  if(active===null&&!state.mix)Object.assign(state,values);
  active=index;
  const end={...values,dx:0,dy:0,mix:spot?1:0};
  if(duration===0){Object.assign(state,end);request();done();return}
  tween=gsap.to(state,{...end,duration,ease:"power2.inOut",onUpdate:request,onComplete:()=>{tween=undefined;done()}});
 }
 function hit(event:MouseEvent){
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return -1;
  mouse.set(2*(event.clientX-r.left)/r.width-1,1-2*(event.clientY-r.top)/r.height);
  raycaster.setFromCamera(mouse,camera);
  if(raycaster.ray.intersectsSphere(luggage))return 0;
  return volumes.findIndex(s=>raycaster.ray.intersectsSphere(s));
 }
 function select(event:MouseEvent){
  if(moved)return;const index=hit(event);
  if(index>=0&&index!==active)onSelect(index as 0|1|2);
  else if(active!==null)onSelect(null);
 }
 function start(event:PointerEvent){
  if(!event.isPrimary||event.button!==0)return;
  moved=false;drag={id:event.pointerId,x:event.clientX,y:event.clientY,dx:state.dx,dy:state.dy};canvas.setPointerCapture(event.pointerId);
 }
 function move(event:PointerEvent){
  if(!drag||drag.id!==event.pointerId){canvas.style.cursor=hit(event)>=0?"zoom-in":active!==null?"zoom-out":"grab";return}
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!moved&&Math.hypot(dx,dy)<5)return;
  if(!moved){onManual();cancel();drag.dx=state.dx;drag.dy=state.dy}
  moved=true;canvas.style.cursor="grabbing";
  state.dx=clamp(drag.dx-dx/Math.max(1,canvas.clientWidth)*2.6,-1.1,1.1);
  state.dy=clamp(drag.dy+dy/Math.max(1,canvas.clientHeight),-.58,.58);request();
 }
 function end(event:PointerEvent){if(drag?.id!==event.pointerId)return;drag=undefined;canvas.style.cursor="grab"}
 function escape(event:KeyboardEvent){if(event.key==="Escape")onSelect(null)}
 canvas.addEventListener("click",select);canvas.addEventListener("pointerdown",start);canvas.addEventListener("pointermove",move);canvas.addEventListener("lostpointercapture",end);canvas.addEventListener("pointercancel",end);window.addEventListener("keydown",escape);
 return{
  transition,cancel,
  reset(){cancel();active=null;state.mix=state.dx=state.dy=0;request()},
  isSettled(index:FocusIndex){return active===index&&!tween&&Math.abs(state.mix-(index===null?0:1))<.0001&&!state.dx&&!state.dy},
  adjust(aim:T.Vector3,azimuth:number,elevation:number){
   aim.lerp(target.set(state.x,state.y,state.z),state.mix);
   camera.zoom=T.MathUtils.lerp(1,state.zoom,state.mix);
   const yaw=clamp(T.MathUtils.lerp(azimuth,state.yaw,state.mix)+state.dx,.035,1.19),pitch=clamp(T.MathUtils.lerp(elevation,state.pitch,state.mix)+state.dy,.18,.82);
   camera.position.setFromSphericalCoords(16,Math.PI/2-pitch,yaw);
  },
  project(){
   const style=canvas.parentElement?.style;
   spots.forEach((spot,i)=>{projected.copy(spot.point);if(i===1)projected.y+=1.04;projected.project(camera);style?.setProperty("--spot-x"+i,50+projected.x*50+"%");style?.setProperty("--spot-y"+i,50-projected.y*50+"%")});
  },
  dispose(){cancel();canvas.removeEventListener("click",select);canvas.removeEventListener("pointerdown",start);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("lostpointercapture",end);canvas.removeEventListener("pointercancel",end);window.removeEventListener("keydown",escape)}
 }
}
