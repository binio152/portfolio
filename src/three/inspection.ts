import * as T from "three";
import gsap from "gsap";
import {projectFloorPoint,type FocusIndex} from "./navigation";

const spots=[
 {point:new T.Vector3(-4.78,1.87,1.55),radius:1.36,aim:new T.Vector3(-3.75,1.13,1.66),zoom:1.83,yaw:.8,pitch:.35},
 {point:new T.Vector3(.04,1.13,-1),radius:1.46,aim:new T.Vector3(.05,1.02,1.04),zoom:1.82,yaw:.22,pitch:.46},
 {point:new T.Vector3(3.02,3.18,-3.01),radius:1.58,aim:new T.Vector3(3.42,1.85,-1.98),zoom:1.78,yaw:.26,pitch:.31},
];
const box=(a:[number,number,number],b:[number,number,number])=>new T.Box3(new T.Vector3(...a),new T.Vector3(...b));
const walls=[box([-5.61,-1.25,-3.54],[-5.36,4.65,3.81]),box([-5.61,-1.25,-3.56],[5.13,4.65,-3.24])];
const obstacles=[...walls,box([-4.02,-1.25,-2.51],[4.02,.13,2.51]),box([-3.57,.13,-1.66],[3.5,2.5,.15]),box([-5.45,-1.25,-.79],[-4.58,3.66,2.45]),box([-5.39,-1.26,2.66],[-3.85,.16,3.4]),box([4.08,-1.25,-3.05],[5.02,.8,-1.99])];
const wrapAngle=(n:number)=>((n+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
export function inspection(canvas:HTMLCanvasElement,camera:T.OrthographicCamera,request:()=>void,onSelect:(index:FocusIndex)=>void,onManual:()=>void,onWalk:(distance:number)=>void){
 const raycaster=new T.Raycaster(),mouse=new T.Vector2(),projected=new T.Vector3(),hitPoint=new T.Vector3(),floorPoint=new T.Vector3();
 const floor=new T.Plane(new T.Vector3(0,1,0),1.22);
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
 function blocked(boxes:readonly T.Box3[],distance:number){
  const ray=raycaster.ray;
  return boxes.some(bounds=>{const p=ray.intersectBox(bounds,hitPoint);return !!p&&p.distanceTo(ray.origin)<distance-.025});
 }
 function setRay(event:MouseEvent){
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return false;
  mouse.set(2*(event.clientX-r.left)/r.width-1,1-2*(event.clientY-r.top)/r.height);
  raycaster.setFromCamera(mouse,camera);return true;
 }
 function pick(event:MouseEvent):{index:0|1|2|-1;distance:number|null}{
  if(!setRay(event))return{index:-1,distance:null};
  const ray=raycaster.ray;
  const floorHit=ray.intersectPlane(floor,floorPoint),floorDepth=floorHit?floorHit.distanceTo(ray.origin):Infinity;
  let index:0|1|2|-1=-1,nearest=Infinity;
  for(const [i,sphere]of [...volumes.entries(),[0,luggage] as const]){
   const p=ray.intersectSphere(sphere,hitPoint);if(!p)continue;
   const distance=p.distanceTo(ray.origin),centerDistance=ray.direction.dot(target.copy(sphere.center).sub(ray.origin));
   if(distance<nearest&&distance<floorDepth+.025&&!blocked(walls,centerDistance)){nearest=distance;index=i as 0|1|2}
  }
  if(index!==-1)return{index,distance:null};
  if(active!==null||state.mix>.001)return{index:-1,distance:null};
  if(!floorHit||blocked(obstacles,floorDepth))return{index:-1,distance:null};
  return{index:-1,distance:projectFloorPoint(floorHit)};
 }
 function select(event:MouseEvent){
  if(moved)return;const {index,distance}=pick(event);
  if(index!==-1&&index!==active)onSelect(index);
  else if(active!==null)onSelect(null);
  else if(distance!==null)onWalk(distance);
 }
 function start(event:PointerEvent){
  if(!event.isPrimary||event.button!==0)return;
  moved=false;drag={id:event.pointerId,x:event.clientX,y:event.clientY,dx:state.dx,dy:state.dy};canvas.setPointerCapture(event.pointerId);
 }
 function move(event:PointerEvent){
  if(!drag||drag.id!==event.pointerId){
   const {index,distance}=pick(event);canvas.style.cursor=index>=0?"zoom-in":distance!==null?"crosshair":active!==null?"zoom-out":"grab";return;
  }
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!moved&&Math.hypot(dx,dy)<5)return;
  if(!moved){onManual();cancel();drag.dx=state.dx;drag.dy=state.dy}
  moved=true;canvas.style.cursor="grabbing";
  const scale=active===null?Math.PI*2:2.6;
  const yaw=drag.dx-dx/Math.max(1,canvas.clientWidth)*scale;
  state.dx=wrapAngle(yaw);
  state.dy=clamp(drag.dy+dy/Math.max(1,canvas.clientHeight)*1.25,-.55,.88);request();
 }
 function end(event:PointerEvent){if(drag?.id!==event.pointerId)return;drag=undefined;canvas.style.cursor="grab"}
 function escape(event:KeyboardEvent){if(event.key==="Escape")onSelect(null)}
 canvas.addEventListener("click",select);canvas.addEventListener("pointerdown",start);canvas.addEventListener("pointermove",move);canvas.addEventListener("lostpointercapture",end);canvas.addEventListener("pointercancel",end);window.addEventListener("keydown",escape);
 return{
  transition,cancel,
  reset(){cancel();active=null;state.mix=state.dx=state.dy=0;request()},
  isSettled(index:FocusIndex){return active===index&&!tween&&Math.abs(state.mix-(index===null?0:1))<.0001&&!state.dx&&!state.dy},
  fitWeight(){return Math.abs(state.dx)+Math.abs(state.dy)>.001?1-state.mix:0},
  adjust(aim:T.Vector3,azimuth:number,elevation:number){
   aim.lerp(target.set(state.x,state.y,state.z),state.mix);
   camera.zoom=T.MathUtils.lerp(1,state.zoom,state.mix);
   const yaw=T.MathUtils.lerp(azimuth,state.yaw,state.mix)+state.dx,pitch=clamp(T.MathUtils.lerp(elevation,state.pitch,state.mix)+state.dy,.16,1.17);
   camera.position.setFromSphericalCoords(16,Math.PI/2-pitch,yaw);
  },
  project(){
   const style=canvas.parentElement?.style;
   spots.forEach((spot,i)=>{
    projected.copy(spot.point);if(i===1)projected.y+=1.04;
    floorPoint.copy(projected);projected.project(camera);
    mouse.set(projected.x,projected.y);raycaster.setFromCamera(mouse,camera);
    const visible=Math.abs(projected.x)<=.99&&Math.abs(projected.y)<=.99&&!blocked(walls,floorPoint.distanceTo(raycaster.ray.origin));
    style?.setProperty("--spot-x"+i,50+projected.x*50+"%");style?.setProperty("--spot-y"+i,50-projected.y*50+"%");style?.setProperty("--spot-visibility"+i,visible?"visible":"hidden");
   });
  },
  dispose(){cancel();canvas.removeEventListener("click",select);canvas.removeEventListener("pointerdown",start);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("lostpointercapture",end);canvas.removeEventListener("pointercancel",end);window.removeEventListener("keydown",escape)}
 }
}
