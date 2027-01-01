import * as T from "three";
export const COURTYARD_CX=-.55,COURTYARD_CZ=.36,COURTYARD_XR=13.8525,COURTYARD_ZR=11.44;
export function courtyardLandRadius(a:number){
 return 1+.049*Math.sin(a+.59)+.048*Math.cos(2*a+.68)+.056*Math.sin(3*a-.83)+.026*Math.cos(5*a+.34)+.010*Math.sin(11*a+1);
}
// Three overlapping, smooth depth stages replace the short perimeter
// ramp. Near turf only loses a little contrast, the middle distance
// stays nearly solid, and only the distant outer edge dissolves fully.
// Keep the land outline unchanged; compress the visual haze band toward
// its outer edge by 25% so more of the grass reads clearly.
export const COURTYARD_HAZE_SPAN=.75;
type Band=readonly [start:number,end:number,startNoise:number,endNoise:number,amount:number];
const opacityBands:readonly Band[]=[
 [.60,.84,.012,.006,.018],
 [.846,.959,.007,.005,.20],
 [.885,.992,.006,.008,.782],
];
const colorBands:readonly Band[]=[
 [.58,.81,.015,.007,.065],
 [.76,.93,.010,.006,.135],
 [.89,.992,.006,.008,.28],
];
const sumBands=(r:number,n:number,bands:readonly Band[])=>bands.reduce((sum,[a,b,an,bn,amount])=>
 sum+amount*T.MathUtils.smoothstep(r,a+an*n,b+bn*n),0);
export function courtyardHazeProfileAt(x:number,z:number){
 const dx=(x-COURTYARD_CX)/COURTYARD_XR,dz=(z-COURTYARD_CZ)/COURTYARD_ZR;
 const radial=Math.hypot(dx,dz)/courtyardLandRadius(Math.atan2(dz,dx));
 const r=1+(radial-1)/COURTYARD_HAZE_SPAN;
 const n=.63*Math.sin(x*.48+z*.19)+.37*Math.cos(z*.71-x*.26);
 return {alpha:T.MathUtils.clamp(1-sumBands(r,n,opacityBands),0,1),colorMix:sumBands(r,n,colorBands)};
}
export function courtyardHazeAt(x:number,z:number){return courtyardHazeProfileAt(x,z).alpha}
type Layer="stone"|"grout"|"grass"|"blade"|"soil"|"spill";
// Generate the GLSL band coefficients from the same data tested by CPU.
const glslBands=(bands:readonly Band[])=>bands.map(([a,b,an,bn,amount])=>
 `${amount}*smoothstep(${a}+${an}*n,${b}+${bn}*n,r)`).join(" + ");
const glsl=`
 varying vec2 vCourtyardXZ;
 uniform vec3 courtyardAir;
 vec2 courtyardVisibility(vec2 p){
  vec2 q=(p-vec2(${COURTYARD_CX},${COURTYARD_CZ}))/vec2(${COURTYARD_XR},${COURTYARD_ZR});
  float a=dot(q,q)<.00000001?0.0:atan(q.y,q.x);
  float rad=1.0+.049*sin(a+.59)+.048*cos(2.0*a+.68)+.056*sin(3.0*a-.83)+.026*cos(5.0*a+.34)+.010*sin(11.0*a+1.0);
  float radial=length(q)/rad;
  float r=1.0+(radial-1.0)/${COURTYARD_HAZE_SPAN};
  float n=.63*sin(p.x*.48+p.y*.19)+.37*cos(p.y*.71-p.x*.26);
  float alpha=clamp(1.0-(${glslBands(opacityBands)}),0.0,1.0);
  float colorMix=${glslBands(colorBands)};
  return vec2(alpha,colorMix);
 }
`;
// World-space mist gradually deepens through the outer landscape, then blends toward the existing
// background. Explicit transparent layer order avoids depth-write seams.
export function createCourtyardHaze(){
 const air={value:new T.Color(0x90807d)};
 function apply(material:T.MeshStandardMaterial|T.MeshBasicMaterial,layer:Layer){
  material.transparent=true;material.depthWrite=false;material.forceSinglePass=true;
  material.customProgramCacheKey=()=>`courtyard-air-v4:${layer}`;
  material.onBeforeCompile=shader=>{
   shader.uniforms.courtyardAir=air;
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
    ${layer==="grout"?"diffuseColor.a*=courtyardAlpha*courtyardAlpha;":"diffuseColor.a*=courtyardAlpha;"}
    ${layer==="spill"?"":"outgoingLight=mix(outgoingLight,courtyardAir,courtyardDepth.y);"}
    #include <opaque_fragment>
   `);
  };
 }
 return {apply,setTheme(dark:boolean){air.value.setHex(dark?0x90807d:0xbfc8d0)}};
}
