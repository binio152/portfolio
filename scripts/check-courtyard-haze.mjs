import assert from "node:assert/strict";
import * as T from "three";
import {courtyardHazeProfileAt,courtyardRimPositionAt} from "../src/three/courtyard-haze.ts";
import {courtyardPerimeter,courtyardPavedPerimeter} from "../src/three/courtyard-ground.ts";
import {createCourtyard} from "../src/three/courtyard.ts";
const scene=new T.Scene(),court=createCourtyard(scene,-.018),root=court.root;
let stoneVertices=0,groutVertices=0,grassVertices=0,clearGrassVertices=0,radialChecks=0;
for(const [name,layer] of [["Courtyard · contiguous irregular flagstones","stone"],["Courtyard · connected grout bed","grout"]]){
 const mesh=root.getObjectByName(name),p=mesh.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const h=courtyardHazeProfileAt(p.getX(i),p.getZ(i),layer);
  assert.equal(h.alpha,1);assert.equal(h.colorMix,0);
  if(layer==="stone")stoneVertices++;else groutVertices++;
 }
 const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
 mesh.material.onBeforeCompile(shader);
 assert(!shader.fragmentShader.includes("courtyardVisibility"),"paving has no haze shader");
}
const inner=courtyardPavedPerimeter(),outer=courtyardPerimeter(),levels=[0,.1,.25,.5,.65,.8,.95,1];
const ranges=levels.map(t=>({t,alpha:[],colorMix:[],previousAlpha:[],previousColorMix:[]}));
for(let i=0;i<inner.length;i++){
 const j=(i+1)%inner.length;
 // Sample all angular chords including irregular grass tongues.
 for(const f of [0,.25,.5,.75]){
  const a={x:T.MathUtils.lerp(inner[i].x,inner[j].x,f),z:T.MathUtils.lerp(inner[i].z,inner[j].z,f)};
  const b={x:T.MathUtils.lerp(outer[i].x,outer[j].x,f),z:T.MathUtils.lerp(outer[i].z,outer[j].z,f)};
  assert(Math.abs(courtyardRimPositionAt(a.x,a.z).t)<1e-9,"actual paving polygon edge exact");
  assert(Math.abs(courtyardRimPositionAt(b.x,b.z).t-1)<1e-9,"actual outer polygon exact");
  let lastAlpha=1,lastTint=0;
  for(const [k,t] of levels.entries()){
   const x=T.MathUtils.lerp(a.x,b.x,t),z=T.MathUtils.lerp(a.z,b.z,t),h=courtyardHazeProfileAt(x,z);
   assert(h.alpha<=lastAlpha+1e-7&&h.colorMix>=lastTint-1e-7);
   // Compare against V68 at the same real world point, including noise.
   const n=.63*Math.sin(x*.48+z*.19)+.37*Math.cos(z*.71-x*.26);
   const oldAlpha=1-T.MathUtils.smoothstep(h.t,.56+.055*n,1);
   const oldTint=.095*T.MathUtils.smoothstep(h.t,.08,.54+.035*n)+.35*T.MathUtils.smoothstep(h.t,.54+.035*n,1);
   assert(h.alpha>=oldAlpha-1e-9&&h.colorMix<=oldTint+1e-9,"V69 mist is never stronger than V68");
   ranges[k].previousAlpha.push(oldAlpha);ranges[k].previousColorMix.push(oldTint);
   if(t===0){assert.equal(h.alpha,1);assert.equal(h.colorMix,0)}
   if(t===1)assert(h.alpha<1e-8);
   lastAlpha=h.alpha;lastTint=h.colorMix;radialChecks++;
   ranges[k].alpha.push(h.alpha);ranges[k].colorMix.push(h.colorMix);
  }
 }
}
for(const name of ["Courtyard · asymmetric grass perimeter","Courtyard · natural grass fringe"]){
 const p=root.getObjectByName(name).geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const h=courtyardHazeProfileAt(p.getX(i),p.getZ(i));
  grassVertices++;if(h.t<=0){assert.equal(h.alpha,1);assert.equal(h.colorMix,0);clearGrassVertices++;}
 }
}
let shaderLayers=0;
for(const name of ["Courtyard · shallow underground profile","Courtyard · asymmetric grass perimeter","Courtyard · natural grass fringe","Courtyard · soft foot contact","Courtyard · sunset penumbra","Courtyard · amber spill"]){
 const mat=root.getObjectByName(name).material,lib=mat.isMeshStandardMaterial?T.ShaderLib.standard:T.ShaderLib.basic;
 const shader={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};mat.onBeforeCompile(shader);
 assert.equal(shader.uniforms.courtyardRimRadii.value.length,72);
 assert(shader.fragmentShader.includes("courtyardRimRadii[(i+1)%72]")&&shader.fragmentShader.includes("diffuseColor.a*=courtyardAlpha"));
 assert(shader.fragmentShader.includes("smoothstep(.64+.045*n,1.0,t)")&&shader.fragmentShader.includes(".055*smoothstep(.10,.60+.035*n,t)+.24*smoothstep(.60+.035*n,1.0,t)"));
 shaderLayers++;
}
court.dispose();
const bounds=a=>[Math.min(...a),Math.max(...a)];
console.log(JSON.stringify({stoneVertices,groutVertices,grassVertices,clearGrassVertices,radialChecks,shaderLayers,ranges:ranges.map(r=>({t:r.t,alpha:bounds(r.alpha),colorMix:bounds(r.colorMix),previousAlpha:bounds(r.previousAlpha),previousColorMix:bounds(r.previousColorMix)}))},null,2));
