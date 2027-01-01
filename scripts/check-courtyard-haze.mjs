import assert from "node:assert/strict";
import * as T from "three";
import {courtyardHazeProfileAt,courtyardRimPositionAt,courtyardAirAt,courtyardGroundAirMix,COURTYARD_CX,COURTYARD_CZ} from "../src/three/courtyard-haze.ts";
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
   const v72Alpha=1-T.MathUtils.smoothstep(h.t,.64+.045*n,1);
   assert(h.alpha>=v72Alpha-1e-9,"V73 grass remains visible farther outward");
   assert.equal(h.alpha,1-T.MathUtils.smoothstep(h.t,.76+.035*n,1));
   const priorTint=.055*T.MathUtils.smoothstep(h.t,.10,.60+.035*n)+.24*T.MathUtils.smoothstep(h.t,.60+.035*n,1);
   assert(h.colorMix<=priorTint*.75*.4+1e-10,"V73 tint at most 40% of V72");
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
// Angular color continuity: check full orbit fixed-world direction, with
// baseline air at the paving edge and the warm/cool endpoints at far rim.
const sunAngle=Math.atan2(.53,-.92),angleColors=[];
const sunward=(a,t,dark=true)=>courtyardAirAt(COURTYARD_CX+10*Math.cos(a),COURTYARD_CZ+10*Math.sin(a),t,dark);
const sun=sunward(sunAngle,.85),shade=sunward(sunAngle+Math.PI,.85);
assert.equal(sun.getHex(),0xc78b7c);
assert.equal(shade.getHex(),0x78556e);
assert(sun.r>shade.r&&sun.g>shade.g&&shade.b>shade.g);
const rose=sunward(sunAngle+Math.PI/2,.85);
assert.equal(rose.getHex(),0xa66f79);
assert(rose.r>rose.g&&rose.b>rose.g);
assert.equal(courtyardGroundAirMix(0),0);assert.equal(courtyardGroundAirMix(1.45),0);
assert.equal(courtyardGroundAirMix(1),.22);
for(let t=0;t<=2.2;t+=.01){
 const v72=.88*T.MathUtils.smoothstep(t,.40,.82)*(1-T.MathUtils.smoothstep(t,1,2.15));
 assert(courtyardGroundAirMix(t)<=v72*.25+1e-9);
}
// Representative compositing check: when grass transparency exposes the
// existing ground plane, the local backdrop also carries the same palette.
// No alpha changes are required to make the sunset colors distinguishable.
const canvasBg=new T.Color(0x805761),planeBase=new T.Color(0x8b7976),grassBase=new T.Color(0x9a9a53);
const viaBlend=(a,t,planeAlpha=.3,grassAlpha=.2)=>canvasBg.clone().lerp(planeBase.clone().lerp(sunward(a,t),courtyardGroundAirMix(t)),planeAlpha).lerp(grassBase.clone().lerp(sunward(a,t),.064),grassAlpha);
const composite=[sunAngle,sunAngle+Math.PI/2,sunAngle+Math.PI].map(a=>viaBlend(a,.85).getHexString());
assert.equal(new Set(composite).size,3);

