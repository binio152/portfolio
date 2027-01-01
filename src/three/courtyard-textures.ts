import * as T from "three";

type RGB=readonly [number,number,number];
const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const smooth=(x:number)=>x*x*(3-2*x);
function hash(x:number,y:number,seed:number){
 let h=Math.imul(x+seed,374761393)+Math.imul(y-seed,668265263);
 h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;
}
/** Periodic value noise: every octave wraps, so tile boundaries are seamless. */
function noise(u:number,v:number,fx:number,fy:number,seed:number) {
 const x=u*fx,y=v*fy,ix=Math.floor(x),iy=Math.floor(y),a=smooth(x-ix),b=smooth(y-iy);
 const wrap=(n:number,k:number)=>((n%k)+k)%k;
 const at=(px:number,py:number)=>hash(wrap(px,fx),wrap(py,fy),seed);
 return mix(mix(at(ix,iy),at(ix+1,iy),a),mix(at(ix,iy+1),at(ix+1,iy+1),a),b);
}
function texture(name:string,n:number,paint:(u:number,v:number)=>RGB,color=true,repeat=true){
 const bytes=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,rgb=paint((x+.5)/n,(y+.5)/n);
  for(let c=0;c<3;c++)bytes[i+c]=Math.round(clamp(rgb[c])*255);
  bytes[i+3]=255;
 }
 const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);t.name=name;
 t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
 t.wrapS=t.wrapT=repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
function stoneFields(u:number,v:number){
 const broad=noise(u,v,4,5,71),middle=noise(u,v,12,11,83),grain=noise(u,v,34,39,19),fine=noise(u,v,95,91,51);
 const mottling=.50*broad+.28*middle+.15*grain+.07*fine;
 return {mottling,grain,fine};
}
/** Pigment, subtly weathered mineral patches and microroughness. The linear
 * texture packs height in R (bumpMap), roughness in G (roughnessMap). */
export function createStoneTextures(){
 const albedo=texture("Courtyard · mineral stone pigment",256,(u,v)=>{
  const {mottling,grain,fine}=stoneFields(u,v);
  const light=.82+.15*mottling+.022*grain+.015*fine;
  const warm=noise(u,v,3,4,29)-.5;
  return [light+.014*warm,light,light-.024*warm];
 });
 const micro=texture("Courtyard · linear stone micro surface",256,(u,v)=>{
  const {mottling,grain,fine}=stoneFields(u,v);
  return [.27+.45*mottling+.17*grain+.11*fine,.76+.21*(.35*mottling+.65*grain),0];
 },false);
 return {albedo,micro};
}
/** Dense seamless turf: overlapping curved fibres and natural earth
 * pigment, not a flat painted green band. */
export function createGrassTexture(){
 const n=256,t=texture("Courtyard · dense natural turf fibres",n,(u,v)=>{
  const coarse=noise(u,v,5,4,9),patch=noise(u,v,17,21,57),fine=noise(u,v,67,71,91);
  const q=.66+.20*coarse+.17*patch+.05*fine;
  return [q+.021*(1-coarse),q,q-.028*(1-patch)];
 });
 const bytes=t.image.data as Uint8Array,wrap=(a:number)=>((a%n)+n)%n;
 let seed=508671;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<5800;i++){
  const x=rnd()*n,y=rnd()*n,a=rnd()*Math.PI*2,len=2.0+rnd()*9.0,w=.35+rnd()*.72,bend=(rnd()-.5)*len*.8;
  const dx=Math.cos(a),dy=Math.sin(a),base=.38+rnd()*.58,steps=Math.ceil(len*2);
  for(let k=0;k<=steps;k++){
   const s=k/steps,px=x+dx*len*s-dy*bend*s*s,py=y+dy*len*s+dx*bend*s*s,radius=Math.max(.22,w*(1-.78*s));
   for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
    const ix=Math.floor(px)+ox,iy=Math.floor(py)+oy,d=Math.hypot(ix+.5-px,iy+.5-py);
    const opacity=.69*clamp((radius+.62-d)/.86)*(.55+.45*Math.sin(s*Math.PI)),j=(wrap(iy)*n+wrap(ix))*4,ink=base*(.78+.26*s);
    bytes[j]=Math.round(mix(bytes[j]/255,ink+.025,opacity)*255);
    bytes[j+1]=Math.round(mix(bytes[j+1]/255,ink+.008,opacity)*255);
    bytes[j+2]=Math.round(mix(bytes[j+2]/255,ink-.01,opacity)*255);
   }
  }
 }
 t.needsUpdate=true;return t;
}
/** Anisotropic fibres run along the slat (U). Very small growth bands and
 * wandering pores add grain without a photograph or logo-like repetition. */
export function createWoodTextures(){
 const field=(u:number,v:number)=>{
  const bend=.026*Math.sin(u*2*Math.PI)+.017*Math.sin(u*4*Math.PI+.4);
  const fibers=noise(u,v+bend,3,42,107),fine=noise(u,v+bend*.8,7,91,53);
  const bands=.5+.5*Math.sin((v+bend)*Math.PI*2*15+noise(u,v,3,9,27)*1.7);
  const knots=noise(u,v,5,12,19);
  return {fibers,fine,bands,knots};
 };
 const albedo=texture("Courtyard · warm oak longitudinal grain",128,(u,v)=>{
  const {fibers,fine,bands,knots}=field(u,v),q=.77+.13*fibers+.035*bands+.028*fine+.037*knots;
  return [q+.024,q,q-.028];
 });
 const micro=texture("Courtyard · linear brushed wood pores",128,(u,v)=>{
  const {fibers,fine,bands}=field(u,v);return [.3+.43*fibers+.16*fine+.11*bands,.71+.24*fine,0];
 },false);
 return {albedo,micro};
}
/** Leaf UVs follow the blade from petiole to tip. A narrow midrib and
 * angled side veins are intentionally soft, not white illustrated lines. */
export function createLeafTexture(){
 return texture("Courtyard · leaf lamina and venation",128,(u,v)=>{
  const center=.5+.014*Math.sin(v*Math.PI),dx=Math.abs(u-center);
  const midrib=Math.exp(-Math.pow(dx/.021,2))*(.82-.30*v);
  const sideVein=Math.pow(.5+.5*Math.cos((v-dx*.85)*2*Math.PI*7),24)*(1-dx*1.8)*Math.min(1,v*4)*(1-v*.55);
  const speck=noise(u,v,12,17,17),mottled=noise(u,v,4,7,31);
  const q=.78+.12*mottled+.045*speck+.10*midrib+.036*sideVein-.025*dx;
  return [q+.018*midrib,q,q-.040*midrib];
 },true,false);
}
export function radialTexture(name:string,n:number,kind:"glow"|"contact") {
 const bytes=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2));
  const f=(1-T.MathUtils.smoothstep(r,.66,.99))*Math.exp(-r*r*(kind==="glow"?4.4:2.7));
  const i=(y*n+x)*4;bytes[i]=bytes[i+1]=bytes[i+2]=255;bytes[i+3]=Math.round(255*f);
 }
 const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);t.name=name;t.colorSpace=T.SRGBColorSpace;
 t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
