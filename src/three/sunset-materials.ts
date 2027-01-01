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
  "Billboard · restrained navy-teal housing":[1.12,1.045,.94],
  "Broadcast · enamel teal highlights":[1.09,1.02,.92],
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

/** Sunset is a sunlit exterior, not a night-club. Shell/trim emission
 * is selectively attenuated while the printed atlas and interactive
 * screens keep their own independent, readable screen treatment.
 * Excludes indoor warm diffusers, glass, and guide sign artwork.
 */
export function sunsetDeviceShells(root:T.Object3D) {
 const selected=new Map<T.MeshStandardMaterial,{base:number;factor:number}>();
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!(m instanceof T.MeshStandardMaterial)||selected.has(m)||m.emissive.getHex()===0||m.emissiveMap)continue;
   const name=m.name;
   const factor=/^(CustomLamp ·|19 · neutral ceiling light|Projector · frosted cyan)/.test(name)?0:/^(Machines · (?!original printed)|BYTE JUICE · (?!original selection|visible display LED)|Prize cabinet · (?!warm frosted)|Original left arcade · (?!powered static atlas))/.test(name)?0:
     /^(Billboard neon ·)/.test(name)?.31:/^(Signal Halo ·|Rooftop · cyan signal)/.test(name)?.42:undefined;
   if(factor!==undefined)selected.set(m,{base:m.emissiveIntensity,factor});
  }
 });
 return (sunset:boolean)=>{for(const [m,{base,factor}] of selected)m.emissiveIntensity=base*(sunset?factor:1)};
}
