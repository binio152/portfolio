import * as T from "three";
import type {RoomAsset} from "./room-asset";
const labels=["ABOUT","EXPERIENCE","SKILLS","PROJECTS","CERTIFICATES"] as const;

/** Exact badge silhouettes from the existing seven-station GLB atlas:
 * profile, clapperboard, chip, image and certificate. A compact 1-bit mask
 * per original 92 x 68 crop, recolored to the current enamel ink. No new
 * textures or fonts, and no generic replacement symbols. */
const oldBadgeBits=[
 "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB////////////8AB/////////////wB//////////////A+AAAAAAAAAAAAD4OAAAAAAAAAAAAAOHAAAAAAAAAAAAABxwAAAAAAAAAAAAAc4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAAAAAAAAAAAAAO4AAAAAAAAAAAAADuAAAAAAP4AAAAAA7gAAAAAf/wAAAAAO4AAAAAf//AAAAADuAAAAAP//4AAAAA7gAAAAH8B/AAAAAO4AAAAD8AH4AAAADuAAAAB8AAfAAAAA7gAAAAeAADwAAAAO4AAAAPgAA+AAAADuAAAADwAAHgAAAA7gAAAB8AAB8AAAAO4AAAAeAAAPAAAADuAAAAHgAADwAAAA7gAAAB4AAA8AAAAO4AAAAeAAAPAAAADuAAAAHgAADwAAAA7gAAAB4AAA8AAAAO4AAAAfAAAfAAAADuAAAADwAAHgAAAA7gAAAA+AAD4AAAAO4AAAAHgAA8AAAADuAAAAB8AAfAAAAA7gAAAAPwAfgAAAAO4AAAAB/AfwAAAADuAAAAAP//4AAAAA7gAAAAB//8AAAAAO4AAAAB///wAAAADuAAAAD////gAAAA7gAAAD////+AAAAO4AAAD/4AD/4AAADuAAAD/gAAD/gAAA7gAAB/AAAAH8AAAO4AAA/AAAAAfgAADuAAAfgAAAAD8AAA7gAAPgAAAAAPgAAO4AADwAAAAAB4AADuAAB4AAAAAAPAAA7gAAeAAAAAADwAAO4AAPAAAAAAAeAADuAADwAAAAAAHgAA7gAA8AAAAAAB4AAO4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAAAAAAAAAAAAAO4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAAAAAAAAAAAAAOcAAAAAAAAAAAAAHHAAAAAAAAAAAAABw4AAAAAAAAAAAAA4PgAAAAAAAAAAAA+B//////////////AH/////////////AAf////////////AAAAAAAAAAAAAAAAA=",
 "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB////////////8AB/////////////wB//////////////A+AAAAAAAAAAAAD4OAAAAAAAAAAAAAOHAAAAAAAAAAAAABxwAAAAAAAAAAAAAc4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAAAAAAAAAAAAAO4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAAAAAAAAAAAAAO4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAAAAAAAAAAAAAO4AA/wf/g//B/4ADuAAP8D/4H/wP+AA7gAD/gf/A/+B/gAO4AA/8D/4H/wP4ADuAAP/g//B/+D+AA7gAD/8H/4P/wfgAO4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAAAAAAAAAAAAAO4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAA////////+AAO4AAf////////wADuAAP////////+AA7gADgAAAAAAADgAO4AA4AAAAAAAA4ADuAAOAAAAAAAAOAA7gADgAAAAAAADgAO4AA4AAAAAAAA4ADuAAOAAAAAAAAOAA7gADgAAAAAAADgAO4AA4AAAAAAAA4ADuAAOAAAAAAAAOAA7gADgAAAAAAADgAO4AA4f//////w4ADuAAOH//////8OAA7gADh///////DgAO4AA4AAAAAAAA4ADuAAOAAAAAAAAOAA7gADgAAAAAAADgAO4AA4AAAAAAAA4ADuAAOAAAAAAAAOAA7gADgAAAAAAADgAO4AA4AAAAAAAA4ADuAAOAAAAAAAAOAA7gADgAAAAAAADgAO4AA4AAAAAAAA4ADuAAOAAAAAAAAOAA7gAD/////////gAO4AAf////////wADuAAD////////4AA7gAAAAAAAAAAAAAOcAAAAAAAAAAAAAHHAAAAAAAAAAAAABw4AAAAAAAAAAAAA4PgAAAAAAAAAAAA+B//////////////AH/////////////AAf////////////AAAAAAAAAAAAAAAAA=",
 "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB////////////8AB/////////////wB//////////////A+AAAAAAAAAAAAD4OAAAAAAAAAAAAAOHAAAAAAAAAAAAABxwAP4AfwA/gB/AAc4AD+AH8AP4AfwADuAA/gB/AD+AH8AA7gAP4AfwA/gB/AAO4AD+AH8AP4AfwADuAA/gB/AD+AH8AA7gAP4AfwA/gB/AAO4AD+AH8AP4AfwADuAA/////////8AA7gAD////////8AAO4AB/////////gADuAA/////////8AA7gAP/////////AAO4AD/////////wADuAA/////////8AA7gAP/////////AAO4AD/////////wADuAA/////////8AA7gAP/////////AAO4AD/////////wADuAA//gAAAAP/8AA7gAP/4AAAAD//AAO4AD/+AAAAA//wADuAA//gAAAAP/8AA7gAP/4AAAAD//AAO4AD/+AAAAA//wADuAA//gAAAAP/8AA7gAP/4AAAAD//AAO4AD/+AAAAA//wADuAA//gAAAAP/8AA7gAP/4AAAAD//AAO4AD/+AAAAA//wADuAA//gAAAAP/8AA7gAP/4AAAAD//AAO4AD/+AAAAA//wADuAA//gAAAAP/8AA7gAP/////////AAO4AD/////////wADuAA/////////8AA7gAP/////////AAO4AD/////////wADuAA/////////8AA7gAP/////////AAO4AD/////////wADuAAf////////4AA7gAD////////8AAO4AD/////////wADuAA/gB/AD+AH8AA7gAP4AfwA/gB/AAO4AD+AH8AP4AfwADuAA/gB/AD+AH8AA7gAP4AfwA/gB/AAOcAD+AH8AP4AfwAHHAA/gB/AD+AH8ABw4AP4AfwA/gB/AA4PgAAAAAAAAAAAA+B//////////////AH/////////////AAf////////////AAAAAAAAAAAAAAAAA=",
 "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB////////////8AB/////////////wB//////////////A+AAAAAAAAAAAAD4OAAAAAAAAAAAAAOHAAAAAAAAAAAAABxwAAAAAAAAAAAAAc4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAAAAAAAAAAAAAO4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gB//////////4AO4Af/////////+ADuAH//////////gA7gBwAAAAAAAAA4AO4AcAAAAAAAAAOADuAHAAAAAAAAADgA7gBwAAAAAAAAA4AO4AcAAAAAAAAAOADuAHAAAAAAAAADgA7gBwAAAAAAAAA4AO4AcAAAAAAAAAOADuAHAAAAAAAAADgA7gBwAAAAAAAAA4AO4AcAAIAAAAAAOADuAHAAHAAAAAADgA7gBwAB4AAAAAA4AO4AcAA/AAAQAAOADuAHAAfwAAOAADgA7gBwAH+AAHwAA4AO4AcAD/wAD+AAOADuAHAB/+AB/wADgA7gBwAf/wA/+AA4AO4AcAP/+Af/wAOADuAHAH//wP/+ADgA7gBwD//8H//gA4AO4AcA///j//8AOADuAHAf//9///gDgA7gBwP//////8A4AO4AcD///////gOADuAHB///////8DgA7gBw////////g4AO4AcP///////8OADuAHH////////jgA7gBwAAAAAAAAA4AO4AcAAAAAAAAAOADuAHAAAAAAAAADgA7gB//////////4AO4Af/////////+ADuAH//////////gA7gAAAAAAAAAAAAAO4AAAAAAAAAAAAADuAAAAAAAAAAAAAA7gAAAAAAAAAAAAAO4AAAAAAAAAAAAADuAA/////////8AA7gAP/////////AAOcAD/////////wAHHAAAAAAAAAAAAABw4AAAAAAAAAAAAA4PgAAAAAAAAAAAA+B//////////////AH/////////////AAf////////////AAAAAAAAAAAAAAAAA=",
 "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB////////////8AB/////////////wB//////////////A+AAAAAAAAAAAAD4OAAAAAAAAAAAAAOHAAAAAAAAAAAAABxwAAAAAAAAAAAAAc4AAAH/////8AAADuAAAD//////gAAA7gAAB//////8AAAO4AAAcAAAAAHAAADuAAAHAAAAABwAAA7gAABwAAAAAcAAAO4AAAcAAAAAHAAADuAAAHAAAAABwAAA7gAABwAAAAAcAAAO4AAAcD///4HAAADuAAAHA///+BwAAA7gAABwP///gcAAAO4AAAcAAAAAHAAADuAAAHAAAAABwAAA7gAABwAAAAAcAAAO4AAAcAAAAAHAAADuAAAHAAAAABwAAA7gAABwAAAAAcAAAO4AAAcAAAAAHAAADuAAAHA///+BwAAA7gAABwP///gcAAAO4AAAcD///4HAAADuAAAHAAAAABwAAA7gAABwAAAAAcAAAO4AAAcAAAAAHAAADuAAAHAAAAABwAAA7gAABwAAAAAcAAAO4AAAcAAAAAHAAADuAAAHAAH4ABwAAA7gAABwAD/AAcAAAO4AAAcAD/8AHAAADuAAAHAA//ABwAAA7gAABwAf/4AcAAAO4AAAcAP//AHAAADuAAAHAD//wBwAAA7gAABwA//8AcAAAO4AAAcAP//AHAAADuAAAHAD//wBwAAA7gAABwA//8AcAAAO4AAAcAH/+AHAAADuAAAHAA//ABwAAA7gAABwAP/wAcAAAO4AAAcAD/8AHAAADuAAAHAB//ABwAAA7gAAB//////8AAAO4AAAP/////+AAADuAAAB//////AAAA7gAAAAAf/4AAAAAO4AAAAAP/+AAAAADuAAAAAD//gAAAAA7gAAAAA//4AAAAAOcAAAAAPx+AAAAAHHAAAAAD4PwAAAABw4AAAAB4A8AAAAA4PgAAAAcAHAAAAA+B//////////////AH/////////////AAf////////////AAAAAAAAAAAAAAAAA=",
] as const;
function drawSymbol(ctx:CanvasRenderingContext2D,row:number,x:number,y:number,ink:string){
 const bits=atob(oldBadgeBits[row]);
 const on=(index:number)=>(bits.charCodeAt(index>>3)&(1<<(7-index%8)))!==0;
 ctx.save();ctx.translate(x-46*.94,y-34*.94);ctx.scale(.94,.94);ctx.fillStyle=ink;
 for(let v=0;v<68;v++)for(let u=0;u<92;){
  if(!on(v*92+u)){u++;continue}const start=u;
  while(u<92&&on(v*92+u))u++;
  ctx.fillRect(start,v,u-start,1);
 }
 ctx.restore();
}
/** Fixed-English physical boards: the scene's labels stay like signage,
 * while locale-aware UI, screen content and navigation remain unchanged.
 * Keep the current atlas colors/rules and each mesh's geometry/UV/picking. */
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
 ctx.font='bold 115px Arial, system-ui, sans-serif';ctx.textAlign="center";ctx.textBaseline="alphabetic";
 for(let row=0;row<5;row++){
  const label=labels[row],y=row*256,bg=rgb(500,y+15),ink=rgb(500,y+35);
  ctx.fillStyle=bg;ctx.fillRect(8,y+45,1008,165);
  const m=ctx.measureText(label),scale=Math.min(1,580/Math.max(1,m.width)),textWidth=m.width*scale;
  // Entire label + symbol group has its center at 512, never offset toward
  // the pole or arrow tip. Keep safe equal margins for all board silhouettes.
  const groupWidth=textWidth+116,left=512-groupWidth/2;
  drawSymbol(ctx,row,left+43,y+128,ink);
  const baseline=y+128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  ctx.save();ctx.translate(left+116+textWidth/2,baseline);ctx.scale(scale,1);ctx.fillStyle=ink;ctx.fillText(label,0,0);ctx.restore();
 }
 map.image=canvas;map.anisotropy=Math.max(1,Math.min(8,maxAnisotropy));map.needsUpdate=true;
 if(typeof ImageBitmap!=="undefined"&&original instanceof ImageBitmap)original.close();
 // The separate A-frame already carries its centered English Contact
 // chalk artwork and hand-drawn envelope, unchanged.
 material.needsUpdate=true;
}
