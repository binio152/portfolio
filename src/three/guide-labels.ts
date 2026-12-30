import * as T from "three";
import type {RoomAsset} from "./room-asset";
export type GuideLocale="vi"|"en"|"ko";
const names:Record<GuideLocale,readonly string[]>={
 vi:["GIỚI THIỆU","KINH NGHIỆM","KỸ NĂNG","DỰ ÁN","CHỨNG CHỈ"],
 en:["ABOUT","EXPERIENCE","SKILLS","PROJECTS","CERTIFICATES"],
 ko:["소개","경험","기술","프로젝트","자격증"],
};

/** Use the current five-row authored sign atlas, not the retired dark
 * seven-station atlas. Keep original background/edge artwork, UVs, meshes,
 * physical footprints and picking. Text stays optically centered within
 * each individual plate, with symmetric padding for either arrow direction. */
export function refineGuideLabels(asset:RoomAsset,maxAnisotropy:number){
 const materials=new Set<T.MeshStandardMaterial>();
 for(const guide of asset.guideMeshes)if(guide instanceof T.Mesh)for(const mat of Array.isArray(guide.material)?guide.material:[guide.material])
  if(mat instanceof T.MeshStandardMaterial&&mat.name==="BINIO original high-contrast sign atlas"&&mat.map)materials.add(mat);
 if(materials.size!==1)return;
 const material=[...materials][0],map=material.map!;
 const original=map.image as ImageBitmap|HTMLImageElement|HTMLCanvasElement;
 if(!original||original.width!==1024||original.height!==1280)return;
 const canvas=document.createElement("canvas");canvas.width=original.width;canvas.height=original.height;
 const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)return;
 try{ctx.drawImage(original,0,0)}catch{return}
 const rgb=(x:number,y:number)=>{const data=ctx.getImageData(x,y,1,1).data;return "rgb("+data[0]+","+data[1]+","+data[2]+")"};
 const colors:Array<{bg:string;ink:string}>=[];
 for(let row=0;row<5;row++)colors.push({bg:rgb(500,row*256+15),ink:rgb(500,row*256+35)});
 let last:GuideLocale|null=null;
 const redraw=(locale:GuideLocale)=>{
  if(locale===last)return;last=locale;
  ctx.font='bold 115px Arial, "Noto Sans KR", system-ui, sans-serif';
  ctx.textAlign="center";ctx.textBaseline="alphabetic";
  for(let row=0;row<5;row++){
   const label=names[locale][row],{bg,ink}=colors[row],y=row*256;
   // Remove the previous left-edge bars, which made arrow-shaped labels
   // appear off-center when the pole approached from one side. Keep the
   // original upper/lower rules and row color.
   ctx.fillStyle=bg;ctx.fillRect(8,y+45,1008,165);
   const m=ctx.measureText(label);
   const width=Math.min(1,650/Math.max(1,m.width));
   const baseline=y+128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
   ctx.save();ctx.translate(512,baseline);ctx.scale(width,1);ctx.fillStyle=ink;ctx.fillText(label,0,0);ctx.restore();
  }
  map.needsUpdate=true;
 };
 // Preserve the same texture object, color space, UVs, mipmaps and emissive
 // map. The separate wooden chalk Contact board already has centered
 // hand-lettered artwork and is intentionally preserved as authored.
 map.image=canvas;map.anisotropy=Math.max(1,Math.min(8,maxAnisotropy));map.needsUpdate=true;
 if(typeof ImageBitmap!=="undefined"&&original instanceof ImageBitmap)original.close();
 material.needsUpdate=true;
 return redraw;
}
