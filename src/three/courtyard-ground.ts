import * as T from "three";
import {createStoneTextures,createGrassTexture} from "./courtyard-textures.ts";
import {courtyardLandRadius,COURTYARD_CX,COURTYARD_CZ,COURTYARD_XR,COURTYARD_ZR,createCourtyardHaze,courtyardRimPositionAt,baseInnerRatio,tongueDepth,innerRatio} from "./courtyard-haze.ts";

type P={x:number;z:number};
type Site=P&{r:number;weight:number};
const TAU=Math.PI*2;
// Target V57's actual perimeter spans ×1.35 and ×1.5. Keep the
// courtyard nearly all flagstone, and the turf solely as an uneven rim.
const CX=COURTYARD_CX,CZ=COURTYARD_CZ,XR=COURTYARD_XR,ZR=COURTYARD_ZR,SEG=72;
export const COURTYARD_FLOOR=0.068;
// Paver footprint keeps human-scale slabs and no perfectly regular band. Low
// frequency variation sets the contour, small scallops suggest uneven soil.
const radius=courtyardLandRadius;
// A few unequal inward meadow tongues, chosen away from actual machine,
// guide and door approach corridors. All other rim sections keep V61.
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
// A shared contour keeps even the narrowest edge outside the paving,
 // while the inner radial profile gives the lawn asymmetric widths.
