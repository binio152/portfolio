import * as T from "three";
import type {RoomAsset} from "./room-asset";

/** Original decorative hologram, not a drone control system. A seeded
 * static point field in two draws; only object transforms change per tick. */
export function createSaturnHologram(room:RoomAsset,scene:T.Scene){
 const anchor=room.root.getObjectByName("projected_weather_motif");
 if(!anchor||anchor.children.length!==0)return;
 const origin=anchor.getWorldPosition(new T.Vector3());origin.y+=.10;
 const group=new T.Group();group.name="idle_saturn_hologram";group.position.copy(origin);
 const ringTilt=new T.Group();ringTilt.rotation.set(Math.PI*.13,0,-.22);
 const color=new T.Color();
 const material=new T.PointsMaterial({size:2.85,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.90,depthWrite:false,toneMapped:false});
 // Soft circular light dots without sprite images/textures or postprocessing.
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace("#include <alphatest_fragment>",
   "diffuseColor.a *= 1.0 - smoothstep(0.25, 0.50, length(gl_PointCoord - vec2(0.5)));\n#include <alphatest_fragment>");
 };
 const points=(pos:number[],colors:number[])=>{
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.computeBoundingSphere();
  const mesh=new T.Points(geo,material);mesh.castShadow=false;mesh.receiveShadow=false;return mesh;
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
 // One coherent inclined ring, fine variable radii and stable seeded spread.
 // Rotation is around the local ring axis; tilt never changes or goes edge-on
 // on its own. Actual world width remains ~2.86m, inside old cloud envelope.
 const ringPos:number[]=[],ringColors:number[]=[];const countR=270;
 for(let i=0;i<countR;i++){
  const theta=2*Math.PI*i/countR,band=((i*73)%101)/100,rr=1.19+.24*band;
  ringPos.push(rr*Math.cos(theta),.008*Math.sin(i*1.7),rr*Math.sin(theta));
  const hue=(i*41)%100;
  appendColor(ringColors,hue<51?0xff7ca0:hue<82?0x6af2ed:hue<95?0xc9b5ff:0xffd9de);
 }
 const sphere=points(spherePos,sphereColors),ring=points(ringPos,ringColors);ringTilt.add(ring);group.add(sphere,ringTilt);scene.add(group);
 let angle=0,visible=false;const sample=origin.clone();
 const updateVisibility=(probe:(p:T.Vector3,epsilon?:number)=>boolean)=>{
  visible=probe(origin,.12)||probe(sample.copy(origin).add(new T.Vector3(.90,0,0)),.12)||probe(sample.copy(origin).add(new T.Vector3(-.90,0,0)),.12);
 };
 const tick=(dt:number)=>{
  if(!visible)return;
  angle=(angle+Math.max(0,Math.min(dt,250))*Math.PI*2/30000)%(Math.PI*2);
  sphere.rotation.y=angle;ring.rotation.y=angle; 
 };
 const dispose=()=>{scene.remove(group);sphere.geometry.dispose();ring.geometry.dispose();material.dispose()};
 return{updateVisibility,anyVisible:()=>visible,tick,dispose};
}
