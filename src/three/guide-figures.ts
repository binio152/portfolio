import * as T from "three";

/** Original figures are merged by material, not by character. Recover
 * whole authored connected components first, including split-normal/UV
 * vertices at the same coordinate. We never classify or move one end of a
 * triangle: old accessories extend slightly beyond their body silhouette. */
export function rebalanceGuideFigures(root:T.Object3D){
 const target=[
  {xmin:-7.262,xmax:-6.755,x:4.445,foot:1.70,z:4.00}, // yellow -> Contact left
  {xmin:-6.590,xmax:-6.075,x:-5.54,foot:4.366,z:3.39}, // blue -> guide right
  {xmin:4.076,xmax:4.579,x:-6.58,foot:4.366,z:3.39}, // red -> guide left
  {xmin:4.997,xmax:5.424,x:5.095,foot:1.70,z:4.00}, // green -> Contact right
 ] as const;
 const prefix=T.PropertyBinding.sanitizeNodeName("BINIO Original PixelRelief_");
 const meshes:T.Mesh[]=[];root.traverse(o=>{
  if(o instanceof T.Mesh&&(o.name.startsWith(prefix)||o.name.startsWith("BINIO Original PixelRelief_")))meshes.push(o);
 });
 const seenGeometries=new Set<T.BufferGeometry>(),counts=[0,0,0,0];
 const bounds=target.map(()=>new T.Box3().makeEmpty());
 const classify=new Map<T.Mesh,Int8Array>(),point=new T.Vector3();
 // Validate the complete model before mutating a single vertex. The four
 // spatial windows have real gaps: yellow reaches X=-6.760495, while blue
 // starts at -6.582665. Their accessories must remain with their owner.
 for(const mesh of meshes){
  const geo=mesh.geometry,pos=geo.getAttribute("position"),index=geo.index;
  if(!pos||!index||index.count%3||seenGeometries.has(geo))return;
  seenGeometries.add(geo);
  const parent=Int32Array.from({length:pos.count},(_,i)=>i);
  const find=(v:number)=>{while(parent[v]!==v){parent[v]=parent[parent[v]];v=parent[v]}return v};
  const unite=(a:number,b:number)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a};
  const positions=new Map<string,number>();
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z))return;
   const key=x.toFixed(5)+"/"+y.toFixed(5)+"/"+z.toFixed(5),previous=positions.get(key);
   if(previous!==undefined)unite(i,previous);else positions.set(key,i);
  }
  for(let i=0;i<index.count;i+=3){
   const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
   if(a<0||b<0||c<0||a>=pos.count||b>=pos.count||c>=pos.count)return;
   unite(a,b);unite(b,c);
  }
  const components=new Map<number,{indices:number[];box:T.Box3}>();
  for(let i=0;i<pos.count;i++){
   const k=find(i);let component=components.get(k);
   if(!component){component={indices:[],box:new T.Box3().makeEmpty()};components.set(k,component)}
   component.indices.push(i);component.box.expandByPoint(point.set(pos.getX(i),pos.getY(i),pos.getZ(i)));
  }
  const map=new Int8Array(pos.count).fill(-1);
  for(const component of components.values()){
   const {min,max}=component.box,id=target.findIndex(t=>min.x>=t.xmin&&max.x<=t.xmax);
   if(id<0)return; // topology changed or ambiguous ownership: leave intact
   for(const v of component.indices)map[v]=id;
   counts[id]+=component.indices.length;bounds[id].union(component.box);
  }
  // Explicit invariant: every indexed triangle maps to exactly one figure.
  for(let i=0;i<index.count;i+=3){
   const a=map[index.getX(i)],b=map[index.getX(i+1)],c=map[index.getX(i+2)];
   if(a<0||a!==b||b!==c)return;
  }
  classify.set(mesh,map);
 }
 if(meshes.length!==8||counts.some((n,i)=>n!==[1440,1248,1272,1080][i]))return;
 const moves=bounds.map((box,i)=>{
  const center=box.getCenter(new T.Vector3()),dest=target[i];
  return new T.Vector3(dest.x-center.x,dest.foot-box.min.y,dest.z-center.z);
 });
 for(const [mesh,map] of classify){
  const geo=mesh.geometry,pos=geo.getAttribute("position");
  for(let i=0;i<pos.count;i++){
   const t=moves[map[i]];pos.setXYZ(i,pos.getX(i)+t.x,pos.getY(i)+t.y,pos.getZ(i)+t.z);
  }
  pos.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
 }
 root.updateMatrixWorld(true);
 return counts;
}
