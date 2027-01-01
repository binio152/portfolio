import * as T from "three";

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
function add(buf:Buffers,p:P,y:number,c:T.Color){buf.positions.push(p.x,y,p.z);buf.colors.push(c.r,c.g,c.b);buf.uv.push(p.x*.94,p.z*.94)}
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
 // A fine matte stone grain, relative to the world surface rather than a
 // photograph stretched across the scene. No network asset or render pass.
 const n=128,bytes=new Uint8Array(n*n*4),noise=seeded(779912);
 for(let i=0;i<n*n;i++){
  const k=i*4,v=Math.round(226+noise()*24);
  bytes[k]=bytes[k+1]=bytes[k+2]=v;bytes[k+3]=255;
 }
 const grain=new T.DataTexture(bytes,n,n,T.RGBAFormat);grain.colorSpace=T.SRGBColorSpace;
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;
 grain.generateMipmaps=true;grain.needsUpdate=true;

 // One connected green-brown ground footprint, with a broad grassy rim.
 // It sits above the original stage plane but under the room's authored step.
 const turf=buffer(),grout=buffer();
 const grassA=new T.Color(0x77834b),grassB=new T.Color(0x92975c);
 const grassColors=outer.map((_,i)=>grassA.clone().lerp(grassB,.45+.28*Math.sin(i/SEG*TAU*3+.2)+.12*Math.cos(i/SEG*TAU*7)));
 const center={x:CX,z:CZ};
 for(let i=0;i<SEG;i++){
  const j=(i+1)%SEG;
  add(turf,center,groundY+.023,grassA);add(turf,outer[j],groundY+.023,grassColors[j]);add(turf,outer[i],groundY+.023,grassColors[i]);
 }
 const turfMat=new T.MeshStandardMaterial({name:"Courtyard · muted grassy soil",vertexColors:true,map:grain,roughness:.98});
 mesh("Courtyard · unbroken grassy foundation",turf,turfMat);
 const seamColor=new T.Color(0x756055);
 for(let i=0;i<SEG;i++)tri(grout,center,inner[i],inner[(i+1)%SEG],groundY+.043,seamColor);
 mesh("Courtyard · connected grout bed",grout,new T.MeshStandardMaterial({name:"Courtyard · warm mortar",vertexColors:true,map:grain,roughness:1}));

 // Jittered staggered lattice; clip each site against nearby perpendicular
 // bisectors and the oval. Tiles share their neighbours' edges, so seams
 // read as true irregular flagstone, not octagonal boxes placed on a grid.
 const spacing=.78,sites:P[]=[];
 for(let j=-12;j<=12;j++)for(let i=-16;i<=16;i++){
  sites.push({x:CX+(i+(j%2)*.43)*spacing+(random()-.5)*.48,z:CZ+j*spacing*.89+(random()-.5)*.44});
 }
 const stones=buffer(),palette=[0xb2a08e,0xb6a393,0xaa9688,0xc0aa9c,0xa58f83,0xbba493,0xc4ae9b].map(c=>new T.Color(c));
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
  const factor=Math.max(.56,1-.016/rad);
  const shrink=(v:P,k:number)=>({x:p.x+(v.x-p.x)*k,z:p.z+(v.z-p.z)*k});
  const edge=poly.map(v=>shrink(v,factor)),face=poly.map(v=>shrink(v,Math.max(.55,factor-.032)));
  const c=palette[Math.floor(random()*palette.length)].clone().multiplyScalar(.94+random()*.10);
  const e=c.clone().multiplyScalar(.78);
  for(let i=0;i<poly.length;i++){
   const j=(i+1)%poly.length;
   tri(stones,p,face[i],face[j],yy,c);
   add(stones,face[i],yy,c);add(stones,edge[j],yy-.009,e);add(stones,edge[i],yy-.009,e);
   add(stones,face[i],yy,c);add(stones,face[j],yy,c);add(stones,edge[j],yy-.009,e);
  }
  cells++;
 }
 const pavers=mesh("Courtyard · contiguous irregular flagstones",stones,new T.MeshStandardMaterial({name:"Courtyard · warm natural flagstone",vertexColors:true,map:grain,roughness:.91}));
 pavers.userData.cells=cells;

 // A single tiny blade batch along the outside ring. Layer the foreground
 // with muted grasses rather than filling the courtyard with new props.
 const blades=buffer(),leafColors=[0x707c40,0x89934c,0xa29d58,0xb1a663,0x67793c].map(c=>new T.Color(c));
 for(let i=0;i<1800;i++){
  const a=random()*TAU,rat=.928+random()*.062,p=rim(a,rat);
  const angle=random()*TAU,l=.065+random()*.105,w=.012+random()*.017;
  const dx=Math.cos(angle),dz=Math.sin(angle),c=leafColors[Math.floor(random()*leafColors.length)];
  const start=groundY+.024,tip={x:p.x+dx*l*.52,z:p.z+dz*l*.52};
  const left={x:p.x+dz*w,z:p.z-dx*w},right={x:p.x-dz*w,z:p.z+dx*w},mid={x:p.x+dx*l*.18,z:p.z+dz*l*.18};
  add(blades,left,start,c);add(blades,right,start,c);add(blades,mid,start+l*.64,c.clone().multiplyScalar(1.12));
  add(blades,left,start,c);add(blades,mid,start+l*.64,c);add(blades,tip,start+l,c);
 }
 const bladesMat=new T.MeshStandardMaterial({name:"Courtyard · low grass fringe",vertexColors:true,roughness:1,side:T.DoubleSide});
 mesh("Courtyard · natural grass fringe",blades,bladesMat);
 let disposed=false;
 return {root,pavers,cells,dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.clear();resources.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());grain.dispose()}};
}
