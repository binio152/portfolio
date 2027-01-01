import * as T from "three";
import {createSaturnHologram} from "./saturn-hologram";
import type {RoomAsset,ScreenSurface} from "./room-asset";

type Pulse={materials:T.MeshStandardMaterial[];base:number[];night:number;period:number;offset:number;point:T.Vector3;visible:boolean;amplitude:number};
type Display={surface:ScreenSurface;group:T.Group;marker:T.Mesh;tab:T.Mesh;visible:boolean};
/** Small local decorations only. The original GLB meshes, atlas, screen metadata,
 * bounds and picker remain authoritative. All clock work is driven through the
 * existing adaptive overview scheduler. No timers, textures, or new lights. */
export function createIdleDevices(room:RoomAsset,scene:T.Scene,mobile=false){
 const saturn=createSaturnHologram(room,scene,mobile?1.35:2.85);
 const plane=new T.PlaneGeometry(1,1);
 const editorMaterial=new T.MeshBasicMaterial({color:0xffc4a0,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
 const speakers=[0,1].map(()=>new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,toneMapped:false}));
 const direction=new T.Vector3(),sample=new T.Vector3(),basis=new T.Matrix4(),pulse:Pulse[]=[];
 const counts=new Map<T.Material,number>();
 room.root.traverse(o=>{if(o instanceof T.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])counts.set(m,(counts.get(m)??0)+1)});
 const targets=[
  ["PriorArtShelfLabelDetails",.42,4100,.13,.23],
  ["DirectionalStationSignalStatus",.42,3600,.61,.25],
  ["BillboardTourCyanStatus",.42,5200,.36,.24],
  ["BillboardTourWarmStatus",.42,6200,.81,.20],
  ["GamingWorkstationCyanStrip",.58,5700,.12,.13],
  ["GamingWorkstationLilacStrip",.58,5700,.58,.13],
  ["DesktopPCChairCyanAccents",.58,5700,.12,.10],
  ["DesktopPCChairLilacAccents",.58,5700,.58,.10],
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
 const display=(id:"experience",material:T.MeshBasicMaterial):Display|undefined=>{
  const surface=room.screens.get(id);if(!surface)return;
  const group=new T.Group();group.name="idle_"+id;group.visible=false;
  group.position.copy(surface.center).addScaledVector(surface.normal,.004);
  group.quaternion.setFromRotationMatrix(basis.makeBasis(surface.right,surface.up,surface.normal));
  const marker=new T.Mesh(plane,material),tab=new T.Mesh(plane,material);
  group.add(marker,tab);scene.add(group);return{surface,group,marker,tab,visible:false};
 };
 const editor=display("experience",editorMaterial);
 // Static visual skill player. The real GLB screen remains the hit target.
 // No music or fabricated scores: the record and waveform are ambient decor.
 const skills=room.screens.get("skills");
 const skillCanvas=document.createElement("canvas");skillCanvas.width=512;skillCanvas.height=320;
 const ctx=skillCanvas.getContext("2d");
 const skillGroup=new T.Group(),recordGroup=new T.Group();
 const discGeo=new T.CircleGeometry(1,48),discMaterial=new T.MeshBasicMaterial({color:0x142931,toneMapped:false});
 const grooveGeo=new T.RingGeometry(.66,.69,48),grooveMat=new T.MeshBasicMaterial({color:0x577985,toneMapped:false});
 const labelGeo=new T.CircleGeometry(.47,32),labelMat=new T.MeshBasicMaterial({color:0x9dcccc,toneMapped:false});
 const recordDot=new T.Mesh(plane,new T.MeshBasicMaterial({color:0xcdf0e6,toneMapped:false}));
 const waveMat=new T.MeshBasicMaterial({color:0x8bd3d4,toneMapped:false}),waveBars:T.Mesh[]=[];
 let skillTexture:T.CanvasTexture|undefined,skillMaterial:T.MeshBasicMaterial|undefined,skillVisible=false;
 if(skills&&ctx){
  ctx.fillStyle="#10252f";ctx.fillRect(0,0,512,320);
  ctx.fillStyle="#8ecfd9";ctx.font="bold 18px sans-serif";ctx.fillText("SKILL PLAYER",16,26);
  for(let i=0;i<4;i++){ctx.fillStyle=i===0?"#8edbe5":"#255363";ctx.fillRect(16+i*122,40,114,25);ctx.fillStyle=i===0?"#10252f":"#c4e4e6";ctx.font="bold 15px monospace";ctx.fillText("0"+(i+1),62+i*122,58)}
  ctx.fillStyle="#1a3742";ctx.fillRect(16,80,480,174);ctx.strokeStyle="#45737e";ctx.strokeRect(16,80,480,174);
  ctx.fillStyle="#9ad6e0";ctx.font="bold 15px sans-serif";ctx.fillText("TRACK 01 / 04",222,112);
  ctx.fillStyle="#e2f4f6";ctx.font="bold 26px sans-serif";ctx.fillText("DATA & EXCEL",222,147);
  ctx.fillStyle="#b9d7de";ctx.font="18px sans-serif";ctx.fillText("Pivot · Sheets · Charts",222,183);
  ctx.fillStyle="#245560";ctx.fillRect(16,267,480,38);ctx.fillStyle="#c9eef0";ctx.font="bold 24px sans-serif";ctx.fillText("◀",34,294);ctx.fillText("▶",458,294);
  skillTexture=new T.CanvasTexture(skillCanvas);skillTexture.colorSpace=T.SRGBColorSpace;
  skillMaterial=new T.MeshBasicMaterial({map:skillTexture,toneMapped:false});
  const panel=new T.Mesh(plane,skillMaterial);panel.scale.set(skills.width,skills.height,1);
  skillGroup.name="idle_skills_player";skillGroup.position.copy(skills.center).addScaledVector(skills.normal,.004);
  skillGroup.quaternion.setFromRotationMatrix(basis.makeBasis(skills.right,skills.up,skills.normal));skillGroup.add(panel);
  const disc=new T.Mesh(discGeo,discMaterial);recordGroup.add(disc);
  for(const scale of [1,.88,.78]){const groove=new T.Mesh(grooveGeo,grooveMat);groove.scale.setScalar(scale);groove.position.z=.0008;recordGroup.add(groove)}
  const label=new T.Mesh(labelGeo,labelMat);label.position.z=.001;recordGroup.add(label);recordDot.position.set(.2,.17,.002);recordDot.scale.set(.3,.09,1);recordGroup.add(recordDot);
  const r=skills.height*.225;recordGroup.scale.set(r,r,r);recordGroup.position.set((110/512-.5)*skills.width,(.5-167/320)*skills.height,.0015);skillGroup.add(recordGroup);
  for(let i=0;i<12;i++){const bar=new T.Mesh(plane,waveMat);bar.position.set((.25+i*.044-.5)*skills.width,(.5-286/320)*skills.height,.002);bar.scale.set(.013*skills.width,(.024+.014*Math.sin(i*1.7))*skills.height,1);waveBars.push(bar);skillGroup.add(bar)}
  scene.add(skillGroup);
 } // Two RGB outer rims per authored speaker, single indexed buffer/mesh each.
 // Thin metal bezel in the GLB stays outside these outer colored bands.
 const makeSpeakerRings=()=>{
  const positions:number[]=[],indices:number[]=[],angles:number[]=[];
  for(const [cy,inner,outer,offset] of [[0,.086,.094,0],[.18,.048,.052,.15]]){
   const base=positions.length/3;
   for(let i=0;i<=24;i++){const t=i*Math.PI*2/24;for(const r of [inner,outer]){positions.push(r*Math.cos(t),cy+r*Math.sin(t),0);angles.push(i/24+offset)}}
   for(let i=0;i<24;i++){const a=base+2*i;indices.push(a,a+1,a+3,a,a+3,a+2)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);
  const colors=new T.Float32BufferAttribute(new Float32Array(angles.length*3),3);colors.setUsage(T.DynamicDrawUsage);geo.setAttribute("color",colors);
  return{geo,colors,angles};
 };
 const rings=[makeSpeakerRings(),makeSpeakerRings()];
 const speakerMeshes=[-.10,3.62].map((x,i)=>{
  const mesh=new T.Mesh(rings[i].geo,speakers[i]);mesh.name="idle_speaker_"+i;
  mesh.position.set(x,1.90,-2.020);scene.add(mesh);return mesh;
 });
 const cyan=new T.Color(0x54e6df),lilac=new T.Color(0xbba0ff),rgbSample=new T.Color();
 const paintSpeaker=(i:number,phase:number)=>{
  const {colors,angles}=rings[i];
  for(let n=0;n<angles.length;n++){
   const wave=.5+.5*Math.cos(2*Math.PI*(angles[n]-phase+i*.5));
   rgbSample.copy(cyan).lerp(lilac,wave).multiplyScalar(.62+.38*wave);
   colors.setXYZ(n,rgbSample.r,rgbSample.g,rgbSample.b);
  }
  colors.needsUpdate=true;
 };
 paintSpeaker(0,0);paintSpeaker(1,0);
 const speakerVisible=[false,false];
 // Authored local pivots contain only moving components; physical mast,
 // pedestal, condenser guard/hub and other roof/scene geometry stay fixed.
 const condensers=["CondenserFanMotionPivot","CondenserFanMotionPivotDuplicate"].map(n=>room.root.getObjectByName(n)).filter((o):o is T.Object3D=>!!o);
 const antenna=room.root.getObjectByName("OutwardReceiverYawMotionPivot");
 const fanProbes=condensers.map(o=>o.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,0,-.081)));
 const antennaProbes=[new T.Vector3(-3.75,6.85,-2.1),new T.Vector3(-4.07,6.48,-2.02)];
 let fanVisible=false,antennaVisible=false,fanElapsed=0,antennaElapsed=0;

 let elapsed=1300,dark=true,running=false;
 const resetPulse=()=>{for(const p of pulse)p.materials.forEach((m,i)=>m.emissiveIntensity=p.base[i]*(dark?p.night:1));};
 const updateMotionVisibility=(camera:T.Camera,visible:(p:T.Vector3,epsilon?:number)=>boolean)=>{
  saturn?.updateVisibility(visible);camera.getWorldDirection(direction);
  fanVisible=condensers.length>0&&direction.z>.10&&fanProbes.some(p=>visible(p,.18));
  antennaVisible=!!antenna&&antennaProbes.some(p=>visible(p,.28));
 };
 const updateVisibility=(camera:T.Camera,visible:(p:T.Vector3,epsilon?:number)=>boolean)=>{
  updateMotionVisibility(camera,visible);
  for(const d of [editor])if(d){
   const s=d.surface;sample.copy(s.center).addScaledVector(s.up,-.24*s.height);
   d.visible=direction.dot(s.normal)<-.12&&visible(sample,.035);
  }
  if(skills){sample.copy(skills.center);skillVisible=direction.dot(skills.normal)<-.12&&visible(sample,.035)}
  for(const p of pulse)p.visible=visible(p.point,.23);
  for(let i=0;i<speakerMeshes.length;i++)speakerVisible[i]=direction.z<-.12&&visible(speakerMeshes[i].position,.04);
 };
 const motionVisible=()=>!!(saturn?.anyVisible()||fanVisible||antennaVisible);
 const decorationVisible=()=>!!(editor?.visible||skillVisible||pulse.some(p=>p.visible)||speakerVisible.some(Boolean));
 const setTheme=(value:boolean)=>{dark=value;saturn?.setTheme(value);resetPulse();};
 const pause=()=>{
  if(running){resetPulse();for(let i=0;i<speakers.length;i++){speakers[i].opacity=.85;paintSpeaker(i,0)}running=false;}
  if(editor)editor.group.visible=false;
 };
 // The mechanical props use an independent, continuous phase clock. They
 // progress on every already-rendered orbit/zoom/flight frame; visibility
 // only determines whether a settled scene needs idle frames. Advancing
 // invisible transforms is cheap and prevents freezing/jumping on reveal.
 const tickMotion=(dt:number)=>{
  const step=Math.max(0,dt);fanElapsed=(fanElapsed+step)%5000;antennaElapsed=(antennaElapsed+step)%18000;
  condensers.forEach((fan,i)=>{fan.rotation.z=(fanElapsed*Math.PI*2/5000+i*.65)%(Math.PI*2)});
  if(antenna)antenna.rotation.y=T.MathUtils.degToRad(10)*Math.sin(antennaElapsed*Math.PI*2/18000);
  saturn?.tick(dt);
 };
 const tick=(dt:number)=>{
  const step=Math.max(0,Math.min(dt,250));elapsed+=step;running=true;
  const phase=(elapsed%8000)/8000,fade=T.MathUtils.smoothstep(phase,0,.055)*(1-T.MathUtils.smoothstep(phase,.945,1));
  if(editor){
   const {surface:s,marker,tab}=editor;editor.group.visible=editor.visible;
   // Original timeline occupies x=66..503 / y=225..318 of the 512×320 atlas.
   // The stationary mark in artwork is an edit mark; the amber line is playback.
   const x=(-.37+.84*phase)*s.width;
   marker.position.set(x,-.342*s.height,0);marker.scale.set(.012*s.width,.286*s.height,1);
   tab.position.set(x,-.196*s.height,0);tab.scale.set(.037*s.width,.027*s.height,1);editorMaterial.opacity=.88*fade;
  }
  if(skillVisible&&skills){
   recordGroup.rotation.z=elapsed*Math.PI*2/18000;
   for(let i=0;i<waveBars.length;i++)waveBars[i].scale.y=skills.height*(.026+.014*Math.sin(elapsed/620+i*1.35));
  }
  for(const p of pulse){
   const wave=.5+.5*Math.sin(2*Math.PI*(elapsed/p.period+p.offset));
   const factor=p.visible?1+p.amplitude*(2*wave-1):1;
   p.materials.forEach((m,i)=>m.emissiveIntensity=p.base[i]*(dark?p.night:1)*factor);
  }
  for(let i=0;i<speakers.length;i++){speakers[i].opacity=speakerVisible[i]?.85+.12*Math.sin(2*Math.PI*(elapsed/5700+i*.5)):.85;if(speakerVisible[i])paintSpeaker(i,(elapsed%5700)/5700)}
 };
 const dispose=()=>{
  pause();saturn?.dispose();if(editor)scene.remove(editor.group);scene.remove(skillGroup);skillTexture?.dispose();skillMaterial?.dispose();discGeo.dispose();discMaterial.dispose();grooveGeo.dispose();grooveMat.dispose();labelGeo.dispose();labelMat.dispose();(recordDot.material as T.Material).dispose();waveMat.dispose();
  for(const mesh of speakerMeshes)scene.remove(mesh);
  plane.dispose();rings.forEach(r=>r.geo.dispose());editorMaterial.dispose();speakers.forEach(m=>m.dispose());
  // Pulse materials are attached to room.root and released by RoomAsset.dispose.
 };
 return{updateVisibility,updateMotionVisibility,motionVisible,decorationVisible,setTheme,pause,tickMotion,tick,dispose};
}