function landRim(a:number):P{return rim(a,1)}
const land=Array.from({length:SEG},(_,i)=>landRim(i/SEG*TAU));
export const courtyardPerimeter=()=>land.map(p=>({...p}));
export const courtyardPavedPerimeter=()=>inner.map(p=>({...p}));
export const courtyardPreviousPavedPerimeter=()=>Array.from({length:SEG},(_,i)=>{
 const a=i/SEG*TAU,r=radius(a)*baseInnerRatio(a);
 return{x:CX+Math.cos(a)*XR*r,z:CZ+Math.sin(a)*ZR*r};
});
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
 for(const tier of [{count:117,min:.55,max:.86},{count:191,min:.34,max:.53},{count:116,min:.18,max:.31}]){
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
 const stoneMaps=createStoneTextures(),grassMap=createGrassTexture(),haze=createCourtyardHaze();
 grassMap.anisotropy=4; // retain fibre detail at the grazing six-degree camera angle
 // Clustered meadow growth: a handful of dense, elongated beds, a few
 // sparse short clumps, and earth-only gaps. A separate seed makes the
 // grass pattern independent from the stone layout.
 const plantRandom=seeded(714011);
 // Deliberately uneven perennial colonies with low meadow bridges.
 // Tall clumps thicken the connected carpet, rather than becoming islands.
 // The angles are world-space, not repeated around the oval.
 const patches:{a:number;t:number;wa:number;wt:number;vigor:number;density:number}[]=[
  {a:.22,t:.31,wa:.055,wt:.18,vigor:.48,density:.45},
  {a:.48,t:.30,wa:.15,wt:.24,vigor:.94,density:.98},
  {a:.75,t:.46,wa:.12,wt:.25,vigor:.88,density:.94},
  {a:.97,t:.23,wa:.085,wt:.14,vigor:.63,density:.68},
  // The thin front-center carpet links the higher clumps at both sides.
  {a:1.65,t:.33,wa:.035,wt:.10,vigor:.36,density:.26},
  {a:2.12,t:.55,wa:.085,wt:.19,vigor:.68,density:.71},
  {a:2.45,t:.29,wa:.19,wt:.25,vigor:.94,density:.99},
  {a:2.75,t:.52,wa:.13,wt:.24,vigor:.91,density:.95},
  {a:3.03,t:.19,wa:.07,wt:.13,vigor:.50,density:.57},
  // A narrow low side carpet, little sprout, then a dense rear bed.
  {a:3.76,t:.62,wa:.035,wt:.075,vigor:.33,density:.21},
  {a:4.18,t:.38,wa:.12,wt:.22,vigor:.85,density:.90},
  {a:4.39,t:.56,wa:.08,wt:.19,vigor:.75,density:.82},
  {a:5.39,t:.29,wa:.17,wt:.23,vigor:.96,density:.99},
  {a:5.64,t:.50,wa:.095,wt:.19,vigor:.80,density:.83},
  {a:5.94,t:.18,wa:.055,wt:.11,vigor:.43,density:.40}
 ];
 // A winding low meadow ribbon joins the colonies. Its transverse
 // position and width wander independently, leaving irregular bare soil
 // pockets near both lips rather than deleting whole angular sectors.
 const carpetCenter=(a:number)=>.39+.103*Math.sin(3*a+.7)+.058*Math.cos(7*a-.4);
 const carpetWidth=(a:number)=>.255+.062*Math.cos(4*a-.3)+.028*Math.sin(9*a+1.4);
 const soilPockets=[
  {a:1.25,t:.84,wa:.09,wt:.12},{a:1.92,t:.08,wa:.065,wt:.075},
  {a:3.54,t:.79,wa:.105,wt:.13},{a:4.81,t:.09,wa:.075,wt:.10},
  {a:6.02,t:.80,wa:.07,wt:.12}
 ];
 const growth=(a:number,t:number)=>{
  let n=0;
  for(const p of patches){
   const d=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a));
   n=Math.max(n,p.density*Math.exp(-.5*((d/p.wa)**2+((t-p.t)/p.wt)**2)));
  }
  const carpet=.025+.64*Math.exp(-.5*((t-carpetCenter(a))/carpetWidth(a))**2);
  let worn=0;
  for(const p of soilPockets){
   const d=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a));
   worn=Math.max(worn,.88*Math.exp(-.5*((d/p.wa)**2+((t-p.t)/p.wt)**2)));
  }
  return T.MathUtils.clamp((1-(1-n)*(1-carpet))*(1-worn)*(.91+.10*Math.sin(11*a+t*13)+.045*Math.cos(19*a-t*8)),0,1);
 };


 // Preserve the courtyard framing, but soften its asymmetrical grass/soil
 // boundary into the mauve stage with varying density and color.
 const turf=buffer(),grout=buffer(),turfColors:number[]=[],turfSoil:number[]=[];
 const grassA=new T.Color(0x617840),grassB=new T.Color(0x9a9a53),soilEdge=new T.Color(0xa48e76);
 const center={x:CX,z:CZ};
 // Subdivide the wide fringe at four interior bands: the pigment is a
 // spatial field, not a radial gradient or a symmetric ring.
 const rings=[0,.19,.41,.68,.86,.96,1].map(t=>({t,p:Array.from({length:SEG},(_,i)=>between(i/SEG*TAU,t))}));
 function turfVertex(p:P,i:number,t:number){
  const a=i/SEG*TAU,f=grassField(p);
  const fadeStart=.90+.042*Math.sin(a*3+.25)+.027*Math.cos(a*5-.8);
  const alpha=1-T.MathUtils.smoothstep(t,fadeStart,1);
  const density=growth(a,t);
  const exposedSoil=T.MathUtils.clamp(.94*(1-density)**1.9+(f-.48)*.15+.07*Math.sin(17*a+t*7)+.10*(1-alpha),0,1);
  turfSoil.push(exposedSoil);
  const c=grassA.clone().lerp(grassB,.22+.61*f).lerp(soilEdge,exposedSoil);
  add(turf,p,groundY+.046,c);turfColors.push(c.r,c.g,c.b,alpha);
 }
 for(let i=0;i<SEG;i++){
  const j=(i+1)%SEG;
  // No turf triangles in the paved interior.
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k];
   turfVertex(a.p[i],i,a.t);turfVertex(b.p[j],j,b.t);turfVertex(b.p[i],i,b.t);
   turfVertex(a.p[i],i,a.t);turfVertex(a.p[j],j,a.t);turfVertex(b.p[j],j,b.t);
  }
 }
 const turfMat=new T.MeshStandardMaterial({name:"Courtyard · soft soil-to-grass fringe",vertexColors:true,map:grassMap,bumpMap:grassMap,bumpScale:.018,roughness:.98,transparent:true,depthWrite:false});
 const turfMesh=mesh("Courtyard · asymmetric grass perimeter",turf,turfMat);
 turfMesh.geometry.setAttribute("color",new T.Float32BufferAttribute(turfColors,4));haze.apply(turfMat,"grass");turfMesh.renderOrder=-.45;turfMesh.userData.exposedSoil=turfSoil;
 // Soil thickness is entirely DOWNWARD, beneath the existing top.
 // The rounded shoulder tapers into the same world-space haze.
 const subsoil=buffer(),subsoilRGBA:number[]=[];
 const profile=[{t:-.31,y:.012,a:.28},{t:-.04,y:-.025,a:.88},{t:.19,y:-.105,a:.95},{t:.36,y:-.205,a:.63},{t:.46,y:-.285,a:0}];
 const skin=profile.map(({t,y,a})=>({y,a,p:Array.from({length:SEG},(_,i)=>{
  const angle=i/SEG*TAU,shift=.045*Math.sin(angle*4+.61)+.023*Math.sin(angle*11-.8);
  return between(angle,t+shift);
 })}));
 const earthLight=new T.Color(0xa38b73),earthDeep=new T.Color(0x78695c);
 function earthVertex(k:number,i:number){
  const r=skin[k],p=r.p[i],a=i/SEG*TAU;
  const groundNoise=grassField(p),ridge=.5+.5*Math.sin(a*13+.9)*Math.cos(a*7-.35);
  const c=earthLight.clone().lerp(earthDeep,T.MathUtils.clamp(.16+.52*k/(skin.length-1)+.19*Math.sin(a*4+.2)+.15*(groundNoise-.5),0,1));
  // Reduce the continuous exposed stripe; mottled soil shoulders become
  // softer or fuller in different pockets without changing thickness.
  const alpha=r.a*(.57+.26*groundNoise+.17*ridge)*(1-.26*(k/(skin.length-1))*(.55+.45*Math.sin(a*9+.7)));
  const y=groundY+r.y-(k/(skin.length-1))*.025*(.5+.5*Math.sin(a*5+.4));
  add(subsoil,p,y,c);subsoilRGBA.push(c.r,c.g,c.b,alpha);
 }
 for(let k=1;k<skin.length;k++)for(let i=0;i<SEG;i++){
  const j=(i+1)%SEG;
  earthVertex(k-1,i);earthVertex(k,j);earthVertex(k,i);
  earthVertex(k-1,i);earthVertex(k-1,j);earthVertex(k,j);
 }
 const soilMat=new T.MeshStandardMaterial({name:"Courtyard · softly rounded soil shoulder",vertexColors:true,map:stoneMaps.albedo,bumpMap:stoneMaps.micro,bumpScale:.018,roughness:1,side:T.DoubleSide});
 haze.apply(soilMat,"soil");
 const soilMesh=mesh("Courtyard · shallow underground profile",subsoil,soilMat);
 soilMesh.geometry.setAttribute("color",new T.Float32BufferAttribute(subsoilRGBA,4));soilMesh.renderOrder=-.90;
 const seamColor=new T.Color(0xa08e7c);
 for(let i=0;i<SEG;i++)tri(grout,center,inner[i],inner[(i+1)%SEG],groundY+.061,seamColor);
 const groutMat=new T.MeshStandardMaterial({name:"Courtyard · warm mortar",vertexColors:true,map:stoneMaps.albedo,roughness:1});
 haze.apply(groutMat,"grout");mesh("Courtyard · connected grout bed",grout,groutMat).renderOrder=-.75;

 // Leave every existing interaction approach free of even low blades.
 // Margin includes the widest possible leaning leaf silhouette.
 const accessCorridors=[[-7.85,-4.20,3.44,10],[3.85,5.75,3.46,10],[5.30,12,-3.10,-.55],[4.09,12,-.55,2.50],[-2,.05,-10,-2.85],[-12,-4.60,-1.70,.90]];
 const nearAccess=(p:P)=>accessCorridors.some(([x0,x1,z0,z1])=>p.x>x0-.45&&p.x<x1+.45&&p.z>z0-.45&&p.z<z1+.45);
 // Non-lattice hand-laid paving: a deliberately unequal mix of large
 // rose/beige slabs, mid-sized taupe and soft-grey slabs and small chocks.
 const sites=stoneSites(random);
 const stones=buffer(),palette=[0xbba28e,0xaea095,0xb58e82,0xa3978d,0xb7aa9e,0xa88d80,0xb4a292].map(c=>new T.Color(c));
 const areas:number[]=[],colorSamples:number[]=[];
 let cells=0,rimChips=0,rimFragments=0,softenedLipVertices=0,sunkLipVertices=0;const seamSeeds:P[]=[];
 const yy=groundY+COURTYARD_FLOOR;
 // A handful of outermost stone corners sink a few millimetres into lush
 // earth, without lowering any inner slab or changing grout/terrain.
 function stoneY(p:P){
  if(courtyardInside(p.x,p.z,.916)||nearAccess(p))return yy;
  const a=Math.atan2((p.z-CZ)/ZR,(p.x-CX)/XR);
  const pocket=T.MathUtils.smoothstep(growth(a,.20),.63,.92)*T.MathUtils.smoothstep(Math.sin(a*17+.8),-.2,.85);
  const sink=.007*pocket;
  if(sink>.001)sunkLipVertices++;
  return yy-sink;
 }
 // Apply a tiny exterior-only recess AFTER computing the original cell
 // centroid/shrink. Thus inner vertices of those same rim slabs also
 // retain their V74 positions, not just the central slabs.
 function softenLip(p:P){
  if(courtyardInside(p.x,p.z,.916)||nearAccess(p))return p;
  const dx=p.x-CX,dz=p.z-CZ,len=Math.hypot(dx,dz),a=Math.atan2(dz/ZR,dx/XR);
  const extra=.08*T.MathUtils.smoothstep(growth(a,.20),.61,.91)*T.MathUtils.smoothstep(Math.sin(a*13+p.z*.7),-.15,.88);
  if(extra>.008)softenedLipVertices++;
  return{x:p.x-dx/len*extra,z:p.z-dz/len*extra};
 }
 for(const a of sites){
  let poly=inner;
  for(const b of sites){
   if(a===b)continue;
   poly=clip(poly,a,b);if(poly.length<3)break;
  }
  if(poly.length<3)continue;
  poly=curved(poly);
  // Irregular, moderate chips only on the exterior flagstone lip.
  const cutOffs:{p:P;dx:number;dz:number;size:number}[]=[];
  if(poly.some(v=>!courtyardInside(v.x,v.z,.915))){
   poly=poly.map(v=>{
    if(courtyardInside(v.x,v.z,.916))return v;
    const dx=v.x-CX,dz=v.z-CZ,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
    const r=random(),recess=r<.12?-.023-random()*.022:r>.78?.062+random()*.092:.012+random()*.041;
    if(recess>.07){rimChips++;if(random()<.19)cutOffs.push({p:v,dx:ux,dz:uz,size:.025+random()*.030})}
    return{x:v.x-ux*recess,z:v.z-uz*recess};
   });
  }
  const area=polygonArea(poly);if(area<.009)continue;
  for(const v of poly){
   const a=Math.atan2((v.z-CZ)/ZR,(v.x-CX)/XR);
   if(!nearAccess(v)&&courtyardInside(v.x,v.z,.923)&&!courtyardInside(v.x,v.z,.885)&&(tongueDepth(a)>.022||(!courtyardInside(v.x,v.z,.908)&&growth(a,.16)>.62)))seamSeeds.push(v);
  }
  const p=poly.reduce((s,v)=>({x:s.x+v.x/poly.length,z:s.z+v.z/poly.length}),{x:0,z:0});
  const rad=poly.reduce((s,v)=>s+Math.hypot(v.x-p.x,v.z-p.z)/poly.length,0);
  if(rad<.034)continue;
  // Slightly variable shallow mortar gaps and bevels, rather than a single
  // thick dark outline. Keep shared curves but trim every individual stone.
  const factor=Math.max(.60,1-(.014+random()*.009)/rad);
  const shrink=(v:P,k:number)=>({x:p.x+(v.x-p.x)*k,z:p.z+(v.z-p.z)*k});
  const originalEdge=poly.map(v=>shrink(v,factor)),originalFace=poly.map(v=>shrink(v,Math.max(.55,factor-.008-random()*.011)));
  const edge=originalEdge.map(softenLip),face=originalFace.map(softenLip);
  const field=T.MathUtils.clamp(.48+.23*Math.sin(p.x*.45+p.z*.33)+.13*Math.cos(p.z*.82-p.x*.25),0,1);
  const local=palette[Math.min(palette.length-1,Math.floor(field*palette.length))];
  const c=local.clone().lerp(palette[Math.floor(random()*palette.length)],.48).multiplyScalar(.95+random()*.09);
  const e=c.clone().multiplyScalar(.94+random()*.036);
  // Curved cells can be slightly concave. Triangulate robustly, rather than
  // creating overlapping triangles at the inward bend of a shared seam.
  const contour=originalFace.map(v=>new T.Vector2(v.x,v.z));
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(contour,[])){
   const a=face[i],b=face[j],d=face[k];
   const cross=(b.x-a.x)*(d.z-a.z)-(b.z-a.z)*(d.x-a.x);
   add(stones,a,stoneY(a),c);
   if(cross>0){add(stones,d,stoneY(d),c);add(stones,b,stoneY(b),c);}
   else{add(stones,b,stoneY(b),c);add(stones,d,stoneY(d),c);}
  }
  for(let i=0;i<poly.length;i++){
   const j=(i+1)%poly.length;
   add(stones,face[i],stoneY(face[i]),c);add(stones,edge[j],stoneY(edge[j])-.0025,e);add(stones,edge[i],stoneY(edge[i])-.0025,e);
   add(stones,face[i],stoneY(face[i]),c);add(stones,face[j],stoneY(face[j]),c);add(stones,edge[j],stoneY(edge[j])-.0025,e);
  }
  for(const {p,dx,dz,size} of cutOffs){
   const q={x:p.x-dx*.021,z:p.z-dz*.021};
   const a={x:q.x-dz*size,z:q.z+dx*size},b={x:q.x+dz*size*.72,z:q.z-dx*size*.72},d={x:q.x-dx*size*.68,z:q.z-dz*size*.68};
   tri(stones,a,b,d,yy-.003,c.clone().multiplyScalar(.92+random()*.10));rimFragments++;
  }
  cells++;areas.push(area);colorSamples.push(c.getHex());
 }
 const paverMat=new T.MeshStandardMaterial({name:"Courtyard · warm natural flagstone",vertexColors:true,map:stoneMaps.albedo,bumpMap:stoneMaps.micro,bumpScale:.010,roughnessMap:stoneMaps.micro,roughness:1});
 haze.apply(paverMat,"stone");const pavers=mesh("Courtyard · contiguous irregular flagstones",stones,paverMat);pavers.renderOrder=-.60;
 pavers.userData.cells=cells;pavers.userData.cellAreas=areas;pavers.userData.cellColors=colorSamples;pavers.userData.rimChips=rimChips;pavers.userData.rimFragments=rimFragments;pavers.userData.softenedLipVertices=softenedLipVertices;pavers.userData.sunkLipVertices=sunkLipVertices;

 // One geometry batch for every wild grass blade. Patches contain
 // varying numbers of tufts; growth bends and blade height are correlated
 // within each tuft, rather than giving the rim a machine-like comb.
 const blades=buffer(),leafColors=[0x576c38,0x6e813c,0x7d924a,0x8c9654,0xa2a05e,0xb1a66b].map(c=>new T.Color(c));
 const grassStats={tufts:0,blades:0,encroaching:0,jointTufts:0,jointBlades:0,jointRoots:[] as P[],heights:[] as number[],sectorBlades:Array<number>(24).fill(0),sectorTufts:Array<number>(24).fill(0),fineBlades:0,edgeLeaves:0,fineSectors:Array<number>(24).fill(0),rootOffsets:[] as number[]};
 function blade(p:P,height:number,width:number,angle:number,lean:number,c:T.Color,t:number,joint=false,broad=false,compact=false){
  const dx=Math.cos(angle),dz=Math.sin(angle);
  const start=groundY+(joint?.061:t<0?COURTYARD_FLOOR:.047);
  // Curved and drooping lamina, not rigid vertical needles.
  const at=(offset:number,w:number)=>({x:p.x+dx*height*lean*offset+dz*w,z:p.z+dz*height*lean*offset-dx*w});
  const tip=at(1,0),left=at(0,width*(broad?.55:1)),right=at(0,-width*(broad?.55:1));
  const l1=at(.12,width*(broad?1:.75)),r1=at(.12,-width*(broad?1:.75)),l2=at(.47,width*(broad?.72:.37)),r2=at(.47,-width*(broad?.72:.37));
  const base=c.clone().multiplyScalar(.72+.10*plantRandom()),edge=c.clone().lerp(new T.Color(0xb5ad73),.13+.19*plantRandom()),mid=c.clone().lerp(edge,.28);
  grassStats.rootOffsets.push(blades.positions.length/3);
  add(blades,left,start,base);add(blades,right,start,base);add(blades,r1,start+height*.54,c);
  add(blades,left,start,base);add(blades,r1,start+height*.54,c);add(blades,l1,start+height*.54,c);
  if(compact){
   // Nine vertices instead of fifteen for the thousands of tiny leaves.
   add(blades,l1,start+height*.54,c);add(blades,r1,start+height*.54,c);add(blades,tip,start+height*.85,edge);
  }else{
   add(blades,l1,start+height*.54,c);add(blades,r1,start+height*.54,c);add(blades,r2,start+height*.91,mid);
   add(blades,l1,start+height*.54,c);add(blades,r2,start+height*.91,mid);add(blades,l2,start+height*.91,mid);
   add(blades,l2,start+height*.91,mid);add(blades,r2,start+height*.91,mid);add(blades,tip,start+height*.85,edge);
  }
  grassStats.blades++;grassStats.heights.push(height);if(t<0)grassStats.encroaching++;if(joint){grassStats.jointBlades++;grassStats.jointRoots.push({...p})}
 }
 for(const p of patches){
  const count=Math.round((10+plantRandom()*15)*p.density**1.4);
  for(let n=0;n<count;n++){
   // Angular and transverse offsets are correlated in long, curved
   // pockets. Some seed points lie just inside the edge by <2 cm;
   // there are never lawn islands within the paving.
   const a=p.a+(plantRandom()+plantRandom()-1)*p.wa*2.35;
   const t=T.MathUtils.clamp(p.t+(plantRandom()+plantRandom()-1)*p.wt*2.1,-.018,.92);
   const s=Math.floor((((a%TAU)+TAU)%TAU)/TAU*24);
   const base=between(a,t),f=grassField(base);
   const tuftHeight=(.035+.205*p.vigor**1.55)*(.52+plantRandom()*.83);
   const spread=.022+.035*p.vigor,wind=a*.31+.72+plantRandom()*.4;
   const tint=leafColors[Math.min(leafColors.length-1,Math.floor((.25+f*.62)*leafColors.length))];
   const bladeCount=4+Math.floor(plantRandom()*8*p.density);
   grassStats.tufts++;grassStats.sectorTufts[s]++;
   for(let k=0;k<bladeCount;k++){
    const turn=k*2.399+plantRandom()*.72,offset=spread*Math.sqrt(plantRandom());
    const pos={x:base.x+Math.cos(turn)*offset,z:base.z+Math.sin(turn)*offset};
    // Check the true individual root, not just its seed point, at the
    // inner edge. Allow only a thin irregular lip on the stone rim.
    if(nearAccess(pos)||!courtyardInside(pos.x,pos.z,1)||courtyardInside(pos.x,pos.z,.920)||growth(a,t)<.14)continue;
    const onStone=courtyardInside(pos.x,pos.z,.923);
    const h=T.MathUtils.clamp(tuftHeight*(.38+plantRandom()*.82)*(plantRandom()<.76?.60:1.04),.021,.28);
    const w=(.004+.008*plantRandom())*(.70+.75*p.vigor);
    const c=tint.clone().lerp(leafColors[Math.floor(plantRandom()*leafColors.length)],.18+plantRandom()*.25);
    blade(pos,h,w,turn*.75+wind,.75+plantRandom()*.95,c,onStone?-.01:t);
    grassStats.sectorBlades[s]++;
   }
  }
 }
 // Low, fine blade bridges are distributed along the wandering carpet.
 // They replace part of the tall-colony budget, not an extra lawn layer.
 for(let i=0;i<120;i++){
  const a=(i+plantRandom()*.8)/120*TAU;
  const t=T.MathUtils.clamp(carpetCenter(a)+(plantRandom()+plantRandom()-1)*carpetWidth(a)*1.5,.08,.86);
  const density=growth(a,t),base=between(a,t);
  if(nearAccess(base)||density<.34||density>.87)continue;
  const sector=Math.floor((((a%TAU)+TAU)%TAU)/TAU*24);
  const count=2+Math.floor(plantRandom()*2);
  grassStats.tufts++;grassStats.sectorTufts[sector]++;
  for(let k=0;k<count;k++){
   const turn=plantRandom()*TAU,offset=.015+.030*plantRandom();
   const pos={x:base.x+Math.cos(turn)*offset,z:base.z+Math.sin(turn)*offset};
   if(nearAccess(pos)||!courtyardInside(pos.x,pos.z,1)||courtyardInside(pos.x,pos.z,.923))continue;
   const c=leafColors[1+Math.floor(plantRandom()*4)];
   blade(pos,.025+.045*plantRandom(),.0035+.003*plantRandom(),turn,.9+.9*plantRandom(),c,t);
   grassStats.sectorBlades[sector]++;
  }
 }
 // Tiny seam growth only inside real, exposed mortar gaps next to a
 // tongue. Verify the geometry directly; no sprouts on top of intact slabs.
 const seamRay=new T.Raycaster(),down=new T.Vector3(0,-1,0),used:P[]=[];
 function openJoint(p:P){
  const hits:T.Intersection[]=[];
  seamRay.set(new T.Vector3(p.x,groundY+1,p.z),down);
  T.Mesh.prototype.raycast.call(pavers,seamRay,hits);
  return hits.length===0;
 }
 for(const seed of seamSeeds){
  if(grassStats.jointTufts>=26)break;
  const angle=Math.atan2((seed.z-CZ)/ZR,(seed.x-CX)/XR);
  if(nearAccess(seed)||growth(angle,.10)<.19||used.some(p=>Math.hypot(seed.x-p.x,seed.z-p.z)<.38)||plantRandom()>.45||!openJoint(seed))continue;
  used.push(seed);grassStats.jointTufts++;
  const a=Math.atan2((seed.z-CZ)/ZR,(seed.x-CX)/XR),sector=Math.floor((((a%TAU)+TAU)%TAU)/TAU*24);
  for(let i=0;i<3+Math.floor(plantRandom()*3);i++){
   const turn=plantRandom()*TAU,off=.008*plantRandom(),p={x:seed.x+Math.cos(turn)*off,z:seed.z+Math.sin(turn)*off};
   if(nearAccess(p)||!openJoint(p))continue;
   blade(p,.025+plantRandom()*.049,.0035+plantRandom()*.0035,turn,1+plantRandom()*.8,leafColors[1+Math.floor(plantRandom()*3)],-.01,true);
   grassStats.sectorBlades[sector]++;
  }
 }
 // The fine carpet is made from actual low 3D leaf surfaces, not
 // painted green. Stratified candidates and the shared growth field
 // preserve worn gaps and organic pockets. All leaves share this one mesh.
 const fine=seeded(1968917);
 const fineLeaf=(pos:P,a:number,t:number,edge=false)=>{
  if(grassStats.blades>=3850||nearAccess(pos))return;
  const rt=courtyardRimPositionAt(pos.x,pos.z).t;
  if(rt<.008||rt>.925||courtyardInside(pos.x,pos.z,.923)||!courtyardInside(pos.x,pos.z,1))return;
  const coverage=growth(a,t);
  if(coverage<.26)return;
  const turn=edge?Math.atan2(CZ-pos.z,CX-pos.x)+(fine()-.5)*1.55:fine()*TAU;
  const broad=fine()<.34,h=(edge?.035:.024)+fine()*(edge?.063:.049);
  const w=(broad?.008:.004)+fine()*(broad?.009:.007);
  const color=leafColors[1+Math.floor(fine()*5)];
  blade(pos,h,w,turn,edge?1.45+fine()*1.05:1.0+fine()*1.05,color,t,false,broad,true);
  const s=Math.floor((((a%TAU)+TAU)%TAU)/TAU*24);
  grassStats.sectorBlades[s]++;grassStats.fineSectors[s]++;grassStats.fineBlades++;
  if(edge)grassStats.edgeLeaves++;
 };
 for(let i=0;i<1150&&grassStats.blades<3670;i++){
  const a=(((i*0.61803398875)%1)+fine()*.004)*TAU;
  const t=T.MathUtils.clamp(carpetCenter(a)+(fine()+fine()-1)*carpetWidth(a)*2.35,.035,.90);
  const density=growth(a,t),base=between(a,t);
  if(density<.30||fine()>.48+.46*density||nearAccess(base))continue;
  const count=3+Math.floor(fine()*3);
  let added=0;
  for(let k=0;k<count;k++){
   const old=grassStats.fineBlades,turn=fine()*TAU,offset=.012+.085*Math.sqrt(fine());
   fineLeaf({x:base.x+Math.cos(turn)*offset,z:base.z+Math.sin(turn)*offset},a,t);
   added+=grassStats.fineBlades-old;
  }
  if(added){grassStats.tufts++;grassStats.sectorTufts[Math.floor((((a%TAU)+TAU)%TAU)/TAU*24)]++;}
 }
 // Irregular low sweep along the inside grass lip. Roots remain in soil;
 // broad, leaning leaves spill over just isolated adjoining flagstones.
 for(let i=0;i<210&&grassStats.blades<3850;i++){
  const a=(((i*.754877666)%1)+fine()*.006)*TAU;
  const local=growth(a,.12),scallop=.5+.5*Math.sin(9*a+1.3*Math.sin(4*a));
  if(local<.48||scallop<.40||fine()>.35+.6*local)continue;
  const t=.015+.075*fine(),base=between(a,t);
  for(let k=0;k<3;k++){
   const turn=fine()*TAU,offset=.012+.030*fine();
   fineLeaf({x:base.x+Math.cos(turn)*offset,z:base.z+Math.sin(turn)*offset},a,t,true);
  }
 }
 const bladesMat=new T.MeshStandardMaterial({name:"Courtyard · clustered wild grass",vertexColors:true,roughness:1,side:T.DoubleSide});
 haze.apply(bladesMat,"blade");const grassMesh=mesh("Courtyard · natural grass fringe",blades,bladesMat);grassMesh.renderOrder=-.30;
 grassMesh.userData.growth=grassStats;
 let disposed=false;
 // Color-only linear gains: preserve the seeded terrain geometry, maps
 // and all per-vertex variation. Day restores the original white tint.
 function setTheme(dark:boolean){
  haze.setTheme(dark);
  paverMat.color.setRGB(...(dark?[1.16,1.08,1.13]:[1,1,1]) as [number,number,number]);
  groutMat.color.setRGB(...(dark?[1.11,1.06,1.09]:[1,1,1]) as [number,number,number]);
  turfMat.color.setRGB(...(dark?[1.24,1.12,.99]:[1,1,1]) as [number,number,number]);
  bladesMat.color.setRGB(...(dark?[1.22,1.11,.99]:[1,1,1]) as [number,number,number]);
  soilMat.color.setRGB(...(dark?[1.16,1.08,1.06]:[1,1,1]) as [number,number,number]);
 }
 return {root,pavers,cells,stoneMaps,haze,setTheme,dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.clear();resources.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());stoneMaps.albedo.dispose();stoneMaps.micro.dispose();grassMap.dispose()}};
}
