/** The traveler moves along a real floor corridor, not through the furniture.
 * Coordinates are shared by scroll poses, interrupted focus walks and reset. */
export type FocusIndex=0|1|2|null;
export type FloorPoint={x:number;z:number};
export const routeNodes:readonly FloorPoint[]=[
 {x:-3.54,z:3.05},{x:0,z:3.05},{x:3.90,z:3.05},
 {x:4.29,z:2.99},{x:4.53,z:2.73},{x:4.53,z:-1.43},
];
const lengths=routeNodes.slice(1).map((p,i)=>Math.hypot(p.x-routeNodes[i].x,p.z-routeNodes[i].z));
const cumulative=[0,...lengths.map((_,i)=>lengths.slice(0,i+1).reduce((s,n)=>s+n,0))];
export const routeLength=cumulative.at(-1)!;
const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));
export function pointAt(distance:number):FloorPoint{
 const d=clamp(distance,0,routeLength);
 const i=lengths.findIndex((_,i)=>d<=cumulative[i+1]);
 const a=routeNodes[i],b=routeNodes[i+1],t=(d-cumulative[i])/lengths[i];
 return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
}
const smooth=(n:number,a:number,b:number)=>{const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t)};
export function homeDistance(progress:number){
 return -2.82+3.04*smooth(progress,.08,.42)+2.5*smooth(progress,.58,.92)-routeNodes[0].x;
}
export function focusDistance(index:FocusIndex,progress:number){
 return index===null?homeDistance(progress):index===0?0:index===1?cumulative[1]:routeLength;
}
export function facingAt(distance:number,direction:number){
 const before=pointAt(distance-.17*direction),after=pointAt(distance+.17*direction);
 return Math.atan2(after.x-before.x,after.z-before.z);
}
export function arrivalFacing(index:FocusIndex,progress:number){
 return index===0?-1.36:index===1?Math.PI:index===2?-2.3:.27+.34*smooth(progress,.08,.42)+.29*smooth(progress,.58,.92);
}
export function walkDuration(from:number,to:number){
 return clamp(.62+Math.abs(to-from)*.145,.65,2.18);
}
export function isFocusIndex(value:number|null):value is FocusIndex{return value===null||value===0||value===1||value===2}
