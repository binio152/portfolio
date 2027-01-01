import * as T from "three";
import {createCourtyardGround,COURTYARD_FLOOR} from "./courtyard-ground.ts";
import {createWoodTextures,createLeafTexture,radialTexture} from "./courtyard-textures.ts";

/**
 * Decorative courtyard, in world-space metres around the authored studio.
 * The complete group is a sibling of RoomAsset.root. Nothing joins model
 * bounds, picking, camera clearance, device occluders or animation.
 *
 * Footprint: authored centre plinth x ±4.58/z ±3.43; existing machine
 * pavement x ±5.62; guide to x -7.53/z 3.44; contact x 4.07..5.47/z
 * 3.48..4.34. Low new tiles are under the existing step, never replacing it.
 */
export function createCourtyard(scene:T.Scene,groundY:number,audit=false) {
 const root=new T.Group();root.name="BINIO · sunset creative courtyard";scene.add(root);
 const geos=new Set<T.BufferGeometry>(),mats=new Set<T.Material>();
 const standard=(name:string,color:number,roughness=.82,metalness=0)=>{
  const mat=new T.MeshStandardMaterial({name,color,roughness,metalness});mats.add(mat);return mat;
 };
 const track=<G extends T.BufferGeometry>(g:G):G=>{geos.add(g);return g};
 const box=track(new T.BoxGeometry(1,1,1));
 const cylinder=track(new T.CylinderGeometry(1,1,1,10));
 const tapered=track(new T.CylinderGeometry(.52,1,1,9));
 const pebble=track(new T.DodecahedronGeometry(1,0));
 const ring=track(new T.TorusGeometry(1,.075,6,28));
 const rimRing=track(new T.TorusGeometry(1,.035,6,28));
 // Curved asymmetric blade: broad shoulders, narrow petiole and pointed
 // tip, a continuous raised midrib. Shared smooth geometry and leaf UV map
 // (not separate tiny decals for every leaf).
 const leaf=track(new T.BufferGeometry()),leafPositions:number[]=[],leafUV:number[]=[],leafIndices:number[]=[];
 const point=(x:number,y:number,z:number,u:number)=>{leafPositions.push(x,y,z);leafUV.push(u,y)};
 point(0,0,0,.5);
 const stations=[[.20,.17,.15,.03],[.42,.34,.30,.083],[.67,.29,.32,.070],[.86,.16,.13,.011]] as const;
 for(const [y,l,r,rib] of stations){
  point(-l,y,rib-.072,0);point(.012*Math.sin(y*Math.PI),y,rib,.5);point(r,y,rib-.056,1);
 }
 point(.018,1,-.135,.5);
 leafIndices.push(0,1,2,0,2,3);
 for(let k=0;k<stations.length-1;k++){
  const a=1+k*3,b=a+3;
  leafIndices.push(a,b,b+1,a,b+1,a+1,a+1,b+1,b+2,a+1,b+2,a+2);
 }
 leafIndices.push(10,13,11,11,13,12);
 leaf.setAttribute("position",new T.Float32BufferAttribute(leafPositions,3));
 leaf.setAttribute("uv",new T.Float32BufferAttribute(leafUV,2));leaf.setIndex(leafIndices);leaf.computeVertexNormals();
 const leafMap=createLeafTexture(),oakMaps=createWoodTextures();
 const soil=standard("Courtyard · warm soil",0x51483a,.97);
 const border=standard("Courtyard · hand-finished concrete",0xb0a092,.90);
 const oak=standard("Courtyard · oiled oak grain",0xffffff,1);oak.map=oakMaps.albedo;oak.bumpMap=oakMaps.micro;oak.bumpScale=.006;oak.roughnessMap=oakMaps.micro;
 const steel=standard("Courtyard · satin graphite steel",0x3a4043,.52,.35);
 const terracotta=standard("Courtyard · earthenware",0xb56d4a,.83);
 const stone=standard("Courtyard · low weathered garden stones",0xffffff,.98);
 const bike=standard("Courtyard · warm ivory painted enamel",0xd4c5a5,.43,.10);
 const rubber=standard("Courtyard · matte dark rubber",0x292829,.97);
 const alloy=standard("Courtyard · brushed light alloy",0xb8b5ab,.35,.48);
 const seat=standard("Courtyard · bicycle leather",0x795a45,.87);
 const leafMat=standard("Courtyard · soft veined foliage",0xffffff,.77);
 leafMat.side=T.DoubleSide;leafMat.map=leafMap;leafMat.emissive.setHex(0x243015);leafMat.emissiveIntensity=.12;
 const stem=standard("Courtyard · stems",0x5c6340,.88);
 const bark=standard("Courtyard · shrub bark",0x735c42,.91);
 const glass=standard("Courtyard · amber path light",0xffefd8,.53);
 glass.emissive.setHex(0xffb975);glass.emissiveIntensity=.8;
 type Item={m:T.Matrix4;color?:T.Color};
 type Batch={g:T.BufferGeometry;mat:T.Material;items:Item[];receive:boolean};
 const batches=new Map<string,Batch>();
 let decorPose:T.Matrix4|undefined,decorGroup="";
 const decorBounds=new Map<string,T.Box3>(),solidBounds=new Map<string,T.Box3>(),decorFeet:{group:string;x:number;z:number;y:number}[]=[],contactCenters:{x:number;z:number;w:number;d:number;angle:number}[]=[];
 if(audit)root.userData.disposition={bounds:decorBounds,solids:solidBounds,feet:decorFeet,contactCenters};
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
 function item(g:T.BufferGeometry,mat:T.Material,p:T.Vector3,s:T.Vector3,q=new T.Quaternion(),color?:number,receive=true) {
  const id=g.uuid+mat.uuid+receive;let b=batches.get(id);
  if(!b){b={g,mat,items:[],receive};batches.set(id,b)}
  const matrix=new T.Matrix4().compose(p,q,s);if(decorPose)matrix.premultiply(decorPose);
  b.items.push({m:matrix,color:color===undefined?undefined:new T.Color(color)});
  if(audit&&decorGroup){
   if(!g.boundingBox)g.computeBoundingBox();
   const part=g.boundingBox!.clone().applyMatrix4(matrix);
   const prior=decorBounds.get(decorGroup);if(prior)prior.union(part);else decorBounds.set(decorGroup,part.clone());
   if(mat!==leafMat&&mat!==stem&&mat!==bark){const solid=solidBounds.get(decorGroup);if(solid)solid.union(part);else solidBounds.set(decorGroup,part.clone());}
   const foot=(decorGroup==="bench"&&mat===steel&&s.y===.40)||
    (decorGroup==="bike"&&g===ring&&mat===rubber)||
    (decorGroup.startsWith("planter")&&mat===border&&s.y>.15)||
    (decorGroup.startsWith("pot")&&mat===terracotta)||
    (decorGroup==="seat"&&mat===border)||
    (decorGroup.startsWith("lamp")&&mat===steel&&s.y===.085);
   if(foot){const center=part.getCenter(new T.Vector3());decorFeet.push({group:decorGroup,x:center.x,z:center.z,y:part.min.y});}
  }
 }
 const at=(mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,color?:number)=>
  item(box,mat,v(x,groundY+y,z),v(w,h,d),undefined,color);
 function rod(mat:T.Material,a:T.Vector3,b:T.Vector3,r:number) {
  const delta=b.clone().sub(a);const length=delta.length();if(length<.001)return;
  item((mat===bark||mat===stem)?tapered:cylinder,mat,a.clone().add(b).multiplyScalar(.5),v(r,length,r),new T.Quaternion().setFromUnitVectors(v(0,1,0),delta.divideScalar(length)));
 }
 let seed=47383;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const choose=<A>(values:readonly A[]):A=>values[Math.floor(rnd()*values.length)];

 // The visible courtyard is one complete connected organic oval, including
 // underneath the authored plinth. It has its own grass/grout/stone geometry
 // and never touches model bounds, screen picks or camera calculations.
 const ground=createCourtyardGround(groundY);root.add(ground.root);
 stone.map=ground.stoneMaps.albedo;stone.bumpMap=ground.stoneMaps.micro;stone.bumpScale=.008;
 border.map=ground.stoneMaps.albedo;border.bumpMap=ground.stoneMaps.micro;border.bumpScale=.009;border.roughnessMap=ground.stoneMaps.micro;

 // Two fuller layered clusters, with a low foreground trough and a taller
 // side shrub placed away from every authored display approach.
 const leafColors=[0x506538,0x677a43,0x7f914a,0x8b9c56,0xa0a361,0x888148] as const;
 function foliage(base:T.Vector3,amount:number,minLength:number,maxLength:number,spread:number){
  for(let i=0;i<amount;i++){
   const angle=i*2.399+(rnd()-.5)*.4,tilt=.36+rnd()*spread,length=minLength+rnd()*(maxLength-minLength);
   const dir=v(Math.cos(angle)*Math.sin(tilt),Math.cos(tilt),Math.sin(angle)*Math.sin(tilt));
   const tip=base.clone().addScaledVector(dir,length*.24);
   rod(stem,base,tip,.008);
   const q=new T.Quaternion().setFromUnitVectors(v(0,1,0),dir);
   q.multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),angle+.25+Math.sin(i*1.7+angle)*.38));
   item(leaf,leafMat,tip,v(length*(.56+.19*(.5+.5*Math.sin(i*2.37))),length,length*.79),q,choose(leafColors));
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
   const top=v(x+.10,groundY+1.02,z-.05),knee=trunk.clone().lerp(top,.48).add(v(-.045,0,.035));
   rod(bark,trunk,knee,.036);rod(bark,knee,top,.024);
   for(let i=0;i<7;i++){
    const angle=i*2.399,branchBase=trunk.clone().lerp(top,.28+i*.08);
    const branchTip=branchBase.clone().add(v(Math.cos(angle)*(.34-i*.022),.16+(.06*(i%2)),Math.sin(angle)*(.27-i*.013)));
    const bend=branchBase.clone().lerp(branchTip,.56).add(v(Math.cos(angle)*.018,.035,Math.sin(angle)*.018));
    rod(bark,branchBase,bend,.019);rod(bark,bend,branchTip,.012);foliage(branchTip,10,.18,.30,1.05);
   }
   foliage(top,10,.19,.28,1.1);
  }
 }
 // Both planting groups are on the rear/claw side away from doors,
 // screens, machine aisles and the front wayfinding approach.
 const lowPlanter={x:-5.72,z:-4.95},tallPlanter={x:-4.75,z:-6.55};
 decorGroup="planter-low";planter(lowPlanter.x,lowPlanter.z,2.10,.91,true);
 decorGroup="planter-tall";planter(tallPlanter.x,tallPlanter.z,1.95,.88);
 function pot(x:number,z:number,r:number,height:number,leaves:number) {
  const geo=track(new T.CylinderGeometry(r,r*.73,height,12));
  item(geo,terracotta,v(x,groundY+.067+height/2,z),v(1,1,1));
  item(cylinder,soil,v(x,groundY+.067+height,z),v(r*.87,.016,r*.87));
  foliage(v(x,groundY+.07+height,z),leaves,r*.9,r*1.75,1.04);
 }
 const pots=[[-4.30,-4.45,.22,.31,12],[-3.70,-4.20,.17,.18,9],[-3.10,-6.55,.25,.35,13],[-2.55,-6.05,.17,.21,9]] as const;
 for(const [i,[x,z,r,h,n]] of pots.entries()){decorGroup="pot-"+i;pot(x,z,r,h,n);}

 // A broadside bench facing the original overview camera, not hidden
 // edge-on by the angle of the right wall. It stays outside click corridors.
 const bx=-7.66,bz=-3.55,benchYaw=0;
 const rotateAround=(x:number,z:number,yaw:number)=>new T.Matrix4().makeTranslation(x,0,z).multiply(new T.Matrix4().makeRotationY(yaw)).multiply(new T.Matrix4().makeTranslation(-x,0,-z));
 const rotateGround=(x:number,z:number,cx:number,cz:number,yaw:number)=>{
  const p=v(x,0,z).applyMatrix4(rotateAround(cx,cz,yaw));return [p.x,p.z] as const;
 };
 decorGroup="bench";decorPose=rotateAround(bx,bz,benchYaw);
 for(let i=0;i<4;i++)at(oak,bx,.47,bz-.22+i*.14,1.88,.068,.128,choose([0xa97e55,0xb68b64,0xb88e66,0xaa805a]));
 for(let i=0;i<3;i++)at(oak,bx,.57+i*.10,bz-.29,1.88,.085,.068,choose([0xb88e66,0xaa805a,0xb68b64]));
 for(const x of [bx-.73,bx+.73]){
  for(const z of [bz-.22,bz+.22])at(steel,x,.263,z,.08,.40,.08);
  at(steel,x,.65,bz-.32,.075,.42,.075);at(steel,x,.43,bz,.075,.067,.58);
 }
 decorPose=undefined;
 // A slim parked city bicycle, viewed broadside from the street. No ride
 // mechanics, user actions, animated wheels or added collision.
 const cx=-9.45,cz=-3.8,bikeYaw=Math.PI/2,wheelR=.39,wheelY=groundY+.46;
 decorGroup="bike";decorPose=rotateAround(cx,cz,bikeYaw);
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
 decorPose=undefined;

 // The wider land has three asymmetrical, low natural rest pockets.
 // No extra tall props or interaction objects. Curated concentrations,
 // with an open path between the house and every actual entrance.
 const turfPockets=[
  {x:-9.0,z:4.95,turn:.72,scale:.91},
  {x:7.95,z:5.2,turn:2.52,scale:.89},
  {x:6.9,z:-5.20,turn:.74,scale:.93},
 ];
 for(const [i,{x,z,turn,scale}] of turfPockets.entries()){
  decorGroup="garden-"+i;const dx=Math.cos(turn),dz=Math.sin(turn);
  for(let n=0;n<4;n++){
   const along=(n-1.5)*.37*scale,side=(rnd()-.5)*.32;
   const p=v(x+dx*along-dz*side,groundY+.082+COURTYARD_FLOOR-.023,z+dz*along+dx*side);
   const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),turn+.6*rnd());
   item(pebble,stone,p,v((.23+.07*rnd())*scale,.079+.045*rnd(),.135+.09*rnd()),q,choose([0x9f8b74,0xb5a391,0xa29a8a,0x907d6e]));
  }
  for(const d of [-.40,.11,.51]){
   const x1=x+dx*d*scale-dz*.22,z1=z+dz*d*scale+dx*.22;
   // Leaf-only clumps share existing veined foliage assets, with shorter
   // stems and asymmetrical leaf posture; not a new asset pack.
   for(let i=0;i<8;i++){
    const a=i*2.399+rnd()*.28,l=(.11+rnd()*.12)*scale,tilt=.45+rnd()*.87;
    const dir=v(Math.cos(a)*Math.sin(tilt),Math.cos(tilt),Math.sin(a)*Math.sin(tilt));
    const q=new T.Quaternion().setFromUnitVectors(v(0,1,0),dir).multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),a));
    item(leaf,leafMat,v(x1,groundY+COURTYARD_FLOOR+.004,z1),v(l*.57,l,l*.78),q,choose(leafColors));
   }
  }
 }
 // Low secondary oak seat on the right-front grass pocket, parallel to
 // its elongated stone/plant bed. It is lower than the house step, and
 // deliberately removed from both the guide and door approach corridors.
 const rest={x:6.45,z:6.35,turn:0},restQ=new T.Quaternion().setFromAxisAngle(v(0,1,0),rest.turn);
 function restPart(mat:T.Material,dx:number,y:number,dz:number,w:number,h:number,d:number,color?:number){
  const pos=v(dx,0,dz).applyQuaternion(restQ).add(v(rest.x,groundY+y+COURTYARD_FLOOR-.023,rest.z));
  item(box,mat,pos,v(w,h,d),restQ,color);
 }
 decorGroup="seat";
 for(let k=0;k<3;k++)restPart(oak,0,.32,(k-1)*.135,1.28,.075,.122,choose([0xa97e55,0xb68b64,0xb88e66,0xaa805a]));
 for(const dx of [-.46,.46])restPart(border,dx,.16,0,.145,.27,.36);

 // Three small warm bollards, paired with painted light pools only.
 // No new light sources/shadow-map passes or render-loop work.
 const lampPositions=[[-9.5,1.65],[8.5,-4.8],[9.0,2.95]] as const;
 for(const [i,[x,z]] of lampPositions.entries()){
  decorGroup="lamp-"+i;item(cylinder,steel,v(x,groundY+.092,z),v(.114,.085,.114));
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
  mesh.name=b.mat.name;
  // The courtyard furniture/planters are static. Cast onto the scene's
  // existing, cached key shadow map: no new light or per-frame pass.
  mesh.castShadow=true;mesh.receiveShadow=b.receive;
  mesh.raycast=()=>{};mesh.computeBoundingSphere();root.add(mesh);
 }
 const glowMap=radialTexture("Courtyard · warm inverse-distance lamp falloff",64,"glow");
 const contactMap=radialTexture("Courtyard · soft contact penumbra",48,"contact");
 const poolGeo=track(new T.PlaneGeometry(1,1));
 const glow=new T.MeshBasicMaterial({name:"Courtyard · amber spill",map:glowMap,color:0xffbe73,transparent:true,depthWrite:false,opacity:.31,toneMapped:false,blending:T.AdditiveBlending});
 const contact=new T.MeshBasicMaterial({name:"Courtyard · soft foot contact",map:contactMap,color:0x493a39,transparent:true,depthWrite:false,opacity:.50});
 const longShadow=new T.MeshBasicMaterial({name:"Courtyard · sunset penumbra",map:contactMap,color:0x66504d,transparent:true,depthWrite:false,opacity:.23});
 mats.add(glow);mats.add(contact);mats.add(longShadow);
 for(const mat of [glow,contact,longShadow])ground.haze.apply(mat,"spill");
 // One batched transparent plane set per effect, not a draw per light or
 // contact shadow. These are already-grounded static lighting accents.
 const poolData=new Map<T.Material,T.Matrix4[]>();
 function pool(mat:T.Material,x:number,z:number,w:number,d:number,angle=0,height=COURTYARD_FLOOR) {
  let matrices=poolData.get(mat);if(!matrices){matrices=[];poolData.set(mat,matrices)}
  if(audit&&mat===contact)contactCenters.push({x,z,w,d,angle});
  const q=new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2).multiply(new T.Quaternion().setFromAxisAngle(v(0,0,1),angle));
  matrices.push(new T.Matrix4().compose(v(x,groundY+height+.002,z),q,v(w,d,1)));
 }
 for(const [x,z] of lampPositions){pool(glow,x,z,1.65,1.65);pool(contact,x,z,.35,.35);}
 for(const [x,z,w,d,yaw] of [[bx,bz,2.1,.95,benchYaw],[cx,cz,2.1,.62,bikeYaw],[lowPlanter.x,lowPlanter.z,2.35,1.08,0],[tallPlanter.x,tallPlanter.z,2.25,1.1,0]]){
  pool(contact,x,z,w,d,yaw);
  pool(longShadow,x+.35,z-.39,w*1.24,d*1.46,.64+yaw);
 }
 // Tighter shadows directly under the four bench legs and tyre contacts
 // keep the existing furniture from looking like floating primitives.
 for(const x of [bx-.73,bx+.73])for(const z of [bz-.22,bz+.22]){const [px,pz]=rotateGround(x,z,bx,bz,benchYaw);pool(contact,px,pz,.24,.24);}
 for(const x of [cx-.65,cx+.65]){const [px,pz]=rotateGround(x,cz,cx,cz,bikeYaw);pool(contact,px,pz,.31,.19,bikeYaw);}
 for(const [x,z,r] of pots)pool(contact,x,z,r*3,r*3);
 // A slightly broader, soft shadow under each garden bed and low
 // oak seat grounds them on the grass plane instead of the paving height.
 for(const {x,z,turn,scale} of turfPockets)pool(contact,x,z,1.85*scale,.82*scale,turn,COURTYARD_FLOOR);
 pool(contact,rest.x,rest.z,1.65,.73,rest.turn,COURTYARD_FLOOR);
 for(const [mat,matrices] of poolData){
  const batch=new T.InstancedMesh(poolGeo,mat,matrices.length);matrices.forEach((m,i)=>batch.setMatrixAt(i,m));
  batch.name=mat.name;batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.raycast=()=>{};batch.renderOrder=mat===glow?3:2;root.add(batch);
 }
 let disposed=false;
 return {
  root,
  applyGroundAir(material:T.MeshBasicMaterial){ground.haze.apply(material,"underlay")},
  setTheme(dark:boolean){ground.haze.setTheme(dark);glass.emissiveIntensity=dark?.75:.43;glow.opacity=dark?.11:.08;contact.opacity=dark?.42:.29;longShadow.opacity=dark?.09:.06},
  dispose(){if(disposed)return;disposed=true;root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});ground.dispose();root.removeFromParent();root.clear();for(const g of geos)g.dispose();for(const m of mats)m.dispose();glowMap.dispose();contactMap.dispose();oakMaps.albedo.dispose();oakMaps.micro.dispose();leafMap.dispose()},
 };
}
