import * as T from "three";
import type {RoomAsset} from "./room-asset";

/** The authored atlas rows are ~10.7:1 but mounted on 4.2:1 plates.
 * Widen the typography in atlas space so letters have readable physical
 * proportions; retain icon/edge artwork, actual geometry, UVs and picking. */
export function refineGuideLabels(asset:RoomAsset,maxAnisotropy:number){
 const labels:[[number,string],[number,string],[number,string],[number,string],[number,string],[number,string]]=[
  [0,"About"],[1,"Experience"],[2,"Skills"],[3,"Projects"],[4,"Certificates"],[6,"Contact"]
 ];
 const materials=new Set<T.MeshStandardMaterial>();
 for(const guide of asset.guideMeshes)if(guide instanceof T.Mesh)for(const mat of Array.isArray(guide.material)?guide.material:[guide.material])
  if(mat instanceof T.MeshStandardMaterial&&mat.name==="Wayfinding · original seven-station device atlas"&&mat.map)materials.add(mat);
 if(materials.size!==1)return;
 const material=[...materials][0],map=material.map!;
 const original=map.image as ImageBitmap|HTMLImageElement|HTMLCanvasElement;
 if(!original||original.width!==1024||original.height!==672)return;
 // Repaint only the six pre-existing label interiors. Same-size texture,
 // same sampler/UVs and same mesh draw; original icons and badges are intact.
 const canvas=document.createElement("canvas");canvas.width=original.width;canvas.height=original.height;
 const ctx=canvas.getContext("2d");if(!ctx)return;
 try{ctx.drawImage(original,0,0)}catch{return}
 ctx.font='bold 62px Arial, sans-serif';ctx.textBaseline="alphabetic";
 for(const [row,label] of labels){
  const y=row*96;
  ctx.fillStyle="#253f4b";ctx.fillRect(128,y+17,750,65);
  const m=ctx.measureText(label),sx=Math.min(2.28,728/Math.max(1,m.width));
  const baseline=y+48+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  ctx.save();ctx.translate(136,baseline);ctx.scale(sx,1);ctx.fillStyle="#f5fbff";ctx.strokeStyle="#f5fbff";ctx.lineWidth=1.25;ctx.lineJoin="round";
  ctx.strokeText(label,0,0);ctx.fillText(label,0,0);ctx.restore();
 }
 // Keep existing Texture object and its glTF flipY/colour space/mip settings.
 // Release replaced CPU bitmap; this atlas has one material and one texture.
 map.image=canvas;map.anisotropy=Math.max(1,Math.min(8,maxAnisotropy));map.needsUpdate=true;
 if(typeof ImageBitmap!=="undefined"&&original instanceof ImageBitmap)original.close();
 // A low, neutral equivalent of illuminated printed lettering counters the
 // scene's red/cyan wash without erasing the physical plate shading.
 material.emissiveMap=map;material.emissive.setHex(0xeaf2f2);material.emissiveIntensity=.34;material.needsUpdate=true;
}
