import * as T from "three";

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
 // Chamfered paving perimeter with several broad, irregular outlines.
 // Artists' stone faces remain clean at the room's miniature scale.
 const stoneFaces=[
  [[-.50,-.34],[-.34,-.50],[.25,-.50],[.50,-.31],[.50,.30],[.34,.50],[-.28,.50],[-.50,.27]],
  [[-.50,-.22],[-.28,-.50],[.36,-.50],[.50,-.38],[.46,.20],[.27,.50],[-.32,.50],[-.50,.36]],
  [[-.50,-.31],[-.38,-.50],[.31,-.50],[.50,-.22],[.50,.35],[.18,.50],[-.35,.47],[-.50,.17]],
 ] as const;
 const flagstones=stoneFaces.map(points=>{
  const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:1,steps:1,bevelEnabled:false});
  geo.rotateX(-Math.PI/2);geo.translate(0,-.5,0);geo.computeVertexNormals();return track(geo);
 });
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
 const stone=standard("Courtyard · sand-grey pavers",0xffffff,.94);
 const grout=standard("Courtyard · grout bed",0x79716d,.97);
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

 // Four low independent extensions; their tops are ~0.062 above floor,
 // lower than every authored sidewalk, guide/easel base, and doorway step.
 // New stone shapes do not extend below the actual authored plinth.
 const tiles=[0xc3ad99,0xbaab9b,0xcbbbaf,0xb9a99b,0xbaada3,0xd2c1af,0xc7b3a3] as const;
 function paving(x0:number,x1:number,z0:number,z1:number,cols:number,rows:number) {
  const dx=(x1-x0)/cols,dz=(z1-z0)/rows;
  at(grout,(x0+x1)/2,.027,(z0+z1)/2,x1-x0,.040,z1-z0);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   item(choose(flagstones),stone,v(x0+(i+.5)*dx,groundY+.052,z0+(j+.5)*dz),
    v(dx-.016,.018,dz-.016),new T.Quaternion().setFromAxisAngle(v(0,1,0),rnd()>.5?Math.PI:0),choose(tiles));
  }
 }
 paving(-4.58,5.62,3.44,5.33,17,3); // front apron below existing contact sign
 paving(5.64,7.52,-3.40,5.33,3,15); // side seating, clear of device approach
 paving(-5.62,5.62,-4.76,-3.76,20,2); // compact rear edge
 paving(-6.70,-5.64,-3.40,1.91,2,10); // left strip stops before guide
 at(border,.52,.031,5.35,10.24,.048,.055);
 at(border,7.54,.031,.96,.055,.048,8.67);
 at(border,0,.031,-4.79,11.30,.048,.055);
 at(border,-6.73,.031,-.74,.055,.048,5.36);

 // Two restrained planting groups; soil and leaf layers stay under ~0.8m tall.
 const leafColors=[0x536839,0x69764a,0x7d8950,0x8d955a,0xa0a56b,0x8b7e47] as const;
 function planter(x:number,z:number,w:number,d:number,low=false) {
  const lift=low?-.085:0;
  at(border,x,.18+lift/2,z,w,.24+lift,d);
  at(soil,x,.307+lift,z,w-.14,.024,d-.14);
  // Fine stone rim around the soil, not a floating graphic.
  at(border,x,.31+lift,z-d/2+.035,w,.09,.07);
  at(border,x,.31+lift,z+d/2-.035,w,.09,.07);
  at(border,x-w/2+.035,.31+lift,z,.07,.09,d-.14);
  at(border,x+w/2-.035,.31+lift,z,.07,.09,d-.14);
  for(let n=0;n<5;n++) {
   const px=x-w*.37+n*w*.185+(rnd()-.5)*.07,pz=z+(rnd()-.5)*d*.54;
   const base=v(px,groundY+.32+lift,pz);
   for(let i=0;i<5;i++){
    const angle=i*Math.PI*2/5+n*.67+(rnd()-.5)*.30,tilt=.42+rnd()*.64,length=(low?.17:.23)+rnd()*(low?.10:.15);
    const dir=v(Math.cos(angle)*Math.sin(tilt),Math.cos(tilt),Math.sin(angle)*Math.sin(tilt));
    const tip=base.clone().addScaledVector(dir,.095);
    rod(stem,base,tip,.011);
    const q=new T.Quaternion().setFromUnitVectors(v(0,1,0),dir);
    q.multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),angle+.4));
    item(leaf,leafMat,tip,v(.16+rnd()*.08,length,.20),q,choose(leafColors));
   }
  }
 }
 planter(-2.45,4.88,1.5,.60,true);
 planter(6.64,-2.90,1.40,.64);
 // Small pots belonging to those two clusters, not more scattered scenery.
 function pot(x:number,z:number,r:number) {
  const geo=track(new T.CylinderGeometry(r,r*.73,.22,10));
  item(geo,terracotta,v(x,groundY+.17,z),v(1,1,1));
  item(cylinder,soil,v(x,groundY+.285,z),v(r*.87,.016,r*.87));
  for(let k=0;k<6;k++){
   const angle=k*Math.PI/3+.2,dir=v(.57*Math.cos(angle),.82,.57*Math.sin(angle)).normalize();
   item(leaf,leafMat,v(x,groundY+.29,z),v(.15,.30+rnd()*.08,.18),new T.Quaternion().setFromUnitVectors(v(0,1,0),dir),choose(leafColors));
  }
 }
 pot(-1.48,4.92,.155);pot(7.08,-2.37,.155);

 // Side seating lives forward of the right device planes (z<-.72).
 // Backrest is only .78 high, leaving the sign/display corridors clear.
 const bx=6.63,bz=.95;
 for(let i=0;i<4;i++)at(oak,bx-.21+i*.14,.455,bz,.12,.065,1.62,choose([0xa97e55,0xb68b64,0xb88e66,0xaa805a]));
 for(let i=0;i<3;i++)at(oak,bx+.28,.55+i*.095,bz,.065,.080,1.62,choose([0xb88e66,0xaa805a,0xb68b64]));
 for(const z of [bz-.62,bz+.62]) {
  for(const x of [bx-.22,bx+.21])at(steel,x,.245,z,.075,.37,.075);
  at(steel,bx+.31,.62,z,.07,.39,.07);
  at(steel,bx,.42,z,.54,.065,.065);
 }
 // A slim parked city bicycle, viewed broadside from the street. No ride
 // mechanics, user actions, animated wheels or added collision.
 const cx=6.82,cz=3.13, wheelR=.34, wheelY=groundY+.40;
 const wheelQ=new T.Quaternion().setFromAxisAngle(v(0,1,0),Math.PI/2);
 const back=v(cx,wheelY,cz-.57),front=v(cx,wheelY,cz+.57);
 for(const centre of [back,front]){
  item(ring,rubber,centre,v(wheelR,wheelR,wheelR),wheelQ);
  item(rimRing,alloy,centre,v(wheelR*.91,wheelR*.91,wheelR*.91),wheelQ);
  rod(steel,centre.clone().add(v(-.07,0,0)),centre.clone().add(v(.07,0,0)),.032);
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4;const outer=centre.clone().add(v(0,Math.sin(a)*wheelR*.9,Math.cos(a)*wheelR*.9));
   rod(alloy,centre,outer,.0038);
  }
 }
 const p=(y:number,z:number,x=0)=>v(cx+x,groundY+y,cz+z);
 const crank=p(.38,-.03),post=p(.79,-.29),head=p(.75,.39);
 for(const [a,b] of [[back,post],[back,crank],[crank,post],[crank,head],[post,head],[head,front]] as [T.Vector3,T.Vector3][])rod(bike,a,b,.023);
 rod(steel,post,p(.91,-.29),.020);at(seat,cx,.93,cz-.31,.13,.07,.24);
 rod(steel,head,p(.91,.34),.021);rod(steel,p(.91,.34,-.13),p(.91,.34,.13),.018);
 rod(steel,crank,crank.clone().add(v(.11,-.09,.07)),.013);
 at(rubber,cx+.12,.29,cz+.04,.09,.028,.12);
 rod(steel,crank,p(.08,-.17,.16),.013); // kickstand

 // Three small warm bollards, paired with painted light pools only.
 // No new light sources/shadow-map passes or render-loop work.
 const lampPositions=[[-.98,5.05],[7.18,4.76],[-2.48,-4.41]] as const;
 for(const [x,z] of lampPositions){
  item(cylinder,steel,v(x,groundY+.092,z),v(.11,.085,.11));
  item(cylinder,steel,v(x,groundY+.215,z),v(.065,.21,.065));
  item(cylinder,glass,v(x,groundY+.347,z),v(.081,.09,.081));
  item(cylinder,steel,v(x,groundY+.401,z),v(.10,.025,.10));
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
 const glow=new T.MeshBasicMaterial({name:"Courtyard · amber spill",map:feather,color:0xffca89,transparent:true,depthWrite:false,opacity:.31,toneMapped:false});
 const contact=new T.MeshBasicMaterial({name:"Courtyard · soft foot contact",map:feather,color:0x40362e,transparent:true,depthWrite:false,opacity:.31});
 mats.add(glow);mats.add(contact);
 function pool(mat:T.Material,x:number,z:number,w:number,d:number) {
  const mesh=new T.Mesh(poolGeo,mat);mesh.position.set(x,groundY+.064,z);
  mesh.rotation.x=-Math.PI/2;mesh.scale.set(w,d,1);mesh.raycast=()=>{};root.add(mesh);
 }
 for(const [x,z] of lampPositions)pool(glow,x,z,.95,.95);
 pool(contact,bx,bz,1.05,1.9);pool(contact,cx,cz,.53,1.93);
 pool(contact,-2.45,4.88,1.73,.82);pool(contact,6.64,-2.90,1.63,.86);
 let disposed=false;
 return {
  root,
  setTheme(dark:boolean){glass.emissiveIntensity=dark?1.9:.43;glow.opacity=dark?.38:.12;contact.opacity=dark?.28:.20},
  dispose(){if(disposed)return;disposed=true;root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});root.removeFromParent();root.clear();for(const g of geos)g.dispose();for(const m of mats)m.dispose();feather.dispose()},
 };
}
