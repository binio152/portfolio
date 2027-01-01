import * as T from "three";

/** Lift the authored finishes only in the experimental sunset mode.
 * Preserve albedo maps, authored graphics, glass and every device display;
 * use restrained linear RGB gains rather than replacing material palettes.
 * Reapply from the stored baseline so toggling theme cannot accumulate.
 */
export function sunsetFinishes(root:T.Object3D) {
 const gains:Record<string,readonly [number,number,number]>={
  "01 · satin aged birch":[1.35,1.15,.94],
  "02 · layered timber edge":[1.18,1.04,.90],
  "03 · bluewhite aged plaster":[1.19,1.10,1.01],
  "04 · slate painted metal":[1.18,1.09,1.04],
  "05 · graphite edging":[1.20,1.11,1.08],
  "06 · brushed nickel":[1.16,1.11,1.08],
  "07 · stone pavers":[1.14,1.07,1.00],
  "Store · warm cream exterior plaster":[1.15,1.04,.93],
  "Store · dusty teal exterior enamel":[1.04,1.09,1.05],
  "Roof · pale cream enclosure trim":[1.18,1.12,.99],
  "Rooftop · matte maintenance deck":[1.37,1.29,1.23],
  "Side awning · muted chalk woven canvas":[1.23,1.15,.99],
  "BINIO Contact easel · warm timber":[1.18,1.09,.91],
 };
 const selected=new Map<T.MeshStandardMaterial,{base:T.Color;gain:T.Color}>();
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return;
  for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   if(!(mat instanceof T.MeshStandardMaterial)||selected.has(mat)||mat.transparent||mat.emissiveMap||mat.emissive.getHex()!==0)continue;
   const g=gains[mat.name];if(g)selected.set(mat,{base:mat.color.clone(),gain:new T.Color(...g)});
  }
 });
 return (sunset:boolean)=>{
  for(const [mat,{base,gain}] of selected){mat.color.copy(base);if(sunset)mat.color.multiply(gain)}
 };
}
