import * as T from "three";
import {createCourtyardGround,COURTYARD_FLOOR} from "./courtyard-ground.ts";

/**
 * Decorative courtyard, in world-space metres around the authored studio.
 * The complete group is a sibling of RoomAsset.root. Nothing joins model
 * bounds, picking, camera clearance, device occluders or animation.
 *
 * Footprint: authored centre plinth x ±4.58/z ±3.43; existing machine
 * pavement x ±5.62; guide to x -7.53/z 3.44; contact x 4.07..5.47/z
 * 3.48..4.34. Low new tiles are under the existing step, never replacing it.
 */
export function createCourtyard(scene:T.Scene,groundY:number) {
 const root=new T.Group();root.name="BINIO · sunset creative courtyard";scene.add(root);
 const geos=new Set<T.BufferGeometry>(),mats=new Set<T.Material>();
 const standard=(name:string,color:number,roughness=.82,metalness=0)=>{
  const mat=new T.MeshStandardMaterial({name,color,roughness,metalness});mats.add(mat);return mat;
 };
 const track=<G extends T.BufferGeometry>(g:G):G=>{geos.add(g);return g};
 const box=track(new T.BoxGeometry(1,1,1));
 const cylinder=track(new T.CylinderGeometry(1,1,1,10));
 const ring=track(new T.TorusGeometry(1,.075,6,28));
 const rimRing=track(new T.TorusGeometry(1,.035,6,28));
 // A folded, curved lanceolate leaf rather than a round foliage blob.
 const leaf=track(new T.BufferGeometry());
 leaf.setAttribute("position",new T.Float32BufferAttribute([
  0,0,0, -.27,.25,0, -.40,.53,.04, -.25,.80,.01, 0,1,-.15,
  .25,.80,.01,.40,.53,.04,.27,.25,0, 0,.43,.16,0,.79,.11,
 ],3));
 leaf.setIndex([0,1,8,0,8,7,1,2,8,2,3,8,3,9,8,3,4,9,4,5,9,5,8,9,5,6,8,6,7,8]);
 leaf.computeVertexNormals();
 const soil=standard("Courtyard · warm soil",0x51483a,.97);
 const border=standard("Courtyard · stone edging",0x9d8e81,.88);
 const oak=standard("Courtyard · oiled oak",0xffffff,.72);
 const steel=standard("Courtyard · graphite steel",0x394148,.51,.46);
 const terracotta=standard("Courtyard · earthenware",0xb56d4a,.83);
 const bike=standard("Courtyard · muted sea-green enamel",0x527f76,.40,.24);
 const rubber=standard("Courtyard · dark rubber",0x26292b,.94);
 const alloy=standard("Courtyard · light alloy",0xa9a8a0,.46,.65);
 const seat=standard("Courtyard · bicycle leather",0x644d43,.86);
 const leafMat=standard("Courtyard · layered foliage",0xffffff,.87);
 leafMat.side=T.DoubleSide;
 const stem=standard("Courtyard · stems",0x5c6340,.88);
 const bark=standard("Courtyard · shrub bark",0x735c42,.91);
 const glass=standard("Courtyard · amber path light",0xffefd8,.53);
 glass.emissive.setHex(0xffb975);glass.emissiveIntensity=.8;
 type Item={m:T.Matrix4;color?:T.Color};
 type Batch={g:T.BufferGeometry;mat:T.Material;items:Item[];receive:boolean};
 const batches=new Map<string,Batch>();
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
 function item(g:T.BufferGeometry,mat:T.Material,p:T.Vector3,s:T.Vector3,q=new T.Quaternion(),color?:number,receive=true) {
  const id=g.uuid+mat.uuid+receive;let b=batches.get(id);
  if(!b){b={g,mat,items:[],receive};batches.set(id,b)}
  b.items.push({m:new T.Matrix4().compose(p,q,s),color:color===undefined?undefined:new T.Color(color)});
 }
 const at=(mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,color?:number)=>
  item(box,mat,v(x,groundY+y,z),v(w,h,d),undefined,color);
 function rod(mat:T.Material,a:T.Vector3,b:T.Vector3,r:number) {
  const delta=b.clone().sub(a);const length=delta.length();if(length<.001)return;
  item(cylinder,mat,a.clone().add(b).multiplyScalar(.5),v(r,length,r),new T.Quaternion().setFromUnitVectors(v(0,1,0),delta.divideScalar(length)));
 }
 let seed=47383;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const choose=<A>(values:readonly A[]):A=>values[Math.floor(rnd()*values.length)];

 // The visible courtyard is one complete connected organic oval, including
 // underneath the authored plinth. It has its own grass/grout/stone geometry
 // and never touches model bounds, screen picks or camera calculations.
 const ground=createCourtyardGround(groundY);root.add(ground.root);

 // Two fuller layered clusters, with a low foreground trough and a taller
 // side shrub placed away from every authored display approach.
 const leafColors=[0x536839,0x69764a,0x7d8950,0x8d955a,0xa0a56b,0x8b7e47] as const;
 function foliage(base:T.Vector3,amount:number,minLength:number,maxLength:number,spread:number){
  for(let i=0;i<amount;i++){
   const angle=i*2.399+(rnd()-.5)*.4,tilt=.36+rnd()*spread,length=minLength+rnd()*(maxLength-minLength);
   const dir=v(Math.cos(angle)*Math.sin(tilt),Math.cos(tilt),Math.sin(angle)*Math.sin(tilt));
   const tip=base.clone().addScaledVector(dir,length*.24);
   rod(stem,base,tip,.008);
   const q=new T.Quaternion().setFromUnitVectors(v(0,1,0),dir);
   q.multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),angle+.5));
   item(leaf,leafMat,tip,v(length*.42,length,.25),q,choose(leafColors));
  }
 }
 function planter(x:number,z:number,w:number,d:number,low=false) {
  const lift=low?-.08:0;
  at(border,x,.18+lift/2,z,w,.24+lift,d);
  at(soil,x,.307+lift,z,w-.14,.024,d-.14);
  at(border,x,.31+lift,z-d/2+.035,w,.09,.07);
  at(border,x,.31+lift,z+d/2-.035,w,.09,.07);
  at(border,x-w/2+.035,.31+lift,z,.07,.09,d-.14);
  at(border,x+w/2-.035,.31+lift,z,.07,.09,d-.14);
  for(let n=0;n<10;n++){
   const px=x-w*.40+(n%5)*w*.20+(rnd()-.5)*.10,pz=z+(n<5?-1:1)*d*.20+(rnd()-.5)*.09;
   foliage(v(px,groundY+.32+lift,pz),8,low?.15:.20,low?.25:.34,1.04);
  }
  if(!low){
   // Branches rise in three staggered levels and carry separate pointed
   // leaves instead of round foliage spheres.
   const trunk=v(x,groundY+.32,z);
   const top=v(x+.10,groundY+1.02,z-.05);rod(bark,trunk,top,.034);
   for(let i=0;i<7;i++){
    const angle=i*2.399,branchBase=trunk.clone().lerp(top,.28+i*.08);
    const branchTip=branchBase.clone().add(v(Math.cos(angle)*(.34-i*.022),.16+(.06*(i%2)),Math.sin(angle)*(.27-i*.013)));
    rod(bark,branchBase,branchTip,.019);foliage(branchTip,10,.18,.30,1.05);
   }
   foliage(top,10,.19,.28,1.1);
  }
 }
 // At the foreground left a deliberately low planting group protects the
 // lowest wayfinding board even from the shallowest existing orbit.
 planter(-3.40,6.15,2.10,.91,true);
 planter(7.72,-2.55,1.95,.88);
 function pot(x:number,z:number,r:number,height:number,leaves:number) {
  const geo=track(new T.CylinderGeometry(r,r*.73,height,12));
  item(geo,terracotta,v(x,groundY+.067+height/2,z),v(1,1,1));
  item(cylinder,soil,v(x,groundY+.067+height,z),v(r*.87,.016,r*.87));
  foliage(v(x,groundY+.07+height,z),leaves,r*.9,r*1.75,1.04);
 }
 pot(-2.15,6.21,.22,.31,12);pot(-1.69,6.18,.17,.18,9);
 pot(6.68,-2.81,.25,.35,13);pot(6.48,-2.25,.17,.21,9);

 // A broadside bench facing the original overview camera, not hidden
 // edge-on by the angle of the right wall. It stays outside click corridors.
 const bx=7.43,bz=.6;
 for(let i=0;i<4;i++)at(oak,bx,.47,bz-.22+i*.14,1.88,.068,.128,choose([0xa97e55,0xb68b64,0xb88e66,0xaa805a]));
 for(let i=0;i<3;i++)at(oak,bx,.57+i*.10,bz-.29,1.88,.085,.068,choose([0xb88e66,0xaa805a,0xb68b64]));
 for(const x of [bx-.73,bx+.73]){
  for(const z of [bz-.22,bz+.22])at(steel,x,.263,z,.08,.40,.08);
  at(steel,x,.65,bz-.32,.075,.42,.075);at(steel,x,.43,bz,.075,.067,.58);
 }
 // A slim parked city bicycle, viewed broadside from the street. No ride
 // mechanics, user actions, animated wheels or added collision.
 const cx=7.15,cz=3.16, wheelR=.39, wheelY=groundY+.46;
 const wheelQ=new T.Quaternion();
 const back=v(cx-.65,wheelY,cz),front=v(cx+.65,wheelY,cz);
 for(const centre of [back,front]){
  item(ring,rubber,centre,v(wheelR,wheelR,wheelR),wheelQ);
  item(rimRing,alloy,centre,v(wheelR*.91,wheelR*.91,wheelR*.91),wheelQ);
  rod(steel,centre.clone().add(v(0,0,-.07)),centre.clone().add(v(0,0,.07)),.032);
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6;const outer=centre.clone().add(v(Math.cos(a)*wheelR*.9,Math.sin(a)*wheelR*.9,0));
   rod(alloy,centre,outer,.0038);
  }
 }
 const p=(y:number,x:number,z=0)=>v(cx+x,groundY+y,cz+z);
 const crank=p(.44,-.03),post=p(.91,-.31),head=p(.85,.44);
 for(const [a,b] of [[back,post],[back,crank],[crank,post],[crank,head],[post,head],[head,front]] as [T.Vector3,T.Vector3][])rod(bike,a,b,.023);
 rod(steel,post,p(1.02,-.31),.020);at(seat,cx-.32,1.04,cz,.25,.07,.13);
 rod(steel,head,p(1.02,.39),.021);rod(steel,p(1.02,.39,-.15),p(1.02,.39,.15),.018);
 rod(steel,crank,crank.clone().add(v(.08,-.10,.12)),.013);
 at(rubber,cx+.04,.34,cz+.13,.12,.029,.10);
 rod(steel,crank,p(.071,-.17,.16),.013); // kickstand

 // Three small warm bollards, paired with painted light pools only.
 // No new light sources/shadow-map passes or render-loop work.
 const lampPositions=[[-.50,6.52],[6.12,5.85],[-3.58,-6.16]] as const;
 for(const [x,z] of lampPositions){
  item(cylinder,steel,v(x,groundY+.092,z),v(.114,.085,.114));
  item(cylinder,steel,v(x,groundY+.215,z),v(.079,.21,.079));
  item(cylinder,glass,v(x,groundY+.347,z),v(.100,.09,.100));
  item(cylinder,steel,v(x,groundY+.401,z),v(.116,.025,.116));
 }

 // All repeated objects are batched by geometry/material. Their lack of
 // raycast behaviour is structural, not a shader hack or pointer listener.
 for(const b of batches.values()){
  const mesh=new T.InstancedMesh(b.g,b.mat,b.items.length);
  b.items.forEach((entry,i)=>{mesh.setMatrixAt(i,entry.m);if(entry.color)mesh.setColorAt(i,entry.color)});
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.name=b.mat.name;mesh.castShadow=false;mesh.receiveShadow=b.receive;
  mesh.raycast=()=>{};mesh.computeBoundingSphere();root.add(mesh);
 }
 const n=48,bytes=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2)),i=(y*n+x)*4;
  bytes[i]=bytes[i+1]=bytes[i+2]=255;bytes[i+3]=Math.round(255*(1-T.MathUtils.smoothstep(r,.10,.97)));
 }
 const feather=new T.DataTexture(bytes,n,n,T.RGBAFormat);feather.colorSpace=T.SRGBColorSpace;feather.needsUpdate=true;
 feather.magFilter=feather.minFilter=T.LinearFilter;
 const poolGeo=track(new T.PlaneGeometry(1,1));
 const glow=new T.MeshBasicMaterial({name:"Courtyard · amber spill",map:feather,color:0xffbf65,transparent:true,depthWrite:false,opacity:.55,toneMapped:false});
 const contact=new T.MeshBasicMaterial({name:"Courtyard · soft foot contact",map:feather,color:0x443139,transparent:true,depthWrite:false,opacity:.50});
 const longShadow=new T.MeshBasicMaterial({name:"Courtyard · sunset penumbra",map:feather,color:0x64464c,transparent:true,depthWrite:false,opacity:.22});
 mats.add(glow);mats.add(contact);mats.add(longShadow);
 // One batched transparent plane set per effect, not a draw per light or
 // contact shadow. These are already-grounded static lighting accents.
 const poolData=new Map<T.Material,T.Matrix4[]>();
 function pool(mat:T.Material,x:number,z:number,w:number,d:number,angle=0) {
  let matrices=poolData.get(mat);if(!matrices){matrices=[];poolData.set(mat,matrices)}
  const q=new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2).multiply(new T.Quaternion().setFromAxisAngle(v(0,0,1),angle));
  matrices.push(new T.Matrix4().compose(v(x,groundY+COURTYARD_FLOOR+.002,z),q,v(w,d,1)));
 }
 for(const [x,z] of lampPositions){pool(glow,x,z,1.70,1.70);pool(contact,x,z,.40,.40);}
 for(const [x,z,w,d] of [[bx,bz,2.1,.95],[cx,cz,2.1,.62],[-3.4,6.15,2.35,1.08],[7.72,-2.55,2.25,1.1]]){
  pool(contact,x,z,w,d);
  pool(longShadow,x+.32,z-.37,w*1.18,d*1.8,.24);
 }
 for(const [x,z,r] of [[-2.15,6.21,.22],[-1.69,6.18,.17],[6.68,-2.81,.25],[6.48,-2.25,.17]])pool(contact,x,z,r*3,r*3);
 for(const [mat,matrices] of poolData){
  const batch=new T.InstancedMesh(poolGeo,mat,matrices.length);matrices.forEach((m,i)=>batch.setMatrixAt(i,m));
  batch.name=mat.name;batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.raycast=()=>{};batch.renderOrder=mat===glow?3:2;root.add(batch);
 }
 let disposed=false;
 return {
  root,
  setTheme(dark:boolean){glass.emissiveIntensity=dark?2.6:.43;glow.opacity=dark?.55:.15;contact.opacity=dark?.46:.34;longShadow.opacity=dark?.22:.14},
  dispose(){if(disposed)return;disposed=true;root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});ground.dispose();root.removeFromParent();root.clear();for(const g of geos)g.dispose();for(const m of mats)m.dispose();feather.dispose()},
 };
}
