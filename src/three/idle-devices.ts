import * as T from "three";
import {createSaturnHologram} from "./saturn-hologram";
import type {RoomAsset,ScreenSurface} from "./room-asset";

type Pulse={materials:T.MeshStandardMaterial[];base:number[];night:number;period:number;offset:number;point:T.Vector3;visible:boolean;amplitude:number};
type Display={surface:ScreenSurface;group:T.Group;marker:T.Mesh;tab:T.Mesh;visible:boolean};
/** Small local decorations only. The original GLB meshes, atlas, screen metadata,
 * bounds and picker remain authoritative. All clock work is driven through the
 * existing adaptive overview scheduler. No timers, textures, or new lights. */
export function createIdleDevices(room:RoomAsset,scene:T.Scene){
 const saturn=createSaturnHologram(room,scene);
 const plane=new T.PlaneGeometry(1,1),ring=new T.RingGeometry(.071,.082,24);
 const editorMaterial=new T.MeshBasicMaterial({color:0xffc4a0,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
 const statsMaterial=new T.MeshBasicMaterial({color:0x9df9e1,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
 const speakers=[0x54e6df,0xbba0ff].map(color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.85,depthWrite:false,toneMapped:false}));
 const direction=new T.Vector3(),sample=new T.Vector3(),basis=new T.Matrix4(),pulse:Pulse[]=[];
 const counts=new Map<T.Material,number>();
 room.root.traverse(o=>{if(o instanceof T.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])counts.set(m,(counts.get(m)??0)+1)});
 const targets=[
  ["PriorArtShelfLabelDetails",1,4100,.13,.23],
  ["DirectionalStationSignalStatus",1,3600,.61,.25],
  ["BillboardTourCyanStatus",1,5200,.36,.24],
  ["BillboardTourWarmStatus",1,6200,.81,.20],
  ["GamingWorkstationCyanStrip",2.6,5700,.12,.13],
  ["GamingWorkstationLilacStrip",2.8,5700,.58,.13],
 ] as const;
 for(const [name,night,period,offset,amplitude] of targets){
  const object=room.root.getObjectByName(name);if(!object)continue;
  const materials=new Set<T.MeshStandardMaterial>();
  object.traverse(o=>{if(o instanceof T.Mesh){
   const isolate=(m:T.Material)=>{
    if(!(m instanceof T.MeshStandardMaterial)||m.emissive.getHex()===0)return m;
    // Only duplicate materials actually shared with another authored mesh.
    // This avoids altering billboard, weather and other steady indicators.
    const actual=(counts.get(m)??0)>1?m.clone():m;materials.add(actual);return actual;
   };
   o.material=Array.isArray(o.material)?o.material.map(isolate):isolate(o.material);
  }});
  const list=[...materials],box=new T.Box3().setFromObject(object);
  if(list.length&&!box.isEmpty())pulse.push({materials:list,base:list.map(m=>m.emissiveIntensity),night,period,offset,point:box.getCenter(new T.Vector3()),visible:false,amplitude});
 }
 const display=(id:"experience"|"skills",material:T.MeshBasicMaterial):Display|undefined=>{
  const surface=room.screens.get(id);if(!surface)return;
  const group=new T.Group();group.name="idle_"+id;group.visible=false;
  group.position.copy(surface.center).addScaledVector(surface.normal,.004);
  group.quaternion.setFromRotationMatrix(basis.makeBasis(surface.right,surface.up,surface.normal));
  const marker=new T.Mesh(plane,material),tab=new T.Mesh(plane,material);
  group.add(marker,tab);scene.add(group);return{surface,group,marker,tab,visible:false};
 };
 const editor=display("experience",editorMaterial),stats=display("skills",statsMaterial);
 // Exact authored original lower speaker cones from build_store.py:
 // x=-.10,3.62; y=1.90; front glTF z=-2.026. Rings remain flush to cone.
 const speakerMeshes=[-.10,3.62].map((x,i)=>{
  const mesh=new T.Mesh(ring,speakers[i]);mesh.name="idle_speaker_"+i;
  mesh.position.set(x,1.90,-2.022);scene.add(mesh);return mesh;
 });
 const speakerVisible=[false,false];
 let elapsed=1300,dark=true,running=false;
 const resetPulse=()=>{for(const p of pulse)p.materials.forEach((m,i)=>m.emissiveIntensity=p.base[i]*(dark?p.night:1));};
 const updateVisibility=(camera:T.Camera,visible:(p:T.Vector3,epsilon?:number)=>boolean)=>{
  saturn?.updateVisibility(visible);
  camera.getWorldDirection(direction);
  for(const d of [editor,stats])if(d){
   const s=d.surface;sample.copy(s.center).addScaledVector(s.up,-.24*s.height);
   if(d===stats)sample.addScaledVector(s.right,-.28*s.width);
   d.visible=direction.dot(s.normal)<-.12&&visible(sample,.035);
  }
  for(const p of pulse)p.visible=visible(p.point,.23);
  for(let i=0;i<speakerMeshes.length;i++)speakerVisible[i]=direction.z<-.12&&visible(speakerMeshes[i].position,.04);
 };
 const anyVisible=()=>!!(saturn?.anyVisible()||editor?.visible||stats?.visible||pulse.some(p=>p.visible)||speakerVisible.some(Boolean));
 const setTheme=(value:boolean)=>{dark=value;resetPulse();};
 const pause=()=>{
  if(running){resetPulse();for(const m of speakers)m.opacity=.85;running=false;}
  if(editor)editor.group.visible=false;if(stats)stats.group.visible=false;
 };
 const tick=(dt:number)=>{
  elapsed+=Math.max(0,Math.min(dt,250));running=true;
  saturn?.tick(dt);
  const phase=(elapsed%8000)/8000,fade=T.MathUtils.smoothstep(phase,0,.055)*(1-T.MathUtils.smoothstep(phase,.945,1));
  if(editor){
   const {surface:s,marker,tab}=editor;editor.group.visible=editor.visible;
   // Original timeline occupies x=66..503 / y=225..318 of the 512×320 atlas.
   // The stationary mark in artwork is an edit mark; the amber line is playback.
   const x=(-.37+.84*phase)*s.width;
   marker.position.set(x,-.342*s.height,0);marker.scale.set(.012*s.width,.286*s.height,1);
   tab.position.set(x,-.196*s.height,0);tab.scale.set(.037*s.width,.027*s.height,1);editorMaterial.opacity=.88*fade;
  }
  if(stats){
   const {surface:s,marker,tab}=stats;stats.group.visible=stats.visible;
   // Six original chart bars, marker slides between authored bars without changing
   // any displayed values. Both displays use exactly the same 8s playback phase.
   const heights=[75,118,97,151,131,159],f=phase*5,i=Math.min(4,Math.floor(f)),k=f-i;
   const x=(35.5+(i+k)*38)/512-.5,y=.5-(270-T.MathUtils.lerp(heights[i],heights[i+1],k))/320;
   marker.position.set(x*s.width,y*s.height,0);marker.scale.set(.051*s.width,.027*s.height,1);
   tab.position.set(x*s.width,-.375*s.height,0);tab.scale.set(.022*s.width,.018*s.height,1);statsMaterial.opacity=.76*fade;
  }
  for(const p of pulse){
   const wave=.5+.5*Math.sin(2*Math.PI*(elapsed/p.period+p.offset));
   const factor=p.visible?1+p.amplitude*(2*wave-1):1;
   p.materials.forEach((m,i)=>m.emissiveIntensity=p.base[i]*(dark?p.night:1)*factor);
  }
  for(let i=0;i<speakers.length;i++)speakers[i].opacity=speakerVisible[i]?.85+.12*Math.sin(2*Math.PI*(elapsed/5700+i*.5)):.85;
 };
 const dispose=()=>{
  pause();saturn?.dispose();for(const d of [editor,stats])if(d)scene.remove(d.group);
  for(const mesh of speakerMeshes)scene.remove(mesh);
  plane.dispose();ring.dispose();editorMaterial.dispose();statsMaterial.dispose();speakers.forEach(m=>m.dispose());
  // Pulse materials are attached to room.root and released by RoomAsset.dispose.
 };
 return{updateVisibility,anyVisible,setTheme,pause,tick,dispose};
}
