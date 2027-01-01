import * as T from "three";
import type {RoomAsset} from "./room-asset";

/** Original decorative hologram, not a drone control system. A seeded
 * static point field in two draws; only object transforms change per tick. */
export function createSaturnHologram(room:RoomAsset,scene:T.Scene,pointSize=2.85){
 const anchor=room.root.getObjectByName("projected_weather_motif");
 if(!anchor||anchor.children.length!==0)return;
 const origin=anchor.getWorldPosition(new T.Vector3());origin.y+=.10;
 const group=new T.Group();group.name="idle_saturn_hologram";group.position.copy(origin);
 // Two fixed inclined orbital planes. They cross from the normal overview
 // while preserving the dominant original ring on plane A.
 const planeA={value:new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(Math.PI*.13,0,-.22)))};
 const planeB={value:new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(-.18,0,.85)))};
 const orbitAngle={value:0};
 const color=new T.Color();
 const material=new T.PointsMaterial({size:pointSize,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.90,depthWrite:false,toneMapped:false});
 // Soft circular light dots without sprite images/textures or postprocessing.
 const softenDots:typeof material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace("#include <alphatest_fragment>",
   "diffuseColor.a *= 1.0 - smoothstep(0.25, 0.50, length(gl_PointCoord - vec2(0.5)));\n#include <alphatest_fragment>");
 };
 material.onBeforeCompile=softenDots;
 const ringMaterial=material.clone();
 ringMaterial.onBeforeCompile=(shader,renderer)=>{
  softenDots(shader,renderer);
  shader.uniforms.uOrbitAngle=orbitAngle;shader.uniforms.uOrbitPlaneA=planeA;shader.uniforms.uOrbitPlaneB=planeB;
  shader.vertexShader="uniform float uOrbitAngle; uniform mat3 uOrbitPlaneA; uniform mat3 uOrbitPlaneB; attribute float orbitLayer;\n"+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>",
   "#include <begin_vertex>\nfloat a=uOrbitAngle; float c=cos(a), s=sin(a); vec3 p=vec3(c*position.x+s*position.z,position.y,-s*position.x+c*position.z); transformed=(orbitLayer<0.5?uOrbitPlaneA:uOrbitPlaneB)*p;");
 };
 const points=(pos:number[],colors:number[],mat:T.PointsMaterial=material)=>{
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.computeBoundingSphere();
  const mesh=new T.Points(geo,mat);mesh.castShadow=false;mesh.receiveShadow=false;return mesh;
 };
 const appendColor=(arr:number[],hex:number)=>{color.setHex(hex);arr.push(color.r,color.g,color.b)};
 // Fibonacci sphere: deterministic even distribution, surface is only light.
 // Cyan dominant; sparse warm/pink/violet highlights for studio palette.
 const spherePos:number[]=[],sphereColors:number[]=[];const count=880,r=.77,golden=Math.PI*(3-Math.sqrt(5));
 for(let i=0;i<count;i++){
  const y=1-2*(i+.5)/count,rho=Math.sqrt(1-y*y),phi=golden*i;
  const x=Math.cos(phi)*rho,z=Math.sin(phi)*rho;
  spherePos.push(r*x,r*y,r*z);
  const hue=(i*97)%100;
  appendColor(sphereColors,hue<60?0x64f2ee:hue<83?0x33cfdf:hue<93?0xa0f7ef:hue<97?0xff759b:0xc4bdff);
 }
 // Dominant pink/cyan orbit and narrower, dimmer crossing orbit share
 // one static vertex buffer/draw. Their separate fixed tilt bases and common
 // 30s rotation phase are calculated on the GPU, not by updating vertices.
 const ringPos:number[]=[],ringColors:number[]=[],layers:number[]=[];
 for(const [layer,countR,minR,spread] of [[0,260,1.20,.21],[1,170,1.25,.095]] as const){
  for(let i=0;i<countR;i++){
   const theta=2*Math.PI*i/countR,band=((i*73)%101)/100,rr=minR+spread*band;
   ringPos.push(rr*Math.cos(theta),.008*Math.sin(i*1.7),rr*Math.sin(theta));layers.push(layer);
   const hue=(i*41)%100;
   appendColor(ringColors,layer===0?(hue<51?0xff7ca0:hue<82?0x6af2ed:hue<95?0xc9b5ff:0xffd9de):(hue<60?0x72c9d0:hue<86?0xb39ad0:0xd290aa));
  }
 }
 const sphere=points(spherePos,sphereColors),ring=points(ringPos,ringColors,ringMaterial);
 ring.geometry.setAttribute("orbitLayer",new T.Float32BufferAttribute(layers,1));group.add(sphere,ring);scene.add(group);
 let angle=0,visible=false;const sample=origin.clone();
 const updateVisibility=(probe:(p:T.Vector3,epsilon?:number)=>boolean)=>{
  visible=probe(origin,.12)||probe(sample.copy(origin).add(new T.Vector3(.90,0,0)),.12)||probe(sample.copy(origin).add(new T.Vector3(-.90,0,0)),.12);
 };
 const tick=(dt:number)=>{
  // Visibility gates only idle scheduling, not the persistent phase.
  angle=(angle+Math.max(0,dt)%30000*Math.PI*2/30000)%(Math.PI*2);
  sphere.rotation.y=angle;orbitAngle.value=angle; 
 };
 const dispose=()=>{scene.remove(group);sphere.geometry.dispose();ring.geometry.dispose();material.dispose();ringMaterial.dispose()};
 return{updateVisibility,anyVisible:()=>visible,tick,dispose,setTheme(dark:boolean){material.opacity=dark?.62:.90;ringMaterial.opacity=dark?.69:.90}};
}
