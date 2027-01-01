// Targeted V65 material test. No geometry/orbit stress rerun or GPU claim.
import assert from "node:assert/strict";
import * as T from "three";
import {courtyardHazeProfileAt,courtyardHazeAt,courtyardLandRadius,COURTYARD_CX,COURTYARD_CZ,COURTYARD_XR,COURTYARD_ZR,COURTYARD_HAZE_SPAN,COURTYARD_REAR_HAZE_SPAN,courtyardRearWeight} from "../src/three/courtyard-haze.ts";
import {courtyardPerimeter} from "../src/three/courtyard-ground.ts";
import {createCourtyard} from "../src/three/courtyard.ts";
const perimeter=courtyardPerimeter(),radii=[0,.4,.65,.70,.78,.83,.85,.86,.90,.92,.94,.97,1],stats=new Map(radii.map(r=>[r,{alpha:[],mix:[]}]));
let radialChecks=0;
for(const p of perimeter){
 let prev=1,tint=0;
 for(const r of radii){
  const x=-.55+(p.x+.55)*r,z=.36+(p.z-.36)*r,{alpha,colorMix}=courtyardHazeProfileAt(x,z);
  assert(alpha<=prev+1e-9&&colorMix>=tint-1e-9,"graded haze advances smoothly outward");
  assert.equal(courtyardHazeAt(x,z),alpha);
  stats.get(r).alpha.push(alpha);stats.get(r).mix.push(colorMix);
  prev=alpha;tint=colorMix;radialChecks++;
 }
}
const bounds=values=>[Math.min(...values),Math.max(...values)];
const ranges=Object.fromEntries([...stats].map(([r,s])=>[r,{alpha:bounds(s.alpha),colorMix:bounds(s.mix)}]));
assert.equal(COURTYARD_HAZE_SPAN,.75);
assert.deepEqual(ranges[.4].alpha,[1,1]);
assert(ranges[.78].alpha[0]>.99,"near terrain stays clear");
assert(ranges[.85].alpha[0]>.98&&ranges[.86].alpha[0]>.98,"inner grass remains clear");
assert(ranges[.90].alpha[0]>.94,"mid-rim grass gains readability");
assert(ranges[.94].alpha[0]>.55&&ranges[.94].alpha[1]<.75,"far grass still transitions softly");
assert.equal(ranges[1].alpha[1],0,"soft disappearance at exact original outline");
assert(ranges[.94].colorMix[1]<.30&&ranges[.97].colorMix[0]>.25,"air tint intensifies only farther outward");
const scene=new T.Scene(),courtyard=createCourtyard(scene,-.018);scene.updateMatrixWorld(true);
const decos=[];courtyard.root.traverse(o=>{
 if(!(o instanceof T.InstancedMesh)||!o.castShadow)return;
 o.geometry.computeBoundingBox();
 for(let i=0;i<o.count;i++){
  const mat=new T.Matrix4();o.getMatrixAt(i,mat);
  const center=o.geometry.boundingBox.clone().applyMatrix4(mat).applyMatrix4(o.matrixWorld).getCenter(new T.Vector3());
  decos.push(courtyardHazeAt(center.x,center.z));
 }
});
decos.sort((a,b)=>a-b);
const prevAlpha=(r,n)=>1-.018*T.MathUtils.smoothstep(r,.60+.012*n,.84+.006*n)-.20*T.MathUtils.smoothstep(r,.846+.007*n,.959+.005*n)-.782*T.MathUtils.smoothstep(r,.885+.006*n,.992+.008*n);
const prevTint=(r,n)=>.065*T.MathUtils.smoothstep(r,.58+.015*n,.81+.007*n)+.135*T.MathUtils.smoothstep(r,.76+.010*n,.93+.006*n)+.28*T.MathUtils.smoothstep(r,.89+.006*n,.992+.008*n);
const grass=courtyard.root.getObjectByName("Courtyard · natural grass fringe"),turf=courtyard.root.getObjectByName("Courtyard · asymmetric grass perimeter");
let grassSamples=0,oldAlpha=0,newAlpha=0,oldTint=0,newTint=0;
for(const mesh of [grass,turf]){
 const pos=mesh.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),dx=(x-COURTYARD_CX)/COURTYARD_XR,dz=(z-COURTYARD_CZ)/COURTYARD_ZR;
  const r=Math.hypot(dx,dz)/courtyardLandRadius(Math.atan2(dz,dx));
  if(r<.85||r>.94)continue;
  const n=.63*Math.sin(x*.48+z*.19)+.37*Math.cos(z*.71-x*.26),current=courtyardHazeProfileAt(x,z);
  const previous=prevAlpha(r,n),beforeTint=prevTint(r,n);
  assert(current.alpha>=previous-1e-8&&current.colorMix<=beforeTint+1e-8,"every sampled grass vertex becomes clearer");
  oldAlpha+=previous;newAlpha+=current.alpha;oldTint+=beforeTint;newTint+=current.colorMix;grassSamples++;
 }
}
assert(grassSamples>100&&newAlpha/grassSamples-oldAlpha/grassSamples>.08,"real grass samples gain meaningful clarity");

