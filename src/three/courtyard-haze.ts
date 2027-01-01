import * as T from "three";
export const COURTYARD_CX=-.55,COURTYARD_CZ=.36,COURTYARD_XR=13.8525,COURTYARD_ZR=11.44;
export function courtyardLandRadius(a:number){
 return 1+.049*Math.sin(a+.59)+.048*Math.cos(2*a+.68)+.056*Math.sin(3*a-.83)+.026*Math.cos(5*a+.34)+.010*Math.sin(11*a+1);
}
export function courtyardHazeAt(x:number,z:number){
 const dx=(x-COURTYARD_CX)/COURTYARD_XR,dz=(z-COURTYARD_CZ)/COURTYARD_ZR;
 const r=Math.hypot(dx,dz)/courtyardLandRadius(Math.atan2(dz,dx));
 const n=.63*Math.sin(x*.48+z*.19)+.37*Math.cos(z*.71-x*.26);
 return 1-T.MathUtils.smoothstep(r,.845+.009*n,.992+.008*n);
}
type Layer="stone"|"grout"|"grass"|"blade"|"soil"|"spill";
const glsl=`
 varying vec2 vCourtyardXZ;
 uniform vec3 courtyardAir;
 float courtyardVisibility(vec2 p){
  vec2 q=(p-vec2(${COURTYARD_CX},${COURTYARD_CZ}))/vec2(${COURTYARD_XR},${COURTYARD_ZR});
  float a=dot(q,q)<.00000001?0.0:atan(q.y,q.x);
  float rad=1.0+.049*sin(a+.59)+.048*cos(2.0*a+.68)+.056*sin(3.0*a-.83)+.026*cos(5.0*a+.34)+.010*sin(11.0*a+1.0);
  float r=length(q)/rad;
  float n=.63*sin(p.x*.48+p.y*.19)+.37*cos(p.y*.71-p.x*.26);
  return 1.0-smoothstep(.845+.009*n,.992+.008*n,r);
 }
`;
// World-space fade begins after objects, then blends toward the existing
// background. Explicit transparent layer order avoids depth-write seams.
export function createCourtyardHaze(){
 const air={value:new T.Color(0x90807d)};
 function apply(material:T.MeshStandardMaterial|T.MeshBasicMaterial,layer:Layer){
  material.transparent=true;material.depthWrite=false;material.forceSinglePass=true;
  material.customProgramCacheKey=()=>`courtyard-air-v2:${layer}`;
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
    float courtyardAlpha=courtyardVisibility(vCourtyardXZ);
    ${layer==="grout"?"diffuseColor.a*=courtyardAlpha*courtyardAlpha;":"diffuseColor.a*=courtyardAlpha;"}
    ${layer==="spill"?"":"outgoingLight=mix(outgoingLight,courtyardAir,(1.0-courtyardAlpha)*.48);"}
    #include <opaque_fragment>
   `);
  };
 }
 return {apply,setTheme(dark:boolean){air.value.setHex(dark?0x90807d:0xbfc8d0)}};
}
