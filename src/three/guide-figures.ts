import * as T from "three";

/** Original figures share meshes by material, not by character. Separate
 * their existing disconnected vertex clusters spatially, then translate
 * every color/skin/shoe/accessory vertex together. Never recolor or replace
 * a character: red swaps positions with yellow, blue and green rebalance. */
export function rebalanceGuideFigures(root:T.Object3D){
 const target=[
  {xmin:-7.262,xmax:-6.7995,dx:4.445-(-7.03055),dy:1.70-4.2894,dz:.610}, // yellow -> Contact left
  {xmin:-6.7995,xmax:-6.081,dx:-5.54-(-6.4405),dy:4.366-4.2894,dz:0}, // blue -> guide right
  {xmin:4.076,xmax:4.579,dx:-6.58-4.3276,dy:4.366-1.6994,dz:-.610}, // red -> guide left
  {xmin:4.997,xmax:5.424,dx:5.095-5.2108,dy:1.70-1.6994,dz:0}, // green -> Contact right
 ] as const;
 const prefix=T.PropertyBinding.sanitizeNodeName("BINIO Original PixelRelief_");
 const meshes:T.Mesh[]=[];root.traverse(o=>{if(o instanceof T.Mesh&&(o.name.startsWith(prefix)||o.name.startsWith("BINIO Original PixelRelief_")))meshes.push(o)});
 const classifications=new Map<T.Mesh,number[]>(),counts=[0,0,0,0];
 // Authored model guard. If a later model completely changes topology,
 // preserve its original figures rather than partially moving some vertices.
 for(const mesh of meshes){
  const pos=mesh.geometry.getAttribute("position");if(!pos)return;
  const map:number[]=[];
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),id=target.findIndex(t=>x>=t.xmin&&x<=t.xmax);
   if(id<0)return;map.push(id);counts[id]++;
  }
  classifications.set(mesh,map);
 }
 if(meshes.length!==8||counts.some((n,i)=>n!==[1344,1344,1272,1080][i]))return;
 for(const [mesh,map] of classifications){
  const geo=mesh.geometry,pos=geo.getAttribute("position");
  for(let i=0;i<pos.count;i++){
   const t=target[map[i]];pos.setXYZ(i,pos.getX(i)+t.dx,pos.getY(i)+t.dy,pos.getZ(i)+t.dz);
  }
  pos.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
 }
 root.updateMatrixWorld(true);
 return counts;
}
