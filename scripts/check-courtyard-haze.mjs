// Targeted V65 material test. No geometry/orbit stress rerun or GPU claim.
import assert from "node:assert/strict";
import * as T from "three";
import {courtyardHazeProfileAt,courtyardHazeAt} from "../src/three/courtyard-haze.ts";
import {courtyardPerimeter} from "../src/three/courtyard-ground.ts";
import {createCourtyard} from "../src/three/courtyard.ts";
const perimeter=courtyardPerimeter(),radii=[0,.4,.58,.65,.7,.78,.83,.86,.9,.94,.97,1],stats=new Map(radii.map(r=>[r,{alpha:[],mix:[]}]));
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
assert.deepEqual(ranges[.4].alpha,[1,1]);
assert(ranges[.65].alpha[0]>.995&&ranges[.65].colorMix[0]>0,"subtle early haze instead of transparency");
assert(ranges[.78].alpha[0]>.98&&ranges[.83].alpha[0]>.97&&ranges[.86].alpha[0]>.96,"near surfaces stay clear");
assert(ranges[.9].alpha[0]>.75&&ranges[.9].alpha[1]<.91);
assert(ranges[.94].alpha[0]>.25&&ranges[.94].alpha[1]<.55);
assert.equal(ranges[1].alpha[1],0,"soft disappearance at exact original outline");
assert(ranges[.94].colorMix[0]>.30,"distant surface loses contrast gradually");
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
assert(decos[0]>.95&&decos[Math.floor(decos.length/2)]>.975,"all actual V64 decoration feet remain visually grounded");
const layers=["Courtyard · shallow underground profile","Courtyard · connected grout bed","Courtyard · contiguous irregular flagstones","Courtyard · asymmetric grass perimeter","Courtyard · natural grass fringe","Courtyard · soft foot contact","Courtyard · sunset penumbra","Courtyard · amber spill"];
for(const name of layers){
 const obj=courtyard.root.getObjectByName(name),mat=obj.material,lib=mat.isMeshStandardMaterial?T.ShaderLib.standard:T.ShaderLib.basic;
 assert(mat.transparent&&!mat.depthWrite&&mat.forceSinglePass);
 const shader={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};mat.onBeforeCompile(shader);
 assert(shader.fragmentShader.includes("vec2 courtyardDepth=courtyardVisibility(vCourtyardXZ)")&&shader.fragmentShader.includes("diffuseColor.a*=courtyardAlpha"));
 assert(shader.fragmentShader.includes("0.018*smoothstep(0.6+0.012*n,0.84+0.006*n,r)")&&shader.fragmentShader.includes("0.782*smoothstep(0.885+0.006*n,0.992+0.008*n,r)"),"CPU and GLSL use identical generated stage coefficients");
}
courtyard.dispose();
console.log(JSON.stringify({radialChecks,shaderLayers:layers.length,decorChecks:decos.length,minimumDecorOpacity:decos[0],medianDecorOpacity:decos[Math.floor(decos.length/2)],ranges},null,2));
