import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
export const stationNames = ["focus_seoul","focus_desk","focus_wall"] as const;
export type RoomStation={point:T.Vector3;aim:T.Vector3;radius:number;yaw:number;pitch:number;zoom:number;distance:number|null};
export type RoomAsset = {root:T.Group;bounds:T.Box3;stations:RoomStation[];pickMeshes:T.Mesh[];dispose():void};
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
export async function loadRoom(url:string,signal:AbortSignal):Promise<RoomAsset>{
  const resolved=new URL(url,location.href);
  if(resolved.origin!==location.origin)throw new Error("Room must be served locally");
  const res=await fetch(resolved,{signal,credentials:"same-origin"});
  if(!res.ok)throw new Error("Room unavailable");
  const max=12*1024*1024;
  if(Number(res.headers.get("content-length"))>max)throw new Error("Room asset exceeds budget");
  const data=await res.arrayBuffer();
  if(data.byteLength>max)throw new Error("Room asset exceeds budget");
  checkGLB(data);signal.throwIfAborted();
  const gltf=await new GLTFLoader().parseAsync(data,"");
  const root=gltf.scene;
  try{
    signal.throwIfAborted();root.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3());
    if(bounds.isEmpty()||![size.x,size.y,size.z].every(n=>Number.isFinite(n)&&n>0&&n<100))throw Error("Invalid model bounds");
    const diagonal=size.length();
    const metric=(v:unknown,a:number,b:number,fallback:number)=>typeof v==="number"&&Number.isFinite(v)?T.MathUtils.clamp(v,a,b):fallback;
    const stations=stationNames.map(name=>{
      const node=root.getObjectByName(name);if(!node)throw Error("Missing model anchor "+name);
      const point=node.getWorldPosition(new T.Vector3());if(!bounds.containsPoint(point))throw Error("Anchor outside model "+name);
      const rawAim=root.getObjectByName(name.replace("focus_","aim_"))?.getWorldPosition(new T.Vector3());
      const aim=rawAim&&bounds.containsPoint(rawAim)?rawAim:point.clone();
      const cameraAnchor=root.getObjectByName(name.replace("focus_","view_"))?.getWorldPosition(new T.Vector3());
      const direction=cameraAnchor?.clone().sub(aim),distance=direction?.length()??0;
      const authored=direction&&Number.isFinite(distance)&&distance>diagonal*.05&&distance<diagonal*3;
      const yaw=authored?Math.atan2(direction.x,direction.z):.38;
      const pitch=authored?Math.atan2(direction.y,Math.hypot(direction.x,direction.z)):.27;
      return {point,aim,radius:metric(node.userData.focusRadius,diagonal*.018,diagonal*.20,diagonal*.075),
        yaw:metric(node.userData.viewYaw,-Math.PI*2,Math.PI*2,yaw),
        pitch:metric(node.userData.viewPitch,-.5,1.37,pitch),zoom:metric(node.userData.viewZoom,1.2,3.4,2.15),
        distance:authored?distance:null};

    });
    const pickMeshes:T.Mesh[]=[];
    root.traverse(o=>{
      if(!(o instanceof T.Mesh))return;
      const materials=Array.isArray(o.material)?o.material:[o.material];
      // Explicit artist-authored transparent glazing only. The surrounding
      // metal frame remains opaque, pickable and shadow-casting.
      const glazing=o.userData.ignorePicking===true&&materials.every(m=>m.transparent&&m.opacity<1);
      o.castShadow=!glazing&&o.userData.castShadow!==false;
      o.receiveShadow=!glazing&&o.userData.receiveShadow!==false;
      if(!glazing)pickMeshes.push(o);
    });
    let disposed=false;
    return{root,bounds,stations,pickMeshes,dispose(){if(!disposed){disposed=true;disposeTree(root)}}};
  }catch(e){disposeTree(root);throw e}
}
