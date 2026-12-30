import * as T from "three";
import type {RoomAsset} from "./room-asset";
const labels=["ABOUT","EXPERIENCE","SKILLS","PROJECTS","CERTIFICATES"] as const;

/** Paint a pair of understated, slightly uneven brush accents directly on
 * each original enamel face, not a badge or additional icon. The label itself
 * remains exactly centered and the underlying sign artwork stays unchanged. */
function accents(ctx:CanvasRenderingContext2D,y:number,ink:string,row:number){
 ctx.save();ctx.strokeStyle=ink;ctx.lineWidth=3.2;ctx.globalAlpha=.68;ctx.lineCap="round";
 const vary=(row%3)*2;
 ctx.beginPath();
 ctx.moveTo(105,y+111);ctx.quadraticCurveTo(126,y+106-vary,149,y+112);
 ctx.moveTo(115,y+137);ctx.quadraticCurveTo(129,y+135+vary,144,y+141);
 ctx.moveTo(875,y+112);ctx.quadraticCurveTo(897,y+106+vary,919,y+111);
 ctx.moveTo(880,y+141);ctx.quadraticCurveTo(894,y+135-vary,909,y+137);
 ctx.stroke();ctx.restore();
}
type MapCanvas={canvas:HTMLCanvasElement;ctx:CanvasRenderingContext2D;map:T.Texture;release():void};
function editableMap(material:T.MeshStandardMaterial,width:number,height:number):MapCanvas|undefined{
 const map=material.map;if(!map)return;
 const original=map.image as ImageBitmap|HTMLImageElement|HTMLCanvasElement;
 if(!original||original.width!==width||original.height!==height)return;
 const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)return;
 try{ctx.drawImage(original,0,0)}catch{return}
 return{canvas,ctx,map,release(){
  map.image=canvas;map.needsUpdate=true;
  if(typeof ImageBitmap!=="undefined"&&original instanceof ImageBitmap)original.close();
  material.needsUpdate=true;
 }};
}
/** Fixed-English uppercase physical boards. UI/navigation labels remain
 * locale-aware. Retain authored geometry, face colors, UVs and hitboxes. */
export function refineGuideLabels(asset:RoomAsset,maxAnisotropy:number){
 const materials=new Set<T.MeshStandardMaterial>();
 for(const guide of asset.guideMeshes)if(guide instanceof T.Mesh)for(const mat of Array.isArray(guide.material)?guide.material:[guide.material])
  if(mat instanceof T.MeshStandardMaterial&&mat.map)materials.add(mat);
 for(const material of materials){
  if(material.name==="BINIO original high-contrast sign atlas"){
   const edit=editableMap(material,1024,1280);if(!edit)continue;
   const {ctx,map}=edit;
   const rgb=(x:number,y:number)=>{const data=ctx.getImageData(x,y,1,1).data;return "rgb("+data[0]+","+data[1]+","+data[2]+")"};
   ctx.font='bold 115px Arial, system-ui, sans-serif';ctx.textAlign="center";ctx.textBaseline="alphabetic";
   for(let row=0;row<5;row++){
    const label=labels[row],y=row*256,bg=rgb(500,y+15),ink=rgb(500,y+35);
    ctx.fillStyle=bg;ctx.fillRect(8,y+45,1008,165);accents(ctx,y,ink,row);
    const m=ctx.measureText(label),scale=Math.min(1,670/Math.max(1,m.width));
    const baseline=y+128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
    ctx.save();ctx.translate(512,baseline);ctx.scale(scale,1);ctx.fillStyle=ink;ctx.fillText(label,0,0);ctx.restore();
   }
   map.anisotropy=Math.max(1,Math.min(8,maxAnisotropy));edit.release();
  }else if(material.name==="BINIO original chalk contact board"){
   const edit=editableMap(material,512,640);if(!edit)continue;
   const {canvas,ctx,map}=edit;
   // Preserve the existing chalk texture, hand-drawn envelope, sparks and
   // underline. Sample its untouched lower slate to replace only the old
   // mixed-case text, then hand-letter uppercase at the same center.
   ctx.drawImage(canvas,10,520,492,100,10,335,492,142);
   ctx.font='bold italic 90px "Segoe Print","Comic Sans MS",Arial,sans-serif';
   ctx.fillStyle="#efeedf";ctx.textAlign="center";ctx.textBaseline="alphabetic";
   const m=ctx.measureText("CONTACT"),scale=Math.min(1,397/Math.max(1,m.width));
   ctx.save();ctx.translate(256,406+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
   ctx.scale(scale,1);ctx.fillText("CONTACT",0,0);ctx.restore();
   map.anisotropy=Math.max(1,Math.min(8,maxAnisotropy));edit.release();
  }
 }
}
