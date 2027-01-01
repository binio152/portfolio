import * as T from "three";
export const COURTYARD_CX=-.55,COURTYARD_CZ=.36,COURTYARD_XR=13.8525,COURTYARD_ZR=11.44;
export function courtyardLandRadius(a:number){
 return 1+.049*Math.sin(a+.59)+.048*Math.cos(2*a+.68)+.056*Math.sin(3*a-.83)+.026*Math.cos(5*a+.34)+.010*Math.sin(11*a+1);
}
// Shared exact paving outline. Ground construction imports these same
// functions; no vertex position, radius or seed is changed.
export const meadowTongues=[
 {a:.71,w:.105,d:.100,vigor:.86},{a:1.68,w:.052,d:.083,vigor:.51},
 {a:2.86,w:.085,d:.070,vigor:.94},{a:5.47,w:.11,d:.080,vigor:.75},
] as const;
export function baseInnerRatio(a:number){return .899+.033*Math.sin(a+.78)+.029*Math.cos(3*a+.2)+.015*Math.sin(7*a+1.3)+.007*Math.cos(11*a-.6)}
export function tongueDepth(a:number){
 let depth=0;
 for(const p of meadowTongues){
  const delta=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a))/p.w;
  if(Math.abs(delta)>2.4)continue;
  const irregular=.78+.22*Math.cos(delta*1.6)+.075*Math.sin(delta*4.2+p.a*3);
  depth=Math.max(depth,p.d*Math.exp(-.5*delta*delta)*irregular);
 }
 return depth;
}
export function innerRatio(a:number){return baseInnerRatio(a)-tongueDepth(a)}

const TAU=Math.PI*2,SEG=72,STEP=TAU/SEG;
const radii=Array.from({length:SEG},(_,i)=>{
 const a=i*STEP,outer=courtyardLandRadius(a);
 return new T.Vector2(outer*innerRatio(a),outer);
});
// A ray intersects the chord between the two sampled polygon vertices.
// This matches the actual 72-point grout and turf boundaries, including
// every irregular grass tongue, rather than an approximate ellipse.
function chordRadius(r0:number,r1:number,f:number){
 return r0*r1*Math.sin(STEP)/(r1*Math.sin((1-f)*STEP)+r0*Math.sin(f*STEP));
}
export function courtyardRimPositionAt(x:number,z:number){
 const dx=(x-COURTYARD_CX)/COURTYARD_XR,dz=(z-COURTYARD_CZ)/COURTYARD_ZR;
 const a=(Math.atan2(dz,dx)+TAU)%TAU,index=a/STEP,i=Math.floor(index)%SEG,f=index-Math.floor(index);
 const p=radii[i],q=radii[(i+1)%SEG],inner=chordRadius(p.x,q.x,f),outer=chordRadius(p.y,q.y,f);
 const t=(Math.hypot(dx,dz)-inner)/Math.max(.00001,outer-inner);
 return {t,inner,outer};
}
type Layer="stone"|"grout"|"grass"|"blade"|"soil"|"spill";
export function courtyardHazeProfileAt(x:number,z:number,layer:Layer="grass"){
 const {t}=courtyardRimPositionAt(x,z);
 if(layer==="stone"||layer==="grout")return {alpha:1,colorMix:0,t};
 const n=.63*Math.sin(x*.48+z*.19)+.37*Math.cos(z*.71-x*.26);
 // The near grass has only a light atmospheric tint. It stays opaque
 // through most of its width; only the extreme terrain lip dissolves.
 const alpha=1-T.MathUtils.smoothstep(t,.56+.055*n,1);
 const colorMix=.095*T.MathUtils.smoothstep(t,.08,.54+.035*n)+.35*T.MathUtils.smoothstep(t,.54+.035*n,1);
 return {alpha,colorMix,t};
}
export function courtyardHazeAt(x:number,z:number){return courtyardHazeProfileAt(x,z).alpha}
const glsl=`
 varying vec2 vCourtyardXZ;
 uniform vec3 courtyardAir;
 uniform vec2 courtyardRimRadii[72];
 vec2 courtyardVisibility(vec2 p){
  vec2 q=(p-vec2(${COURTYARD_CX},${COURTYARD_CZ}))/vec2(${COURTYARD_XR},${COURTYARD_ZR});
  float a=dot(q,q)<.00000001?0.0:atan(q.y,q.x);
  float index=mod(a+6.28318530718,6.28318530718)/(${STEP});
  int i=int(floor(index))%72;
  float f=fract(index);
  vec2 lo=courtyardRimRadii[i],hi=courtyardRimRadii[(i+1)%72];
  vec2 bounds=lo*hi*sin(${STEP})/(hi*sin((1.0-f)*${STEP})+lo*sin(f*${STEP}));
  float t=(length(q)-bounds.x)/max(.00001,bounds.y-bounds.x);
  float n=.63*sin(p.x*.48+p.y*.19)+.37*cos(p.y*.71-p.x*.26);
  float alpha=1.0-smoothstep(.56+.055*n,1.0,t);
  float colorMix=.095*smoothstep(.08,.54+.035*n,t)+.35*smoothstep(.54+.035*n,1.0,t);
  return vec2(alpha,colorMix);
 }
`;
export function createCourtyardHaze(){
 const air={value:new T.Color(0x90807d)},rimUniform={value:radii};
 function apply(material:T.MeshStandardMaterial|T.MeshBasicMaterial,layer:Layer){
  material.transparent=true;material.depthWrite=false;material.forceSinglePass=true;
  material.customProgramCacheKey=()=>`courtyard-air-v6:${layer}`;
  // Stone and grout are explicitly exempt, including tiny protruding
  // fragments outside the grout polygon. No tint/opacity shader at all.
  if(layer==="stone"||layer==="grout")return;
  material.onBeforeCompile=shader=>{
   shader.uniforms.courtyardAir=air;shader.uniforms.courtyardRimRadii=rimUniform;
   shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec2 vCourtyardXZ;").replace("#include <project_vertex>",`
    vec4 courtWorld=vec4(transformed,1.0);
    #ifdef USE_INSTANCING
     courtWorld=instanceMatrix*courtWorld;
    #endif
    vCourtyardXZ=(modelMatrix*courtWorld).xz;
    #include <project_vertex>
   `);
   shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\n"+glsl).replace("#include <opaque_fragment>",`
    vec2 courtyardDepth=courtyardVisibility(vCourtyardXZ);
    float courtyardAlpha=courtyardDepth.x;
    diffuseColor.a*=courtyardAlpha;
    ${layer==="spill"?"":"outgoingLight=mix(outgoingLight,courtyardAir,courtyardDepth.y);"}
    #include <opaque_fragment>
   `);
  };
 }
 return {apply,setTheme(dark:boolean){air.value.setHex(dark?0x90807d:0xbfc8d0)}};
}
