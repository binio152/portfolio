import * as T from "three";
import {createStoneTextures,createGrassTexture} from "./courtyard-textures.ts";

type P={x:number;z:number};
type Site=P&{r:number;weight:number};
const TAU=Math.PI*2;
const CX=-.55,CZ=.36,XR=12.0,ZR=8.5,SEG=72;
// Land expands independently of the paving scale: V57's 10.55 × 7.68
// radii become 21.1 × 12.288, without scaling the house or any stone.
const LAND_XR=21.10,LAND_ZR=12.288;
export const COURTYARD_FLOOR=0.068;
// Paver footprint keeps human-scale slabs and no perfectly regular band. Low
// frequency variation sets the contour, small scallops suggest uneven soil.
function radius(a:number){return 1+.017*Math.cos(3*a+.5)+.012*Math.sin(5*a+.35)+.018*Math.cos(2*a-.55)+.013*Math.sin(9*a+1.3)+.007*Math.cos(15*a-.5)}
function innerRatio(a:number){return .923+.022*Math.sin(2*a+.78)+.014*Math.cos(5*a+.2)+.009*Math.sin(11*a+1.3)}
function boundary(a:number,ratio:number){
 const inner=innerRatio(a);
 const k=ratio<=.923?ratio/.923*inner:ratio<=1?T.MathUtils.lerp(inner,1,(ratio-.923)/.077):ratio;
 return radius(a)*k;
}
function rim(a:number,ratio:number):P{
 const r=boundary(a,ratio);return{x:CX+Math.cos(a)*XR*r,z:CZ+Math.sin(a)*ZR*r};
}
const outline=(ratio:number)=>Array.from({length:SEG},(_,i)=>rim(i/SEG*TAU,ratio));
const inner=outline(.923);
// The land contour deliberately does not follow the paving ellipse. Its
// larger lobes and off-axis bends leave unequal grass widths on every side.
function landRim(a:number):P{
 const r=1+.049*Math.sin(a+.59)+.048*Math.cos(2*a+.68)+.056*Math.sin(3*a-.83)+.026*Math.cos(5*a+.34)+.010*Math.sin(11*a+1);
 return{x:CX+Math.cos(a)*LAND_XR*r,z:CZ+Math.sin(a)*LAND_ZR*r};
}
const land=Array.from({length:SEG},(_,i)=>landRim(i/SEG*TAU));
export const courtyardPerimeter=()=>land.map(p=>({...p}));
function between(a:number,t:number):P{
 const p=rim(a,.923),q=landRim(a);
 return {x:T.MathUtils.lerp(p.x,q.x,t),z:T.MathUtils.lerp(p.z,q.z,t)};
}
function grassField(p:P){
 return T.MathUtils.clamp(.49+.21*Math.sin(p.x*.43+p.z*.26)+.16*Math.cos(p.z*.71-p.x*.19)+.12*Math.sin(p.x*.92-p.z*.67),0,1);
}
export function courtyardInside(x:number,z:number,ratio=1) {
 const dx=(x-CX)/XR,dz=(z-CZ)/ZR;return Math.hypot(dx,dz)<=boundary(Math.atan2(dz,dx),ratio);
}
function seeded(start:number){let n=start;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function clip(poly:P[],a:Site,b:Site):P[]{
 // Weighted Voronoi half-plane: larger seeds have larger interior areas.
 const dx=b.x-a.x,dz=b.z-a.z,k=(b.x*b.x+b.z*b.z-a.x*a.x-a.z*a.z+a.weight-b.weight)/2;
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
/** Irregular non-lattice packing. Large slabs are placed first, then
 * medium slabs and a smaller number of chocks fill suitable gaps. */
function stoneSites(random:()=>number):Site[]{
 const sites:Site[]=[];
 for(const tier of [{count:88,min:.55,max:.86},{count:142,min:.34,max:.53},{count:90,min:.18,max:.31}]){
  let added=0;
  for(let tries=0;tries<9000&&added<tier.count;tries++){
   const a:Site={x:CX+(random()*2-1)*XR*1.15,z:CZ+(random()*2-1)*ZR*1.15,r:tier.min+random()*(tier.max-tier.min),weight:0};
   if(!courtyardInside(a.x,a.z,1.13))continue;
   if(sites.some(b=>(a.x-b.x)**2+(a.z-b.z)**2<(a.r+b.r)**2))continue;
   a.weight=.58*a.r*a.r;sites.push(a);added++;
  }
 }
 return sites;
}
/** Continuous spatial displacement shared by both sides of every seam.
 * A straight power-diagram edge is sampled and bent by the same field
 * on neighboring cells. This avoids repeating angular honeycomb cells. */
function warp(p:P):P{
 const dx=(p.x-CX)/XR,dz=(p.z-CZ)/ZR,a=Math.atan2(dz,dx),r=Math.hypot(dx,dz);
 const f=1-T.MathUtils.smoothstep(r,boundary(a,.923)-.10,boundary(a,.923)-.006);
 return{x:p.x+f*(.083*Math.sin(p.z*2.7+p.x*.73)+.036*Math.sin(p.x*4.1-p.z*1.5)),z:p.z+f*(.085*Math.sin(p.x*2.2-p.z*.69)+.031*Math.cos(p.z*4.0+p.x*1.3))};
}
function curved(poly:P[]){
 const points:P[]=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];points.push(warp(a));
  // Shared midpoint yields curved organic edges without heavy tessellation.
  if(Math.hypot(b.x-a.x,b.z-a.z)>.25)points.push(warp({x:(a.x+b.x)/2,z:(a.z+b.z)/2}));
 }
 return points;
}
function polygonArea(poly:P[]){
 return Math.abs(poly.reduce((sum,p,i)=>{const q=poly[(i+1)%poly.length];return sum+p.x*q.z-q.x*p.z},0))*.5;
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

 // Preserve the courtyard framing, but soften its asymmetrical grass/soil
 // boundary into the mauve stage with varying density and color.
 const turf=buffer(),grout=buffer(),turfColors:number[]=[];
 const grassA=new T.Color(0x718047),grassB=new T.Color(0x999451),soilEdge=new T.Color(0x9a866d);
 const center={x:CX,z:CZ};
 // Subdivide the wide fringe at four interior bands: the pigment is a
 // spatial field, not a radial gradient or a symmetric ring.
 const rings=[0,.19,.41,.68,.86,.96,1].map(t=>({t,p:Array.from({length:SEG},(_,i)=>between(i/SEG*TAU,t))}));
 function turfVertex(p:P,i:number,t:number){
  const a=i/SEG*TAU,f=grassField(p);
  const fadeStart=.90+.042*Math.sin(a*3+.25)+.027*Math.cos(a*5-.8);
  const alpha=1-T.MathUtils.smoothstep(t,fadeStart,1);
  const exposedSoil=T.MathUtils.clamp((f-.56)*.92+.19*Math.sin(a*4+.91)*Math.sin(t*3.1)+.24*(1-alpha),0,.73);
  const c=grassA.clone().lerp(grassB,f).lerp(soilEdge,exposedSoil);
  add(turf,p,groundY+.023,c);turfColors.push(c.r,c.g,c.b,alpha);
 }
 for(let i=0;i<SEG;i++){
  const j=(i+1)%SEG;
  turfVertex(center,i,0);turfVertex(rings[0].p[j],j,0);turfVertex(rings[0].p[i],i,0);
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k];
   turfVertex(a.p[i],i,a.t);turfVertex(b.p[j],j,b.t);turfVertex(b.p[i],i,b.t);
   turfVertex(a.p[i],i,a.t);turfVertex(a.p[j],j,a.t);turfVertex(b.p[j],j,b.t);
  }
 }
 const turfMat=new T.MeshStandardMaterial({name:"Courtyard · soft soil-to-grass fringe",vertexColors:true,map:grassMap,roughness:.98,transparent:true,depthWrite:false});
 const turfMesh=mesh("Courtyard · unbroken grassy foundation",turf,turfMat);
 turfMesh.geometry.setAttribute("color",new T.Float32BufferAttribute(turfColors,4));turfMesh.renderOrder=-1;
 const seamColor=new T.Color(0x927d6f);
 for(let i=0;i<SEG;i++)tri(grout,center,inner[i],inner[(i+1)%SEG],groundY+.043,seamColor);
 mesh("Courtyard · connected grout bed",grout,new T.MeshStandardMaterial({name:"Courtyard · warm mortar",vertexColors:true,map:stoneMaps.albedo,roughness:1}));

 // Non-lattice hand-laid paving: a deliberately unequal mix of large
 // rose/beige slabs, mid-sized taupe and soft-grey slabs and small chocks.
 const sites=stoneSites(random);
 const stones=buffer(),palette=[0xbba28e,0xaea095,0xb58e82,0xa3978d,0xb7aa9e,0xa88d80,0xb4a292].map(c=>new T.Color(c));
 const areas:number[]=[],colorSamples:number[]=[];
 let cells=0;
 const yy=groundY+COURTYARD_FLOOR;
 for(const a of sites){
  let poly=inner;
  for(const b of sites){
   if(a===b)continue;
   poly=clip(poly,a,b);if(poly.length<3)break;
  }
  if(poly.length<3)continue;
  poly=curved(poly);
  const area=polygonArea(poly);if(area<.009)continue;
  const p=poly.reduce((s,v)=>({x:s.x+v.x/poly.length,z:s.z+v.z/poly.length}),{x:0,z:0});
  const rad=poly.reduce((s,v)=>s+Math.hypot(v.x-p.x,v.z-p.z)/poly.length,0);
  if(rad<.034)continue;
  // Slightly variable shallow mortar gaps and bevels, rather than a single
  // thick dark outline. Keep shared curves but trim every individual stone.
  const factor=Math.max(.60,1-(.009+random()*.007)/rad);
  const shrink=(v:P,k:number)=>({x:p.x+(v.x-p.x)*k,z:p.z+(v.z-p.z)*k});
  const edge=poly.map(v=>shrink(v,factor)),face=poly.map(v=>shrink(v,Math.max(.55,factor-.014-random()*.017)));
  const field=T.MathUtils.clamp(.48+.23*Math.sin(p.x*.45+p.z*.33)+.13*Math.cos(p.z*.82-p.x*.25),0,1);
  const local=palette[Math.min(palette.length-1,Math.floor(field*palette.length))];
  const c=local.clone().lerp(palette[Math.floor(random()*palette.length)],.48).multiplyScalar(.95+random()*.09);
  const e=c.clone().multiplyScalar(.90+random()*.045);
  // Curved cells can be slightly concave. Triangulate robustly, rather than
  // creating overlapping triangles at the inward bend of a shared seam.
  const contour=face.map(v=>new T.Vector2(v.x,v.z));
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(contour,[])){
   const a=face[i],b=face[j],d=face[k];
   const cross=(b.x-a.x)*(d.z-a.z)-(b.z-a.z)*(d.x-a.x);
   if(cross>0)tri(stones,a,b,d,yy,c);else tri(stones,a,d,b,yy,c);
  }
  for(let i=0;i<poly.length;i++){
   const j=(i+1)%poly.length;
   add(stones,face[i],yy,c);add(stones,edge[j],yy-.004,e);add(stones,edge[i],yy-.004,e);
   add(stones,face[i],yy,c);add(stones,face[j],yy,c);add(stones,edge[j],yy-.004,e);
  }
  cells++;areas.push(area);colorSamples.push(c.getHex());
 }
 const pavers=mesh("Courtyard · contiguous irregular flagstones",stones,new T.MeshStandardMaterial({name:"Courtyard · warm natural flagstone",vertexColors:true,map:stoneMaps.albedo,bumpMap:stoneMaps.micro,bumpScale:.012,roughnessMap:stoneMaps.micro,roughness:1}));
 pavers.userData.cells=cells;pavers.userData.cellAreas=areas;pavers.userData.cellColors=colorSamples;

 // A single tiny blade batch along the outside ring. Layer the foreground
 // with muted grasses rather than filling the courtyard with new props.
 const blades=buffer(),leafColors=[0x687a40,0x7b8b49,0x939858,0xa49b63,0x6c7b45].map(c=>new T.Color(c));
 // Keep the count bounded despite wider land: irregular clumps at the
 // paving edge and in a few turf islands, not a wall of evenly spaced blades.
 for(let i=0;i<2300;i++){
  const a=random()*TAU,t=random()<.68?Math.pow(random(),2)*.29:random()*.86;
  const p=between(a,t),f=grassField(p),density=T.MathUtils.clamp(.36+.48*f+.19*Math.sin(a*3.1+.4),.12,.94);
  if(random()>density)continue;
  const softness=1-T.MathUtils.smoothstep(t,.70,1.0),angle=random()*TAU;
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
