import * as T from "three";
import {createStoneTextures,createGrassTexture} from "./courtyard-textures.ts";

type P={x:number;z:number};
const TAU=Math.PI*2;
const CX=-.55,CZ=.36,XR=10.55,ZR=7.68,SEG=72;
export const COURTYARD_FLOOR=0.068;
function radius(a:number){return 1+.017*Math.cos(3*a+.5)+.012*Math.sin(5*a+.35)+.018*Math.cos(2*a-.55)}
function rim(a:number,ratio:number):P{
 const r=ratio*radius(a);return{x:CX+Math.cos(a)*XR*r,z:CZ+Math.sin(a)*ZR*r};
}
const outline=(ratio:number)=>Array.from({length:SEG},(_,i)=>rim(i/SEG*TAU,ratio));
const inner=outline(.923),outer=outline(1);
export const courtyardPerimeter=()=>outer.map(p=>({...p}));
export function courtyardInside(x:number,z:number,ratio=1) {
 const dx=(x-CX)/XR,dz=(z-CZ)/ZR;return Math.hypot(dx,dz)<=radius(Math.atan2(dz,dx))*ratio;
}
function seeded(start:number){let n=start;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function clip(poly:P[],a:P,b:P):P[]{
 // Voronoi half plane: retain all points no farther from a than its neighbor b.
 const dx=b.x-a.x,dz=b.z-a.z,k=(b.x*b.x+b.z*b.z-a.x*a.x-a.z*a.z)/2;
 const out:P[]=[];if(poly.length===0)return out;
 let prev=poly[poly.length-1],dp=prev.x*dx+prev.z*dz-k;
 for(const p of poly){
  const d=p.x*dx+p.z*dz-k;
  if((dp<0)!==(d<0)){const t=dp/(dp-d);out.push({x:prev.x+(p.x-prev.x)*t,z:prev.z+(p.z-prev.z)*t})}
  if(d<=0)out.push(p);
  prev=p;dp=d;
 }
 return out;
}
type Buffers={positions:number[];colors:number[];uv:number[]};
function add(buf:Buffers,p:P,y:number,c:T.Color){buf.positions.push(p.x,y,p.z);buf.colors.push(c.r,c.g,c.b);buf.uv.push(p.x*.30,p.z*.30)}
function tri(buf:Buffers,a:P,b:P,c:P,y:number,color:T.Color) {
 // Ring coordinates run counterclockwise in XZ, reverse to face +Y.
 add(buf,a,y,color);add(buf,c,y,color);add(buf,b,y,color);
}
function geometry(buf:Buffers) {
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(buf.positions,3));
 g.setAttribute("color",new T.Float32BufferAttribute(buf.colors,3));g.setAttribute("uv",new T.Float32BufferAttribute(buf.uv,2));g.computeVertexNormals();g.computeBoundingSphere();return g;
}
const buffer=():Buffers=>({positions:[],colors:[],uv:[]});