let maxAngularStep=0;
for(let i=0;i<=360;i++){
 const a=sunAngle+i*Math.PI/180,c=sunward(a,.85);
 assert.equal(sunward(a,0).getHex(),0x98717b);
 assert.equal(sunward(a,.85,false).getHex(),0xbfc8d0);
 if(i)maxAngularStep=Math.max(maxAngularStep,...["r","g","b"].map(k=>Math.abs(c[k]-angleColors[i-1][k])));
 angleColors.push(c);
}
assert(maxAngularStep<.012,"soft continuous angular change");
assert(["r","g","b"].every(k=>Math.abs(angleColors[0][k]-angleColors[360][k])<1e-8));
let shaderLayers=0;
for(const name of ["Courtyard · shallow underground profile","Courtyard · asymmetric grass perimeter","Courtyard · natural grass fringe","Courtyard · soft foot contact","Courtyard · sunset penumbra","Courtyard · amber spill"]){
 const mat=root.getObjectByName(name).material,lib=mat.isMeshStandardMaterial?T.ShaderLib.standard:T.ShaderLib.basic;
 const shader={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};mat.onBeforeCompile(shader);
 assert.equal(shader.uniforms.courtyardRimRadii.value.length,72);
 assert(shader.fragmentShader.includes("courtyardRimRadii[(i+1)%72]")&&shader.fragmentShader.includes("diffuseColor.a*=courtyardAlpha"));
 assert(shader.fragmentShader.includes("smoothstep(.76+.035*n,1.0,t)")&&shader.fragmentShader.includes(".0165*smoothstep(.22,.72+.035*n,t)+.072*smoothstep(.72+.035*n,1.0,t)"));
 assert(shader.fragmentShader.includes("smoothstep(-1.0,0.0,facing)")&&shader.fragmentShader.includes("smoothstep(.30,.85,t)"));
 assert.equal(shader.uniforms.courtyardSunAir.value.getHex(),0xc78b7c);
 assert.equal(shader.uniforms.courtyardShadeAir.value.getHex(),0x78556e);
 assert(shader.uniforms.courtyardSunDirection.value.dot(new T.Vector2(-.92,.53).normalize())>.999999);
 shaderLayers++;
}
const underlay=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.42});
court.applyGroundAir(underlay);
const underlayShader={uniforms:{},vertexShader:T.ShaderLib.basic.vertexShader,fragmentShader:T.ShaderLib.basic.fragmentShader};
underlay.onBeforeCompile(underlayShader);
assert(underlayShader.fragmentShader.includes("rimAirMix")&&!underlayShader.fragmentShader.includes("diffuseColor.a*=courtyardAlpha"));
assert.equal(underlay.opacity,.42);assert.equal(underlayShader.uniforms.courtyardSunset.value,1);
const terrainNames=["Courtyard · contiguous irregular flagstones","Courtyard · connected grout bed","Courtyard · asymmetric grass perimeter","Courtyard · natural grass fringe","Courtyard · shallow underground profile"];
const positionsBefore=terrainNames.map(name=>root.getObjectByName(name).geometry.attributes.position.array.slice());
court.setTheme(true);
const terrainTint=terrainNames.map(name=>root.getObjectByName(name).material.color.toArray());
for(const [i,tint] of terrainTint.entries())assert(tint[0]>1&&tint[1]>1&&tint.every(x=>x<=1.25),"restrained sunset material lift");
court.setTheme(true);
terrainNames.forEach((name,i)=>assert.deepEqual(root.getObjectByName(name).material.color.toArray(),terrainTint[i]));
court.setTheme(false);
terrainNames.forEach((name,i)=>{
 const mesh=root.getObjectByName(name);
 assert.deepEqual(mesh.material.color.toArray(),[1,1,1]);
 assert.deepEqual(mesh.geometry.attributes.position.array,positionsBefore[i]);
});
assert.equal(underlayShader.uniforms.courtyardSunset.value,0);assert.equal(courtyardGroundAirMix(.85,false),0);
underlay.dispose();
const daylightMat=root.getObjectByName("Courtyard · asymmetric grass perimeter").material;
const daylightShader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
daylightMat.onBeforeCompile(daylightShader);
for(const u of ["courtyardAir","courtyardSunAir","courtyardShadeAir","courtyardRoseAir"])assert.equal(daylightShader.uniforms[u].value.getHex(),0xbfc8d0);
court.dispose();
const bounds=a=>[Math.min(...a),Math.max(...a)];
console.log(JSON.stringify({stoneVertices,groutVertices,grassVertices,clearGrassVertices,radialChecks,shaderLayers,terrainTint,angularChecks:361,maxAngularStep,sunAir:sun.getHexString(),shadeAir:shade.getHexString(),roseAir:rose.getHexString(),composite,ranges:ranges.map(r=>({t:r.t,alpha:bounds(r.alpha),colorMix:bounds(r.colorMix),previousAlpha:bounds(r.previousAlpha),previousColorMix:bounds(r.previousColorMix)}))},null,2));
