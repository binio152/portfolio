import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {SCREEN_IDS,type ScreenId} from "./screen-types";
export type ScreenSurface={id:ScreenId;center:T.Vector3;right:T.Vector3;up:T.Vector3;normal:T.Vector3;
  width:number;height:number;view:T.Vector3;meshes:Set<T.Object3D>};
export type PracticalLight={kind:"guide"|"roof"|"interior"|"projector";position:T.Vector3;target:T.Vector3|null;color:T.Color;intensity:number;distance:number;sweepRadius?:number;periodMs?:number};
export type RoomAsset={root:T.Group;bounds:T.Box3;screens:Map<ScreenId,ScreenSurface>;pickMeshes:T.Mesh[];
  hitByMesh:Map<T.Object3D,ScreenId>;hitBounds:T.Box3[];guideMeshes:Set<T.Object3D>;
  roofRotor:T.Object3D|null;rotorOccluders:T.Mesh[];rotationPeriodMs:number;practicals:PracticalLight[];dispose():void};
/** The GLB owns all room geometry. No old procedural mesh, remote image, or
 * external buffer is loaded alongside it. Embedded textures keep glTF's
 * default color-space semantics (color sRGB, normal/roughness linear). */
function checkGLB(data:ArrayBuffer) {
  const v=new DataView(data);
  if(v.byteLength<20||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==v.byteLength)throw new Error("Invalid GLB");
  const n=v.getUint32(12,true);
  if(v.getUint32(16,true)!==0x4e4f534a||n>data.byteLength-20)throw new Error("Invalid GLB JSON");
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,n))) as {buffers?:{uri?:string}[];images?:{uri?:string}[]};
  if([...(doc.buffers??[]),...(doc.images??[])].some(x=>x.uri!==undefined))throw new Error("Room GLB must embed all resources");
}
function disposeTree(root:T.Object3D){
  const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>(),images=new Set<ImageBitmap>();
  root.traverse(o=>{
    if(o instanceof T.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)}
  });
  for(const m of materials){for(const v of Object.values(m)){if(v instanceof T.Texture)textures.add(v)}m.dispose()}
  textures.forEach(t=>{const image=t.image;if(typeof ImageBitmap!=="undefined"&&image instanceof ImageBitmap)images.add(image);t.dispose()});
  images.forEach(i=>i.close());geometries.forEach(g=>g.dispose());root.removeFromParent();root.clear();
}
export type RoomLoadProgress={phase:"download";loaded:number;total?:number}|{phase:"prepare"};
export async function loadRoom(url:string,signal:AbortSignal,onProgress:(progress:RoomLoadProgress)=>void=()=>{}):Promise<RoomAsset>{
  const resolved=new URL(url,location.href);
  if(resolved.origin!==location.origin)throw new Error("Room must be served locally");
  const res=await fetch(resolved,{signal,credentials:"same-origin"});
  if(!res.ok)throw new Error("Room unavailable");
  const max=12*1024*1024;
  if(Number(res.headers.get("content-length"))>max)throw new Error("Room asset exceeds budget");
  const total=Number(res.headers.get("content-length"));
  let data:ArrayBuffer;
  // A compressed response's Content-Length is wire bytes, not the decoded
  // stream size. In that case use honest indeterminate loading instead.
  if(res.body&&total>0&&total<=max&&!res.headers.get("content-encoding")){
    const reader=res.body.getReader(),bytes=new Uint8Array(total);let loaded=0,reported=-1;
    onProgress({phase:"download",loaded:0,total});
    try{for(;;){const {done,value}=await reader.read();if(done)break;
      if(loaded+value.byteLength>total)throw Error("Room response exceeds declared length");
      bytes.set(value,loaded);loaded+=value.byteLength;
      const bucket=Math.floor(loaded/total*20);if(bucket!==reported){reported=bucket;onProgress({phase:"download",loaded,total})}
    }if(loaded!==total)throw Error("Truncated room response");data=bytes.buffer;
    }finally{reader.releaseLock()}
  }else if(res.body){
    // Unknown/encoded lengths still report genuine decoded-byte activity,
    // never a percentage. Bound memory even if the server omits a length.
    const reader=res.body.getReader(),chunks:Uint8Array[]=[];let loaded=0,reported=0;
    onProgress({phase:"download",loaded:0});
    try{for(;;){const {done,value}=await reader.read();if(done)break;
      if(loaded+value.byteLength>max){await reader.cancel();throw Error("Room asset exceeds budget")}
      chunks.push(value);loaded+=value.byteLength;
      if(loaded-reported>=128*1024){reported=loaded;onProgress({phase:"download",loaded})}
    }const bytes=new Uint8Array(loaded);let offset=0;for(const part of chunks){bytes.set(part,offset);offset+=part.byteLength}data=bytes.buffer;
    }finally{reader.releaseLock()}
  }else{onProgress({phase:"download",loaded:0});data=await res.arrayBuffer()}
  if(data.byteLength>max)throw new Error("Room asset exceeds budget");
  checkGLB(data);signal.throwIfAborted();
  onProgress({phase:"prepare"});
  const gltf=await new GLTFLoader().parseAsync(data,"");
  const root=gltf.scene;
  try{
    signal.throwIfAborted();root.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3());
    if(bounds.isEmpty()||![size.x,size.y,size.z].every(n=>Number.isFinite(n)&&n>0&&n<100))throw Error("Invalid model bounds");
    const metric=(v:unknown,a:number,b:number,fallback:number)=>typeof v==="number"&&Number.isFinite(v)?T.MathUtils.clamp(v,a,b):fallback;
    const vector=(v:unknown,name:string)=>{if(!Array.isArray(v)||v.length!==3||!v.every(n=>typeof n==="number"&&Number.isFinite(n)))throw Error("Invalid screen vector "+name);return new T.Vector3(...v)};
    const screens=new Map<ScreenId,ScreenSurface>();
    for(const id of SCREEN_IDS){
      // Projects lives on the arcade display. The portrait monitor is decorative.
      const physical=id==="projects"?"arcade":id;
      const node=root.getObjectByName("screen_"+physical),viewNode=root.getObjectByName("view_"+physical);
      if(!node||!viewNode)throw Error("Missing authored screen "+id);
      const center=node.getWorldPosition(new T.Vector3()),right=vector(node.userData.right,id+" right"),up=vector(node.userData.up,id+" up"),normal=vector(node.userData.normal,id+" normal");
      const w=node.userData.width,h=node.userData.height;
      if(typeof w!=="number"||typeof h!=="number"||!Number.isFinite(w)||!Number.isFinite(h)||w<.05||h<.05||w>10||h>10||
        [right,up,normal].some(v=>Math.abs(v.length()-1)>.02)||Math.abs(right.dot(up))>.02||Math.abs(right.dot(normal))>.02||Math.abs(up.dot(normal))>.02||right.clone().cross(up).dot(normal)<.98)throw Error("Invalid screen frame "+id);
      const authored=viewNode.getWorldPosition(new T.Vector3()),distance=authored.distanceTo(center);
      if(!Number.isFinite(distance)||distance<.2||distance>20||authored.clone().sub(center).normalize().dot(normal)<.94)throw Error("Invalid screen sightline "+id);
      const view=center.clone().addScaledVector(normal,distance);
      const meshes=new Set<T.Object3D>();node.traverse(o=>{if(o instanceof T.Mesh)meshes.add(o)});
      if(!meshes.size)throw Error("Missing visible screen triangles "+id);
      screens.set(id,{id,center,right:right.normalize(),up:up.normalize(),normal:normal.normalize(),width:w,height:h,view,meshes});
    }
    const roofRotor=root.getObjectByName("rotating_rooftop_light")??null;
    const movingMeshes=new Set<T.Object3D>();roofRotor?.traverse(o=>movingMeshes.add(o));
    const pickMeshes:T.Mesh[]=[];
    root.traverse(o=>{
      if(!(o instanceof T.Mesh))return;
      const materials=Array.isArray(o.material)?o.material:[o.material];
      // Explicit artist-authored transparent glazing only. The surrounding
      // metal frame remains opaque, pickable and shadow-casting.
      const glazing=o.userData.ignorePicking===true&&materials.every(m=>m.transparent&&m.opacity<1);
      o.castShadow=!glazing&&!movingMeshes.has(o)&&o.userData.castShadow!==false;
      o.receiveShadow=!glazing&&o.userData.receiveShadow!==false;
      if(!glazing)pickMeshes.push(o);
    });
    // Orthographic screen size does not depend on camera distance. If an
    // authored sightline has foreground occlusion (e.g. a chair), push in
    // along the same normal until the actual display surface is clear.
    const clearanceRay=new T.Raycaster(),sample=new T.Vector3();
    for(const screen of screens.values()){
      const preferred=screen.view.distanceTo(screen.center);
      const candidates=[preferred,preferred*.72,preferred*.45,.65,.40].filter(d=>d>=.25&&d<=preferred).sort((a,b)=>b-a);
      for(const distance of candidates){
        let clear=true;
        for(const [u,v] of [[-.49,.49],[.49,.49],[-.49,-.49],[.49,-.49],[0,0]]){
          sample.copy(screen.center).addScaledVector(screen.right,u*screen.width).addScaledVector(screen.up,v*screen.height).addScaledVector(screen.normal,distance);
          clearanceRay.set(sample,screen.normal.clone().negate());clearanceRay.near=.025;clearanceRay.far=distance+.02;
          const hit=clearanceRay.intersectObjects(pickMeshes,false)[0];
          if(hit&&!screen.meshes.has(hit.object)&&hit.distance<distance-.012){clear=false;break}
        }
        if(clear){screen.view.copy(screen.center).addScaledVector(screen.normal,distance);break}
      }
    }
    const hitByMesh=new Map<T.Object3D,ScreenId>(),hitBounds:T.Box3[]=[],guideMeshes=new Set<T.Object3D>();
    for(const screen of screens.values()){
      const box=new T.Box3();
      for(const mesh of screen.meshes){if(pickMeshes.includes(mesh as T.Mesh)){hitByMesh.set(mesh,screen.id);box.union(new T.Box3().setFromObject(mesh))}}
      if(!box.isEmpty())hitBounds.push(box);
    }
    for(const id of SCREEN_IDS){
      const guide=root.getObjectByName("guide_"+id);if(!guide)continue;
      guide.traverse(o=>{if(o instanceof T.Mesh&&pickMeshes.includes(o)){hitByMesh.set(o,id);guideMeshes.add(o)}});
      const box=new T.Box3().setFromObject(guide);if(!box.isEmpty())hitBounds.push(box);
    }
    const rotorOccluders=pickMeshes.filter(o=>!movingMeshes.has(o));
    const rotationPeriodMs=metric(roofRotor?.userData.rotationPeriodSeconds,6,60,12)*1000;
    // Five small authored practicals maximum; no inferred lights if the
    // artist has not provided a fixture anchor. No shadow-map allocation.
    const practicals:PracticalLight[]=[];
    for(const [name,kind] of [["light_guide","guide"],["light_roof","roof"],["light_interior","interior"],["light_interior_shelf","interior"],["light_projector","projector"]] as const){
      const anchor=root.getObjectByName(name);
      if(!anchor)continue;
      const pos=anchor.getWorldPosition(new T.Vector3()),raw=anchor.userData;
      if(![pos.x,pos.y,pos.z].every(Number.isFinite))continue;
      const fallback=kind==="projector"?"#77ddff":kind==="roof"?"#9bdcff":kind==="guide"?"#e0f4ed":"#ffe6ce";
      const color=new T.Color(typeof raw.color==="string"&&/^#[0-9a-f]{6}$/i.test(raw.color)?raw.color:fallback);
      if(Array.isArray(raw.color)&&raw.color.length===3&&raw.color.every((n:unknown)=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=1))color.setRGB(raw.color[0],raw.color[1],raw.color[2],T.SRGBColorSpace);
      const validVector=(v:unknown):v is number[]=>Array.isArray(v)&&v.length===3&&v.every(n=>typeof n==="number"&&Number.isFinite(n));
      const direction=validVector(raw.direction)?new T.Vector3(raw.direction[0],raw.direction[1],raw.direction[2]):null;
      const aim=validVector(raw.target)?new T.Vector3(raw.target[0],raw.target[1],raw.target[2]):direction&&direction.lengthSq()>.001?pos.clone().add(direction.normalize()):null;
      const target=aim&&aim.distanceTo(pos)>.05?aim:null;
      if(kind==="projector"&&!target)continue;
      practicals.push({kind,position:pos,target,color,
        intensity:metric(raw.intensity,.3,10,kind==="interior"?5:3),distance:metric(raw.distance,.8,4,kind==="interior"?3:2),
        ...(kind==="projector"?{sweepRadius:metric(raw.sweepRadius,.05,.75,.4),periodMs:metric(raw.rotationPeriodSeconds,10,30,16)*1000}:{})});
    }
    let disposed=false;
    return{root,bounds,screens,pickMeshes,hitByMesh,hitBounds,guideMeshes,roofRotor,rotorOccluders,rotationPeriodMs,practicals,dispose(){if(!disposed){disposed=true;disposeTree(root)}}};
  }catch(e){disposeTree(root);throw e}
}