assert(decos[0]>.95&&decos[Math.floor(decos.length/2)]>.975,"all actual V64 decoration feet remain visually grounded");
const layers=["Courtyard · shallow underground profile","Courtyard · connected grout bed","Courtyard · contiguous irregular flagstones","Courtyard · asymmetric grass perimeter","Courtyard · natural grass fringe","Courtyard · soft foot contact","Courtyard · sunset penumbra","Courtyard · amber spill"];
for(const name of layers){
 const obj=courtyard.root.getObjectByName(name),mat=obj.material,lib=mat.isMeshStandardMaterial?T.ShaderLib.standard:T.ShaderLib.basic;
 assert(mat.transparent&&!mat.depthWrite&&mat.forceSinglePass);
 const shader={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};mat.onBeforeCompile(shader);
 assert(shader.fragmentShader.includes("vec3 courtyardDepth=courtyardVisibility(vCourtyardXZ)")&&shader.fragmentShader.includes("diffuseColor.a*=courtyardAlpha"));
 assert(shader.fragmentShader.includes("float span=mix(0.75,0.42,rear)"));
 assert(shader.fragmentShader.includes("0.018*smoothstep(0.6+0.012*n,0.84+0.006*n,r)")&&shader.fragmentShader.includes("0.782*smoothstep(0.885+0.006*n,0.992+0.008*n,r)"),"CPU and GLSL use identical generated stage coefficients");
}
// Compare each point in the rear, side, near half, and near-vertical
// cases, rotating through the whole scene rather than one screenshot angle.
let directionalChecks=0,rearAt94=[],sideAt94=[],frontAt94=[],maxStep=0;
for(const p of perimeter){
 const nx=p.x-COURTYARD_CX,nz=p.z-COURTYARD_CZ,len=Math.hypot(nx,nz),ux=nx/len,uz=nz/len;
 for(const r of [.85,.90,.94,.97,1]){
  const x=COURTYARD_CX+nx*r,z=COURTYARD_CZ+nz*r,old=courtyardHazeProfileAt(x,z);
  const front=courtyardHazeProfileAt(x,z,COURTYARD_CX+ux*20,COURTYARD_CZ+uz*20);
  const back=courtyardHazeProfileAt(x,z,COURTYARD_CX-ux*20,COURTYARD_CZ-uz*20);
  const side=courtyardHazeProfileAt(x,z,COURTYARD_CX+uz*20,COURTYARD_CZ-ux*20);
  assert.equal(front.alpha,old.alpha,"near response preserved exactly");
  assert(back.alpha>=old.alpha&&side.alpha>=old.alpha&&back.colorMix<=old.colorMix+1e-9);
  if(r===1)assert.equal(back.alpha,0,"outermost rim still dissolves");
  if(r===.94){rearAt94.push(back.alpha);sideAt94.push(side.alpha);frontAt94.push(front.alpha);}
  const center=courtyardHazeProfileAt(x,z,COURTYARD_CX,COURTYARD_CZ);
  assert.equal(center.alpha,old.alpha,"near-vertical camera safely falls back");
  let previous;
  for(let a=0;a<=360;a+=2){
   const angle=a*Math.PI/180,now=courtyardHazeAt(x,z,COURTYARD_CX+Math.cos(angle)*20,COURTYARD_CZ+Math.sin(angle)*20);
   if(previous!==undefined)maxStep=Math.max(maxStep,Math.abs(previous-now));
   previous=now;directionalChecks++;
  }
 }
}
assert(Math.min(...rearAt94)>.95&&Math.min(...sideAt94)>.90,"rear/side grass remains clear through 94% radius");
assert(maxStep<.05,"orbit response changes gradually");
courtyard.dispose();
console.log(JSON.stringify({directionalChecks,rearAt94:bounds(rearAt94),sideAt94:bounds(sideAt94),frontAt94:bounds(frontAt94),maxStep,radialChecks,shaderLayers:layers.length,grassSamples,oldGrassAlpha:oldAlpha/grassSamples,newGrassAlpha:newAlpha/grassSamples,oldGrassTint:oldTint/grassSamples,newGrassTint:newTint/grassSamples,decorChecks:decos.length,minimumDecorOpacity:decos[0],medianDecorOpacity:decos[Math.floor(decos.length/2)],ranges},null,2));
