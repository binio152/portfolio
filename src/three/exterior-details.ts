import * as T from "three";
import type {RoomAsset} from "./room-asset";
import {rebalanceGuideFigures} from "./guide-figures";

/** Rendering-only replacements for the two machine sidewalks and the existing
 * pole's two lamps. No authored screen or guide hitbox is moved; the four
 * original decorative figures rebalance independently. Both sidewalks use the actual right-side stone material. */
export function refineExteriorDetails(asset:RoomAsset,scene:T.Scene,groundY:number){
 const root=new T.Group();root.name="BINIO continuous machine sidewalks and guide practicals";scene.add(root);
 const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>();
 const find=(name:string)=>asset.root.getObjectByName(name)??asset.root.getObjectByName(T.PropertyBinding.sanitizeNodeName(name));
 const hide=(name:string)=>{
  const node=find(name);if(!node)return;
  node.visible=false;node.traverse(o=>{
   if(o instanceof T.Mesh){
    const i=asset.pickMeshes.indexOf(o);if(i>=0)asset.pickMeshes.splice(i,1);
    const j=asset.rotorOccluders.indexOf(o);if(j>=0)asset.rotorOccluders.splice(j,1);
   }
  });
 };
 const source=asset.root.getObjectByName("MachinesExteriorPaving");
 if(source instanceof T.Mesh){
  const paving=Array.isArray(source.material)?source.material[0]:source.material;
  for(const name of ["MachinesExteriorPaving","LeftPrizeCabinet_pad","LeftPrizeCabinet_paver","LeftArcadePair_slate","LeftArcadePair_paving"])hide(name);
  // The left machines originally sit on a 0.25m pad. Lift only their
  // decorative bodies by the difference to the existing right platform.
  // No named content plane, screen guide or authored camera is adjusted.
  for(const o of asset.root.children)if((o.name.startsWith("LeftPrizeCabinet_")&&!/_(pad|paver)$/.test(o.name))||(o.name.startsWith("LeftArcadePair_")&&!/_(slate|paving)$/.test(o.name)))o.position.y+=.077;
  asset.root.updateMatrixWorld(true);
  const left=4.58,right=5.62,z0=-3.43,z1=2.70,rows=13,cols=2;
  const stepX=(right-left)/cols,stepZ=(z1-z0)/rows;
  const baseGeo=new T.BoxGeometry(right-left,.12,z1-z0);geometries.add(baseGeo);
  const bed=new T.MeshStandardMaterial({color:0x515c60,roughness:.96});materials.add(bed);
  for(const sign of [-1,1]){
   const base=new T.Mesh(baseGeo,bed);base.position.set(sign*(left+right)/2,.205,(z0+z1)/2);base.receiveShadow=true;root.add(base);
  }
  const tileGeo=new T.BoxGeometry(stepX-.018,.074,stepZ-.018);geometries.add(tileGeo);
  // Same normalized stone sampling as the authored 0.4 x 0.47 tiles.
  const uv=tileGeo.getAttribute("uv");for(let i=0;i<uv.count;i++)uv.setXY(i,2.6984+uv.getX(i)*.24,-.0784+uv.getY(i)*.226);
  const tiles=new T.InstancedMesh(tileGeo,paving,rows*cols*2);tiles.name="Continuous matched stone pavers";
  const matrix=new T.Matrix4();let index=0;
  for(const sign of [-1,1])for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   matrix.makeTranslation(sign*(left+(c+.5)*stepX),.290,z0+(r+.5)*stepZ);tiles.setMatrixAt(index++,matrix);
  }
  tiles.receiveShadow=true;tiles.instanceMatrix.needsUpdate=true;root.add(tiles);
  // Two modest front landings, directly joined to the end of each
  // existing machine sidewalk. Step down to the original board-foot
  // height instead of shifting screens, signs, lamps or the camera.
  const top=.0877,bottom=top-.074,frontLeft=z1+3*stepZ,frontRight=z1+4*stepZ;
  function landingBed(name:string,x0:number,x1:number,near:number,far:number){
   const g=new T.BoxGeometry(x1-x0,bottom-groundY,far-near);geometries.add(g);
   const mesh=new T.Mesh(g,bed);mesh.name=name;mesh.position.set((x0+x1)/2,(bottom+groundY)/2,(near+far)/2);
   mesh.receiveShadow=true;root.add(mesh);
  }
  // The left pole's actual base is x -6.57..-5.55 / z 2.71..3.53.
  // Add just four columns and three rows, with the authored sidewalk grid.
  landingBed("Guide stone landing bed",-6.66,-left,z1,frontLeft);
  landingBed("Contact stone landing bed",left,right,z1,frontRight);
  // Inner corner begins AFTER the authored front edging (z=3.43).
  // No extra geometry inside the raised original plinth or front steps.
  landingBed("Contact stone corner bed",left-stepX,left,3.43,frontRight);
  const lowTiles=new T.InstancedMesh(tileGeo,paving,22);lowTiles.name="Matching guide and contact low pavers";
  let lowIndex=0;
  function lowTile(x:number,z:number){
   matrix.makeTranslation(x,top-.037,z);lowTiles.setMatrixAt(lowIndex++,matrix);
  }
  for(let c=0;c<4;c++)for(let r=0;r<3;r++)lowTile(-left-(c+.5)*stepX,z1+(r+.5)*stepZ);
  for(let c=0;c<2;c++)for(let r=0;r<4;r++)lowTile(left+(c+.5)*stepX,z1+(r+.5)*stepZ);
  for(let r=2;r<4;r++)lowTile(left-stepX/2,z1+(r+.5)*stepZ);
  lowTiles.receiveShadow=true;lowTiles.instanceMatrix.needsUpdate=true;root.add(lowTiles);
  // A short cut tile follows the same grout line at the inner corner.
  const cutDepth=z1+2*stepZ-3.43,cutGeo=new T.BoxGeometry(stepX-.018,.074,cutDepth-.018);geometries.add(cutGeo);
  const cutUV=cutGeo.getAttribute("uv");for(let i=0;i<cutUV.count;i++)cutUV.setXY(i,2.6984+cutUV.getX(i)*.24,-.0784+cutUV.getY(i)*.226*cutDepth/stepZ);
  const cut=new T.Mesh(cutGeo,paving);cut.name="Contact corner cut paver";cut.position.set(left-stepX/2,top-.037,3.43+cutDepth/2);cut.receiveShadow=true;root.add(cut);

 }
 // Larger round studio-style hanging shades, behind the existing figures.
 // Keep the authored metal pole and attachment hardware; only mask the tiny
 // original diffuser faces. The side/underside shells are self-contained.
 hide("BINIO Tall Guide Diffusers");
 // All five sign faces span about -7.53..-4.59, midpoint -6.06.
 // Shift the structural pole/mount/base and lamps together from -5.43.
 // Existing sign plates and semantic hit planes stay at their current positions.
 const guideOffset=-.63;
 for(const name of ["BINIO Tall Guide Pole And Mounts","BINIO Tall Guide Metal Trim","BINIO Tall Guide Diffusers"]){
  const support=find(name);if(support)support.position.x+=guideOffset;
 }
 asset.root.updateMatrixWorld(true);
 // Retire the original three small metal lamp housings and short beam.
 // Authored pole/base and sign clamps remain untouched. Filter only indexed
 // triangles fully inside the measured old component boxes; preserve all
 // vertices/materials and any central trunk that crosses those boxes.
 function discardHardware(name:string,boxes:readonly (readonly [number,number,number,number,number,number])[]){
  const mesh=find(name);if(!(mesh instanceof T.Mesh))return;
  const geo=mesh.geometry,pos=geo.getAttribute("position"),idx=geo.index;if(!idx)return;
  const kept:number[]=[],epsilon=.002;
  for(let i=0;i<idx.count;i+=3){
   const triangle=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)];
   const inside=boxes.some(([x0,x1,y0,y1,z0,z1])=>triangle.every(v=>pos.getX(v)>=x0-epsilon&&pos.getX(v)<=x1+epsilon&&pos.getY(v)>=y0-epsilon&&pos.getY(v)<=y1+epsilon&&pos.getZ(v)>=z0-epsilon&&pos.getZ(v)<=z1+epsilon));
   if(!inside)kept.push(...triangle);
  }
  if(kept.length>0&&kept.length<idx.count)geo.setIndex(kept);
 }
 discardHardware("BINIO Tall Guide Pole And Mounts",[
  [-5.938,-5.862,4.816,4.980,3.082,3.158],[-6.035,-5.765,4.644,4.825,2.980,3.260],
  [-5.468,-5.392,4.736,4.980,3.082,3.158],[-5.565,-5.295,4.552,4.747,2.980,3.260],
  [-4.998,-4.922,4.816,4.980,3.082,3.158],[-5.095,-4.825,4.644,4.825,2.980,3.260],
 ]);
 discardHardware("BINIO Tall Guide Metal Trim",[
  [-5.99,-4.87,4.916,5.036,3.010,3.230],[-6.015,-5.785,4.547,4.576,2.995,3.245],
  [-5.545,-5.315,4.455,4.484,2.995,3.245],[-5.075,-4.845,4.547,4.576,2.995,3.245],
 ]);
 // Remove just the retired cool roof saucer behind the antenna: the
 // authored mesh batches also contain unrelated working lamps.
 discardHardware("DirectionalLampFrames",[
  [-2.83,-2.57,5.215,5.285,-2.57,-2.33],
  [-2.7371,-2.6629,5.31,5.8,-2.489,-2.411],
  [-2.7353,-2.5847,5.7878,6.0622,-2.4889,-2.3911],
  [-2.6424,-2.2612,6.0165,6.1758,-2.4653,-2.2347],
  [-2.307,-2.253,6.055,6.09,-2.297,-2.243],
 ]);
 discardHardware("DirectionalLampEnamelShades",[[-2.52,-2.04,5.98,6.1,-2.47,-2.07]]);
 discardHardware("DirectionalLampBrushedDetails",[[-2.362,-2.198,6.065,6.105,-2.352,-2.188]]);
 hide("DirectionalLampCoolSaucer");
 rebalanceGuideFigures(asset.root);
 // One matching rear condenser beside the original. Reuse its authored
 // geometry/materials, including the same guarded moving fan. The exact
 // 1.32m left offset leaves the old conduits and door untouched.
 const condenserParts=["RearCondenserHousing","RearCondenserStaticFanAndMounts","RearCondenserDarkFanRecessAndSlots","RearCondenserFanGuard","CondenserFanMotionPivot"].map(find);
 if(condenserParts.every((part):part is T.Object3D=>!!part)){
  for(const original of condenserParts){
   const duplicate=original.clone(true);duplicate.name=original.name+"Duplicate";duplicate.position.x-=1.32;
   const rotating=original.name==="CondenserFanMotionPivot";
   duplicate.traverse(o=>{if(o instanceof T.Mesh){
    o.castShadow=!rotating&&o.castShadow;
    // Opaque rear fixture remains a real obstruction, but the rotor is
    // excluded from visibility rays so changing blades don't gate motion.
    asset.pickMeshes.push(o);if(!rotating)asset.rotorOccluders.push(o);
   }});
   asset.root.add(duplicate);
   if(rotating)original.traverse(o=>{if(o instanceof T.Mesh){
    o.castShadow=false;
    const i=asset.rotorOccluders.indexOf(o);if(i>=0)asset.rotorOccluders.splice(i,1);
   }});
  }
  asset.root.updateMatrixWorld(true);
 }
 const shade=new T.MeshStandardMaterial({color:0x293843,metalness:.5,roughness:.48});
 const trim=new T.MeshStandardMaterial({color:0x768691,metalness:.62,roughness:.44});
 const bulb=new T.MeshStandardMaterial({color:0xfff0f1,emissive:0xffabc1,emissiveIntensity:.86,roughness:.46});
 materials.add(shade);materials.add(trim);materials.add(bulb);
 // Small continuous support above the first guide plate, exactly at the
 // two original top figures' foot height (4.366). Both stand on the bar
 // instead of floating; shade mounts and plate face remain unobstructed.
 const figureLedgeGeo=new T.BoxGeometry(2.52,.082,.17);geometries.add(figureLedgeGeo);
 const figureLedge=new T.Mesh(figureLedgeGeo,shade);figureLedge.name="Guide figure support ledge";
 figureLedge.position.set(-6.10,4.325,3.385);root.add(figureLedge);

 // A single visible, full-width mounting beam centered on the 5 signs.
 const beamGeo=new T.BoxGeometry(2.94,.10,.15),hangerGeo=new T.CylinderGeometry(.037,.037,.12,12);
 geometries.add(beamGeo);geometries.add(hangerGeo);
 const beam=new T.Mesh(beamGeo,shade);beam.name="Full-width guide lamp crossbar";beam.position.set(-6.06,4.995,3.10);root.add(beam);
 const dome=new T.SphereGeometry(.275,24,10,0,Math.PI*2,0,Math.PI/2);
 const lens=new T.SphereGeometry(.261,24,10,0,Math.PI*2,Math.PI/2,Math.PI/2);
 const ring=new T.CylinderGeometry(.278,.278,.035,24);
 for(const g of [dome,lens,ring])geometries.add(g);
 const lamps:T.SpotLight[]=[];
 for(const x of [-6.06-1.17,-6.06+1.17]){
  const hanger=new T.Mesh(hangerGeo,trim);hanger.position.set(x,4.94,3.055);root.add(hanger);
  for(const [geo,mat,y] of [[dome,shade,4.66],[ring,trim,4.65],[lens,bulb,4.64]] as const){
   const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,3.055);root.add(mesh);
  }
  const light=new T.SpotLight(0xf58cb2,0,7.0,.81,.90,2);
  light.name="Guide shade · soft pink practical";light.position.set(x,4.43,3.055);
  light.target.position.set(x-.16,.15,3.6);root.add(light,light.target);lamps.push(light);
 }
 // Object-anchored light sources: the right cabinets share a single cyan
 // practical and the left three cabinets share one gentler accent. No
 // camera-dependent switching; pools stay at their actual source positions.
 const fixtureLights=[
  {light:new T.PointLight(0x70d6d4,0,4.2,2),position:new T.Vector3(5.72,.58,-1.63),night:6,day:1},
  {light:new T.PointLight(0xd0a5b3,0,3.6,2),position:new T.Vector3(-5.35,1.72,-1.2),night:9,day:1.5},
 ];
 for(const fixture of fixtureLights){fixture.light.position.copy(fixture.position);root.add(fixture.light)}
 // One 64px feather texture reused by six low-cost static world-space quads.
 // Ground is an unlit stage, so these represent soft bounced pools without
 // another shadow pass or expensive real-time GI. Depth testing allows the
 // opaque machines/sidewalks to occlude the stage correctly.
 const n=64,bytes=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2)),i=(y*n+x)*4;
  bytes[i]=bytes[i+1]=bytes[i+2]=255;bytes[i+3]=Math.round(255*(1-T.MathUtils.smoothstep(r,.08,.98)));
 }
 const texture=new T.DataTexture(bytes,n,n,T.RGBAFormat);texture.colorSpace=T.SRGBColorSpace;texture.magFilter=texture.minFilter=T.LinearFilter;texture.needsUpdate=true;
 const poolGeo=new T.PlaneGeometry(1,1);geometries.add(poolGeo);
 const pools:{mat:T.MeshBasicMaterial;opacity:number}[]=[];
 function pool(x:number,z:number,w:number,h:number,color:number,opacity:number,y=groundY+.002){
  const mat=new T.MeshBasicMaterial({map:texture,color,transparent:true,depthWrite:false,opacity:0,toneMapped:false});materials.add(mat);
  const mesh=new T.Mesh(poolGeo,mat);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);mesh.scale.set(w,h,1);mesh.renderOrder=-1.5;root.add(mesh);pools.push({mat,opacity});
 }
 // Wide soft areas, strongest near the lamps/cabinets. Background remains
 // charcoal-blue; avoid bright solid halves or a camera-locked wash.
 pool(-5.43+guideOffset,3.22,12.2*1.5,10.2*1.5,0xa85282,.54);
 pool(5.7,-1.65,13*1.5,12.4*1.5,0x347689,.48);
 pool(-5.62,-1.35,7.4*1.5,8*1.5,0x966b69,.19);
 // Small reflected pools at cabinet feet, on top of the new paving.
 pool(5.72,-1.63,2.1,2.75,0xabe2e3,.28,.329);
 pool(-5.70,-1.18,2.3,3.1,0xe9c8a9,.30,.329);
 pool(1.4,-2.5,9*1.5,6.4*1.5,0x334f6a,.20);
 // Street lamps light the actual slabs and cabinets; their subtler
 // warm-neutral bounced pools extend outward into the surrounding stage.
 pool(6.75,-1.98,11.4*1.5,12*1.5,0xc4ad92,.12);
 pool(-6.75,-1.98,11.4*1.5,12*1.5,0xc4ad92,.12);
 return{
  setTheme(dark:boolean){bulb.emissiveIntensity=dark?1.8:.72;for(const l of lamps)l.intensity=dark?72:8;for(const f of fixtureLights)f.light.intensity=dark?f.night:f.day;for(const p of pools)p.mat.opacity=dark?p.opacity:0},
  dispose(){root.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());texture.dispose();for(const l of lamps)l.dispose();for(const f of fixtureLights)f.light.dispose();root.clear()},
 };
}