export function createCourtyardGround(groundY:number) {
 const root=new T.Group();root.name="Courtyard · continuous organic oval";
 const random=seeded(928315),resources:T.BufferGeometry[]=[],materials:T.Material[]=[];
 function mesh(name:string,buf:Buffers,mat:T.Material){
  const g=geometry(buf);resources.push(g);materials.push(mat);
  const m=new T.Mesh(g,mat);m.name=name;m.castShadow=false;m.receiveShadow=true;m.raycast=()=>{};root.add(m);return m;
 }
 // Layered natural pigment, separately packed microroughness and a
 // different organic soil/grass map. All textures are shared and local.
 const stoneMaps=createStoneTextures(),grassMap=createGrassTexture();

 // Keep the same physical oval, but let its outer grass edge dissolve into
 // the mauve stage instead of looking like a hard-edged green plastic mat.
 const turf=buffer(),grout=buffer(),turfColors:number[]=[];
 const grassA=new T.Color(0x758049),grassB=new T.Color(0x92955a),soilEdge=new T.Color(0x94866b);
 const grassColors=outer.map((_,i)=>grassA.clone().lerp(grassB,.45+.28*Math.sin(i/SEG*TAU*3+.2)+.12*Math.cos(i/SEG*TAU*7)));
 const center={x:CX,z:CZ};
 const rings=[{r:.88,a:1},{r:.923,a:1},{r:.970,a:.96},{r:1,a:0}].map(({r,a})=>({p:outline(r),a}));
 function turfVertex(p:P,i:number,alpha:number){
  const c=grassColors[i].clone().lerp(soilEdge,(1-alpha)*.48);
  add(turf,p,groundY+.023,c);turfColors.push(c.r,c.g,c.b,alpha);
 }
 for(let i=0;i<SEG;i++){
  const j=(i+1)%SEG;
  turfVertex(center,i,1);turfVertex(rings[0].p[j],j,1);turfVertex(rings[0].p[i],i,1);
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k];
   turfVertex(a.p[i],i,a.a);turfVertex(b.p[j],j,b.a);turfVertex(b.p[i],i,b.a);
   turfVertex(a.p[i],i,a.a);turfVertex(a.p[j],j,a.a);turfVertex(b.p[j],j,b.a);
  }
 }
 const turfMat=new T.MeshStandardMaterial({name:"Courtyard · soft soil-to-grass fringe",vertexColors:true,map:grassMap,roughness:.98,transparent:true,depthWrite:false});
 const turfMesh=mesh("Courtyard · unbroken grassy foundation",turf,turfMat);
 turfMesh.geometry.setAttribute("color",new T.Float32BufferAttribute(turfColors,4));turfMesh.renderOrder=-1;
 const seamColor=new T.Color(0x927d6f);
 for(let i=0;i<SEG;i++)tri(grout,center,inner[i],inner[(i+1)%SEG],groundY+.043,seamColor);
 mesh("Courtyard · connected grout bed",grout,new T.MeshStandardMaterial({name:"Courtyard · warm mortar",vertexColors:true,map:stoneMaps.albedo,roughness:1}));

 // Jittered staggered lattice; clip each site against nearby perpendicular
 // bisectors and the oval. Tiles share their neighbours' edges, so seams
 // read as true irregular flagstone, not octagonal boxes placed on a grid.
 const spacing=.78,sites:P[]=[];
 for(let j=-12;j<=12;j++)for(let i=-16;i<=16;i++){
  sites.push({x:CX+(i+(j%2)*.43)*spacing+(random()-.5)*.48,z:CZ+j*spacing*.89+(random()-.5)*.44});
 }
 const stones=buffer(),palette=[0xb2a08e,0xb6a393,0xad9a8b,0xbda99a,0xa99588,0xb9a393,0xbfaa9b].map(c=>new T.Color(c));
 let cells=0;
 const yy=groundY+COURTYARD_FLOOR;
 for(const a of sites){
  if(!courtyardInside(a.x,a.z,1.08))continue;
  let poly=inner;
  for(const b of sites){
   if(a===b||(b.x-a.x)**2+(b.z-a.z)**2>spacing**2*15)continue;
   poly=clip(poly,a,b);if(poly.length<3)break;
  }
  if(poly.length<3)continue;
  const p=poly.reduce((s,v)=>({x:s.x+v.x/poly.length,z:s.z+v.z/poly.length}),{x:0,z:0});
  // Trim a consistent small seam and make a subtle bevel darker than
  // the upper face. Polygon centroid is inside the convex clipped cell.
  const rad=poly.reduce((s,v)=>s+Math.hypot(v.x-p.x,v.z-p.z)/poly.length,0);
  if(rad<.035)continue;
  const factor=Math.max(.56,1-.014/rad);
  const shrink=(v:P,k:number)=>({x:p.x+(v.x-p.x)*k,z:p.z+(v.z-p.z)*k});
  const edge=poly.map(v=>shrink(v,factor)),face=poly.map(v=>shrink(v,Math.max(.55,factor-.023)));
  const c=palette[Math.floor(random()*palette.length)].clone().multiplyScalar(.97+random()*.06);
  const e=c.clone().multiplyScalar(.89);
  for(let i=0;i<poly.length;i++){
   const j=(i+1)%poly.length;
   tri(stones,p,face[i],face[j],yy,c);
   add(stones,face[i],yy,c);add(stones,edge[j],yy-.005,e);add(stones,edge[i],yy-.005,e);
   add(stones,face[i],yy,c);add(stones,face[j],yy,c);add(stones,edge[j],yy-.005,e);
  }
  cells++;
 }
 const pavers=mesh("Courtyard · contiguous irregular flagstones",stones,new T.MeshStandardMaterial({name:"Courtyard · warm natural flagstone",vertexColors:true,map:stoneMaps.albedo,bumpMap:stoneMaps.micro,bumpScale:.012,roughnessMap:stoneMaps.micro,roughness:1}));
 pavers.userData.cells=cells;

 // A single tiny blade batch along the outside ring. Layer the foreground
 // with muted grasses rather than filling the courtyard with new props.
 const blades=buffer(),leafColors=[0x687a40,0x7b8b49,0x939858,0xa49b63,0x6c7b45].map(c=>new T.Color(c));
 for(let i=0;i<1600;i++){
  const a=random()*TAU,rat=.926+random()*.066,p=rim(a,rat);
  const softness=1-T.MathUtils.smoothstep(rat,.967,1.0),angle=random()*TAU;
  const l=(.07+random()*.09)*(.54+.46*softness),w=.006+random()*.012;
  const dx=Math.cos(angle),dz=Math.sin(angle),c=leafColors[Math.floor(random()*leafColors.length)];
  const start=groundY+.024,tip={x:p.x+dx*l*.66,z:p.z+dz*l*.66};
  const left={x:p.x+dz*w,z:p.z-dx*w},right={x:p.x-dz*w,z:p.z+dx*w};
  const ml={x:p.x+dx*l*.22+dz*w*.5,z:p.z+dz*l*.22-dx*w*.5},mr={x:p.x+dx*l*.22-dz*w*.5,z:p.z+dz*l*.22+dx*w*.5};
  const base=c.clone().multiplyScalar(.79),edge=c.clone().multiplyScalar(.91+.16*softness);
  add(blades,left,start,base);add(blades,right,start,base);add(blades,mr,start+l*.59,c);
  add(blades,left,start,base);add(blades,mr,start+l*.59,c);add(blades,ml,start+l*.59,c);
  add(blades,ml,start+l*.59,c);add(blades,mr,start+l*.59,c);add(blades,tip,start+l,edge);
 }
 const bladesMat=new T.MeshStandardMaterial({name:"Courtyard · low grass fringe",vertexColors:true,roughness:1,side:T.DoubleSide});
 mesh("Courtyard · natural grass fringe",blades,bladesMat);
 let disposed=false;
 return {root,pavers,cells,stoneMaps,dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.clear();resources.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());stoneMaps.albedo.dispose();stoneMaps.micro.dispose();grassMap.dispose()}};
}
