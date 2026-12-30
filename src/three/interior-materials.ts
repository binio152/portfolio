import * as T from "three";

/** Small albedo lift for selected interior finishes; keep shared outdoor,
 * roof and device-screen material instances unchanged. */
export function refineInteriorMaterials(root:T.Object3D){
 const groups:readonly (readonly [string,number,string?])[]=[
  ["Surface / 01 · satin aged birch",1.10,"01 · satin aged birch"],
  ["Surface / 03 · bluewhite aged plaster",1.08,"03 · bluewhite aged plaster"],
  ["PriorArtStructuralJoinery",1.15],
  ["PriorArtMetalFittings",1.10],
  ["CuratedShelfSlateBooks",1.10],
  ["GamingDeskDarkTop",1.15],
  ["GamingDeskAngularSupports",1.10],
  ["GamingDeskGraphiteStorage",1.12],
  ["GamingDeskDrawerFaces",1.10],
  ["GamingChairSeatAndArms",1.10],
  ["GamingChairBucketShell",1.10],
  ["GamingChairBackPanel",1.08],
 ];
 const desired=new Map<T.Mesh,Map<T.Material,number>>();
 const counts=new Map<T.Material,number>();
 root.traverse(o=>{if(o instanceof T.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])counts.set(m,(counts.get(m)??0)+1)});
 for(const [name,gain,materialName] of groups){
  const node=root.getObjectByName(name)??root.getObjectByName(T.PropertyBinding.sanitizeNodeName(name));
  node?.traverse(o=>{
   if(!(o instanceof T.Mesh))return;
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if(!(m instanceof T.MeshStandardMaterial)||m.emissive.getHex()!==0||m.emissiveMap||materialName&&m.name!==materialName)continue;
    const selected=desired.get(o)??new Map<T.Material,number>();selected.set(m,gain);desired.set(o,selected);
   }
  });
 }
 const variants=new Map<T.Material,Map<number,T.Material>>();
 const replaced=new Map<T.Material,number>();
 for(const [mesh,selected] of desired){
  const lift=(m:T.Material)=>{
   const gain=selected.get(m);if(gain===undefined||!(m instanceof T.MeshStandardMaterial))return m;
   let byGain=variants.get(m);if(!byGain){byGain=new Map();variants.set(m,byGain)}
   let clone=byGain.get(gain);if(!clone){const material=m.clone();material.color.multiplyScalar(gain);byGain.set(gain,material);clone=material}
   replaced.set(m,(replaced.get(m)??0)+1);return clone;
  };
  mesh.material=Array.isArray(mesh.material)?mesh.material.map(lift):lift(mesh.material);
 }
 // Clones preserve map references. The original material itself can be
 // released only if no remaining mesh uses it (dispose doesn't free maps).
 for(const [m,n] of replaced)if(n===counts.get(m))m.dispose();
}
