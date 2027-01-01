// node --experimental-strip-types scripts/check-courtyard.mjs
// Geometry-level smoke test independent of a GPU. It cannot replace visual QA.
import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import {createCourtyard} from "../src/three/courtyard.ts";
import {sunsetSkyDirection} from "../src/three/sunset-sky.ts";
import {refineSunsetReceiver} from "../src/three/sunset-receiver.ts";
import {sunsetFinishes,sunsetDeviceShells} from "../src/three/sunset-materials.ts";
import {courtyardHazeAt} from "../src/three/courtyard-haze.ts";
import {courtyardInside,courtyardPerimeter,courtyardPavedPerimeter,courtyardPreviousPavedPerimeter} from "../src/three/courtyard-ground.ts";
import {createStreetLamp} from "../src/three/StreetLamp.ts";
import {refineExteriorDetails} from "../src/three/exterior-details.ts";
const v=(x,y,z)=>new T.Vector3(x,y,z);
const bytes=fs.readFileSync(new URL("../public/art/room.glb",import.meta.url));
const glb=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
const scene=new T.Scene(),room=new T.Group();
room.add(new T.Mesh(new T.BoxGeometry(9.16,.30,6.86),new T.MeshBasicMaterial()));
scene.add(room);
const originalBounds=new T.Box3().setFromObject(room);
const courtyard=createCourtyard(scene,-.018,true);
scene.updateMatrixWorld(true);
assert(originalBounds.equals(new T.Box3().setFromObject(room)),"court must not enlarge room bounds");
assert(courtyard.root.parent===scene,"court is a scene sibling");
assert(new T.Box3().setFromObject(courtyard.root).max.y<1.45,"keep decorative props low");
const props=[];
let objects=0,triangles=0,instances=0,lights=0,staticCasters=0;
courtyard.root.traverse(o=>{
 if(o instanceof T.Light)lights++;
 if(o instanceof T.Mesh){
  const count=o instanceof T.InstancedMesh?o.count:1;
  objects++;instances+=count;triangles+=count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  if(o.castShadow){staticCasters++;assert(o instanceof T.InstancedMesh&&!o.material.transparent,"only the static opaque props cast into the existing shadow map");}
  if(o instanceof T.InstancedMesh)props.push(o);else {assert.equal(o.castShadow,false);assert(new T.Box3().setFromObject(o).max.y<(o.name==="Courtyard · natural grass fringe"?.38:.25),"static ground surfaces must stay below all screens");}
 }
});
assert.equal(lights,0,"no new light/shadow passes");
assert(staticCasters>0&&staticCasters<=24,"cached key shadows for static courtyard props only");
assert(objects<=40&&triangles<=48000,"small static geometry budget");
const pick=new T.Raycaster(v(0,3,4.5),v(0,-1,0));
assert.equal(pick.intersectObject(courtyard.root,true).length,0,"all courtyard geometry must be decorative");

// Project centre and near-corner samples on each authored guide/display.
// Raycast against the geometry via prototype, deliberately bypassing the
// runtime no-op raycast, to check whether visible decor could hide a target.
const nodes=glb.nodes.filter(n=>/^(screen|guide)_/.test(n.name)&&n.extras?.center&&n.extras?.width);
assert(nodes.length>=12,"expected original device/guide surfaces");
const samples=nodes.flatMap(n=>{
 const e=n.extras,center=new T.Vector3(...e.center),right=new T.Vector3(...(e.right??[1,0,0])),up=new T.Vector3(...(e.up??[0,1,0])),normal=new T.Vector3(...e.normal);
 return [[0,0],[-.48,-.48],[.48,-.48],[-.48,.48],[.48,.48]].map(([a,b])=>[n.name,center.clone().addScaledVector(right,a*e.width).addScaledVector(up,b*e.height),normal]);
});
const ray=new T.Raycaster(),hits=[];
let checked=0;
function check(name,p,normal,dir,length){
 if(dir.dot(normal)<.001)return;
 checked++;
 ray.set(p.clone().addScaledVector(dir,length),dir.clone().negate());ray.near=.025;ray.far=length-.01;
 for(const mesh of props){
  hits.length=0;T.InstancedMesh.prototype.raycast.call(mesh,ray,hits);
  assert.equal(hits.length,0,`courtyard geometry blocked ${name} from direction ${dir.toArray()}`);
 }
}
for(let yaw=0;yaw<360;yaw+=2){
 const a=yaw*Math.PI/180;
 for(const pitch of [.08,.12,.16,.228,.515,1.0,1.37]){
  const dir=v(Math.sin(a)*Math.cos(pitch),Math.sin(pitch),Math.cos(a)*Math.cos(pitch));
  for(const [name,p,normal] of samples)check(name,p,normal,dir,60);
 }
}
for(const [name,p,normal] of samples)check(name,p,normal,normal,3);
// Keep the physical decor away from the authored interaction corridors.
// Exclusions extend outward from guide/contact and machine faces and doors.
const corridors=[
 ["front guide boards",-7.85,-4.20,3.44,10],
 ["front contact guide",3.85,5.75,3.46,10],
 ["right vending/arcade",5.30,12,-3.10,-.55],
 ["right entrance",4.09,12,-.55,2.50],
 ["rear door",-2.0,.05,-10,-2.85],
 ["left arcades",-12,-4.60,-1.70,.90],
];
let approachChecks=0;
for(const mesh of props.filter(m=>m.castShadow)){
 mesh.geometry.computeBoundingBox();
 const m=new T.Matrix4();
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,m);
  const b=mesh.geometry.boundingBox.clone().applyMatrix4(m).applyMatrix4(mesh.matrixWorld);
  for(const [name,x0,x1,z0,z1] of corridors){
   approachChecks++;
   assert(!(b.min.x<x1&&b.max.x>x0&&b.min.z<z1&&b.max.z>z0),`${mesh.name} intersected ${name} (${i})`);
  }
 }
}
const decoVisibility=[];
for(const mesh of props.filter(m=>m.castShadow)){
 const m=new T.Matrix4();
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,m);
  const b=mesh.geometry.boundingBox.clone().applyMatrix4(m).applyMatrix4(mesh.matrixWorld),center=b.getCenter(v(0,0,0));
  decoVisibility.push(courtyardHazeAt(center.x,center.z));
  assert(courtyardInside(center.x,center.z,.923),"decoration stays on visible paved surface");
 }
}
decoVisibility.sort((a,b)=>a-b);
assert(decoVisibility[0]>.90&&decoVisibility[Math.floor(decoVisibility.length*.5)]>.95,"all decorations clear before haze");
// Real geometry coverage, not simply an area inferred from a bounding box.
const stones=courtyard.root.getObjectByName("Courtyard · contiguous irregular flagstones");
const grout=courtyard.root.getObjectByName("Courtyard · connected grout bed");
assert(stones.userData.cells>=250&&stones.userData.cells<=360,"natural mix of human-scale differently sized stones");
const areas=stones.userData.cellAreas.slice().sort((a,b)=>a-b),q=t=>areas[Math.floor(t*(areas.length-1))];
const areaRatio=q(.90)/q(.10);
assert(areaRatio>3.5,"genuine variation between small and large slabs instead of a near-uniform tessellation");
assert(new Set(stones.userData.cellColors).size>60,"natural non-repeating warm stone colours");
assert(stones.userData.rimChips>8&&stones.userData.rimFragments>1&&stones.userData.rimFragments<30,"tasteful irregular edge chips and fragments");
let floorSamples=0,floorCovered=0,stoneCovered=0;
const vertical=new T.Raycaster();
for(let z=-13;z<13;z+=.38)for(let x=-21;x<21;x+=.38){
 if(!courtyardInside(x,z,.90))continue;
 floorSamples++;vertical.set(v(x,2,z),v(0,-1,0));
 const a=[],b=[];T.Mesh.prototype.raycast.call(stones,vertical,a);T.Mesh.prototype.raycast.call(grout,vertical,b);
 if(a.length)stoneCovered++;
 if(b.length)floorCovered++;
}
assert.equal(floorCovered,floorSamples,"continuous grout foundation throughout the oval");
assert(stoneCovered/floorSamples>.87,"stones occupy the broad connected area except seams");
// Reconstruct actual room AABB from glTF mesh accessor extrema and authored
// transforms. Replicate the untouched StoryScene desktop fit at 16:9.
const authoredBounds=new T.Box3();
function nodeBounds(i,parent=new T.Matrix4()){
 const n=glb.nodes[i],m=new T.Matrix4();
 if(n.matrix)m.fromArray(n.matrix);else m.compose(new T.Vector3(...(n.translation??[0,0,0])),new T.Quaternion(...(n.rotation??[0,0,0,1])),new T.Vector3(...(n.scale??[1,1,1])));
 m.premultiply(parent);
 if(n.mesh!=null)for(const p of glb.meshes[n.mesh].primitives){
  const a=glb.accessors[p.attributes.POSITION];authoredBounds.union(new T.Box3(new T.Vector3(...a.min),new T.Vector3(...a.max)).applyMatrix4(m));
 }
 for(const child of n.children??[])nodeBounds(child,m);
}
for(const i of glb.scenes[glb.scene??0].nodes)nodeBounds(i);
const home=authoredBounds.getCenter(v(0,0,0)),size=authoredBounds.getSize(v(0,0,0));
const aspect=16/9,initialYaw=.585,initialPitch=.515,settledYaw=.34,settledPitch=.228;
const right=v(Math.cos(initialYaw),0,-Math.sin(initialYaw)),up=v(-Math.sin(initialYaw)*Math.sin(initialPitch),Math.cos(initialPitch),-Math.cos(initialYaw)*Math.sin(initialPitch));
let half=0;
for(const x of [authoredBounds.min.x,authoredBounds.max.x])for(const y of [authoredBounds.min.y,authoredBounds.max.y])for(const z of [authoredBounds.min.z,authoredBounds.max.z]){
 const rel=v(x,y,z).sub(home);half=Math.max(half,Math.abs(rel.dot(right)),Math.abs(rel.dot(up))*aspect);
}
half*=1.075/(.83*1.12);
const camera=new T.OrthographicCamera(-half,half,half/aspect,-half/aspect,.025,Math.max(80,size.length()*8));
camera.position.copy(home).add(v(Math.sin(settledYaw)*Math.cos(settledPitch),Math.sin(settledPitch),Math.cos(settledYaw)*Math.cos(settledPitch)).multiplyScalar(Math.max(4,size.length()*3)));
camera.lookAt(home);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
// V64 audit of the actual placed solid objects and default projection.
const audit=courtyard.root.userData.disposition;
assert.equal(audit.bounds.size,15);assert.equal(audit.solids.size,15);
let solidPairs=0;
const solid=[...audit.solids];
for(let i=0;i<solid.length;i++)for(let j=0;j<i;j++){
 const [name,a]=solid[i],[other,b]=solid[j];
 assert(!a.intersectsBox(b),`solid props overlap: ${name} / ${other}`);solidPairs++;
}
const projectedGroups=new Map();
for(const [name,b] of audit.bounds){
 const points=[];
 for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])points.push(v(x,y,z).project(camera));
 projectedGroups.set(name,{l:Math.min(...points.map(p=>p.x)),r:Math.max(...points.map(p=>p.x)),b:Math.min(...points.map(p=>p.y)),t:Math.max(...points.map(p=>p.y))});
}
function projectedGap(a,b){return Math.hypot(Math.max(0,a.l-b.r,b.l-a.r)*960,Math.max(0,a.b-b.t,b.b-a.t)*540)}
let lampViewChecks=0,minLampGap=Infinity;
for(const [name,a] of projectedGroups)if(name.startsWith("lamp"))for(const [other,b] of projectedGroups){
 if(name===other)continue;let gap=projectedGap(a,b);lampViewChecks++;minLampGap=Math.min(minLampGap,gap);
 assert(gap>5,`path lamp overlaps ${other} in default view`);
}
const bikeBenchGap=projectedGap(projectedGroups.get("bike"),projectedGroups.get("bench"));
assert(bikeBenchGap>5,"bike and main bench are individually readable");
let groundedFeet=0,maxFootError=0;
for(const foot of audit.feet){
 const error=Math.abs(foot.y-(-.018+.068));maxFootError=Math.max(maxFootError,error);
 assert(error<.035,`${foot.group} is floating or sunken`);
 assert(courtyardInside(foot.x,foot.z,.923),"foot sits on paved land");
 assert(audit.contactCenters.some(p=>{
  const dx=foot.x-p.x,dz=foot.z-p.z,c=Math.cos(p.angle),s=Math.sin(p.angle);
  return Math.abs(c*dx-s*dz)<=p.w/2+.025&&Math.abs(s*dx+c*dz)<=p.d/2+.025;
 }),`${foot.group} contact shadow must follow its physical foot`);
 groundedFeet++;
}
const benchFeet=audit.feet.filter(f=>f.group==="bench");
assert(benchFeet.length===4&&new Set(benchFeet.map(f=>f.y.toFixed(6))).size===1&&new Set(benchFeet.map(f=>f.x.toFixed(6))).size===2&&new Set(benchFeet.map(f=>f.z.toFixed(6))).size===2,"bench is level and square to the courtyard axes");
const projected=courtyardPerimeter().map(p=>v(p.x,0,p.z).project(camera));
const perimeterVisible=projected.filter(p=>Math.abs(p.x)<=1&&Math.abs(p.y)<=1).length;
const groundWidth=(Math.max(...projected.map(p=>p.x))-Math.min(...projected.map(p=>p.x)))/2;
const groundHeight=(Math.max(...projected.map(p=>p.y))-Math.min(...projected.map(p=>p.y)))/2;
assert(perimeterVisible>0&&perimeterVisible<projected.length,"the deliberately expanded land exceeds unchanged default overview");
assert(groundWidth>.98&&groundHeight>.30,"courtyard extends outside the default scene edges");
const perimeter=courtyardPerimeter();
const extents=points=>({x:Math.max(...points.map(p=>p.x))-Math.min(...points.map(p=>p.x)),z:Math.max(...points.map(p=>p.z))-Math.min(...points.map(p=>p.z))});
const previous=Array.from({length:72},(_,i)=>{const a=i/72*Math.PI*2,r=1+.017*Math.cos(3*a+.5)+.012*Math.sin(5*a+.35)+.018*Math.cos(2*a-.55)+.013*Math.sin(9*a+1.3)+.007*Math.cos(15*a-.5);return {x:-.55+10.55*Math.cos(a)*r,z:.36+7.68*Math.sin(a)*r}});
const old=extents(previous),expanded=extents(perimeter),landScale={x:expanded.x/old.x,z:expanded.z/old.z};
assert(Math.abs(landScale.x-1.35)<.04&&Math.abs(landScale.z-1.5)<.06,"independent land footprint expansion approximately 1.35 × 1.5");
function visibleAt(yaw,pitch,zoom){
 const h=half*(.83*1.12)/zoom;
 camera.left=-h;camera.right=h;camera.top=h/aspect;camera.bottom=-h/aspect;
 camera.position.copy(home).add(v(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(Math.max(4,size.length()*3)));
 camera.lookAt(home);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 return perimeter.filter(p=>{const q=v(p.x,0,p.z).project(camera);return Math.abs(q.x)<=1&&Math.abs(q.y)<=1}).length;
}
const initialVisible=visibleAt(initialYaw,initialPitch,.83),minZoomVisible=visibleAt(settledYaw,settledPitch,.85/1.3);
const minAcrossOrbit=Array.from({length:36},(_,i)=>visibleAt(i*Math.PI/18,settledPitch,.85/1.3));
assert(initialVisible<perimeter.length,"intro default also does not show the full enlarged land");
const turf=courtyard.root.getObjectByName("Courtyard · asymmetric grass perimeter");
// Large sections of grass have different widths and pigments (not a
// uniform band): actual terrain vertex color diversity in the geometry.
const turfColor=turf.geometry.attributes.color,grassPigments=new Set();
for(let i=0;i<turfColor.count;i++)if(turfColor.getW(i)>.95)grassPigments.add([turfColor.getX(i),turfColor.getY(i),turfColor.getZ(i)].map(c=>Math.round(c*255)).join(","));
assert(grassPigments.size>50,"asymmetric grass/soil pigmentation");
const polyArea=points=>Math.abs(points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p.x*q.z-q.x*p.z},0))/2;
const pavedRatio=polyArea(courtyardPavedPerimeter())/polyArea(perimeter);
assert(pavedRatio>=.75&&pavedRatio<=.81,"majority irregular flagstone with localized grass tongues");
const oldPaved= courtyardPreviousPavedPerimeter(),newPaved=courtyardPavedPerimeter();
const newGrassArea=polyArea(oldPaved)-polyArea(newPaved);
assert(newGrassArea>5&&newGrassArea<18,"clear but modest added vegetation near original rim");
function insidePoly(x,z,poly){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)inside=!inside;
 }
 return inside;
}
const withinCorridor=(x,z)=>corridors.some(([,x0,x1,z0,z1])=>x>x0&&x<x1&&z>z0&&z<z1);
let tongueSamples=0,tongueHits=0,tongueCorridorHits=0,visibleTongueSamples=0;
for(let z=-13;z<13;z+=.13)for(let x=-16;x<16;x+=.13){
 if(!insidePoly(x,z,oldPaved)||insidePoly(x,z,newPaved))continue;
 tongueSamples++;vertical.set(v(x,2,z),v(0,-1,0));const hits=[];
 T.Mesh.prototype.raycast.call(turf,vertical,hits);
 if(hits.length){tongueHits++;if(withinCorridor(x,z))tongueCorridorHits++;if(courtyardHazeAt(x,z)>.85)visibleTongueSamples++;}
}
assert(tongueSamples>250&&tongueHits/tongueSamples>.97&&visibleTongueSamples>80,"new grass tongues physically visible on actual clear paving boundary");
assert.equal(tongueCorridorHits,0,"new turf does not intrude into guide or device access lanes");
let grassInteriorHits=0,grassRimHits=0,grassRimSamples=0;
for(let z=-13;z<13;z+=.5)for(let x=-21;x<21;x+=.5){
 if(!courtyardInside(x,z,1))continue;
 vertical.set(v(x,2,z),v(0,-1,0));const hits=[];
 T.Mesh.prototype.raycast.call(turf,vertical,hits);
 if(courtyardInside(x,z,.90)&&hits.length)grassInteriorHits++;
 if(!courtyardInside(x,z,.945)&&courtyardInside(x,z,.985)){grassRimSamples++;if(hits.length)grassRimHits++;}
}
assert.equal(grassInteriorHits,0,"no grass surface inside the paved courtyard");
assert(grassRimHits/grassRimSamples>.95,"the terrain rim is continuously grass outside the stones");
const meadow=courtyard.root.getObjectByName("Courtyard · natural grass fringe");
const grass=meadow.userData.growth,heights=grass.heights.slice().sort((a,b)=>a-b);
const heightP10=heights[Math.floor(heights.length*.1)],heightP90=heights[Math.floor(heights.length*.9)];
const bladeDensityRatio=Math.max(...grass.sectorBlades)/Math.max(1,Math.min(...grass.sectorBlades.filter(n=>n>0)));
assert(heightP90/heightP10>3,"several clearly distinguishable grass heights");
assert(grass.tufts>100&&grass.blades>650&&grass.blades<3900,"bounded but rich clustered growth");
assert(grass.sectorBlades.some(n=>n<=5)&&bladeDensityRatio>8,"natural bare gaps and variable dense areas");
assert(grass.jointTufts>=5&&grass.jointTufts<=26&&grass.jointBlades>=15,"sparse real joint growth, not a second lawn");
assert(grass.encroaching<grass.blades*.12,"edge and joint growth stays restrained");
for(const p of grass.jointRoots){
 assert(!withinCorridor(p.x,p.z),"joint growth away from approach lanes");
 vertical.set(v(p.x,2,p.z),v(0,-1,0));const hits=[];
 T.Mesh.prototype.raycast.call(stones,vertical,hits);
 assert.equal(hits.length,0,"every creep root is in actual mortar, not on top of stone");
}
const verts=meadow.geometry.attributes.position;
// Full blades use 15 vertices, tiny compact leaves use 9. First two form the root crosspiece.
for(const i of grass.rootOffsets){
 const x=(verts.getX(i)+verts.getX(i+1))*.5,z=(verts.getZ(i)+verts.getZ(i+1))*.5;
 assert(!courtyardInside(x,z,.920)||grass.jointRoots.some(p=>Math.hypot(x-p.x,z-p.z)<.0001),"only verified seam sprouts rooted within paving");
}


let hazeChecks=0,maxEdgeAlpha=0,minCenterAlpha=1;
for(const p of perimeter){
 let prev=1;
 for(const ratio of [0,.4,.6,.83,.86,.9,.95,.98,1]){
  const x=-.55+(p.x+.55)*ratio,z=.36+(p.z-.36)*ratio,a=courtyardHazeAt(x,z);
  assert(a<=prev+1e-8);if(ratio<=.83)minCenterAlpha=Math.min(minCenterAlpha,a);if(ratio===1)maxEdgeAlpha=Math.max(maxEdgeAlpha,a);
  prev=a;hazeChecks++;
 }
}
assert(minCenterAlpha>.97,"near ground retains almost full opacity");assert(maxEdgeAlpha<.001);
const layers=["Courtyard · shallow underground profile","Courtyard · connected grout bed","Courtyard · contiguous irregular flagstones","Courtyard · asymmetric grass perimeter","Courtyard · natural grass fringe","Courtyard · soft foot contact","Courtyard · sunset penumbra","Courtyard · amber spill"];
let lastLayer=-Infinity,hazeShaderChecks=0;
for(const name of layers){
 const o=courtyard.root.getObjectByName(name),m=o.material;
 assert(m.transparent&&!m.depthWrite&&m.forceSinglePass);
 assert(o.renderOrder>=lastLayer);lastLayer=o.renderOrder;
 const lib=m.isMeshStandardMaterial?T.ShaderLib.standard:T.ShaderLib.basic;
 const shader={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};
 m.onBeforeCompile(shader);
 if(name!=="Courtyard · connected grout bed"&&name!=="Courtyard · contiguous irregular flagstones")assert(shader.vertexShader.includes("vCourtyardXZ=(modelMatrix*courtWorld).xz")&&shader.vertexShader.includes("instanceMatrix*courtWorld"));
 if(name==="Courtyard · connected grout bed"||name==="Courtyard · contiguous irregular flagstones")assert(!shader.fragmentShader.includes("courtyardVisibility"));else assert(shader.fragmentShader.includes("courtyardVisibility(vCourtyardXZ)")&&shader.fragmentShader.includes("diffuseColor.a*=courtyardAlpha"));
 hazeShaderChecks++;
}
const soilProfile=courtyard.root.getObjectByName("Courtyard · shallow underground profile"),underground=new T.Box3().setFromObject(soilProfile);
const soilPosition=soilProfile.geometry.attributes.position,soilRGBA=soilProfile.geometry.attributes.color;
assert(underground.min.y<-.28&&underground.min.y>-.36&&underground.max.y<=0,"soil extends downward only");
let lowerVertices=0;
for(let i=0;i<soilPosition.count;i++){
 assert(courtyardInside(soilPosition.getX(i),soilPosition.getZ(i),1));
 if(soilPosition.getY(i)<-.30){lowerVertices++;assert.equal(soilRGBA.getW(i),0,"bottom fades");}
}
assert(lowerVertices>0);
const lowPitch=Math.PI/30;
camera.left=-half;camera.right=half;camera.top=half/aspect;camera.bottom=-half/aspect;
camera.position.copy(home).add(v(Math.sin(settledYaw)*Math.cos(lowPitch),Math.sin(lowPitch),Math.cos(settledYaw)*Math.cos(lowPitch)).multiplyScalar(Math.max(4,size.length()*3)));
camera.lookAt(home);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
const front=perimeter.reduce((a,b)=>a.z>b.z?a:b);
const thicknessPixels=Math.abs(v(front.x,underground.max.y,front.z).project(camera).y-v(front.x,underground.min.y,front.z).project(camera).y)*1080/2;
assert(thicknessPixels>4);
const sceneSource=fs.readFileSync(new URL("../src/three/StoryScene.ts",import.meta.url),"utf8");
assert(sceneSource.includes("minGroundPitch=.08,minFreeOrbitPitch=Math.PI/30,maxGroundPitch=1.37"));
assert.equal((sceneSource.match(/1\.35,minFreeOrbitPitch,maxGroundPitch/g)??[]).length,2);
assert.equal((sceneSource.match(/,minGroundPitch,maxGroundPitch/g)??[]).length,2);
assert(sceneSource.includes("light.intensity=dark?0:base*.78;light.visible=!dark"));
assert(sceneSource.includes("billboardWash.intensity=0;billboardWash.visible=false"));
const turfBytes=turf.material.map.image.data;
assert(turf.material.map.image.width===256&&new Set(turfBytes).size>120,"dense fine turf texture");
const pathLight=courtyard.root.getObjectByName("Courtyard · amber path light");
assert(pathLight.material.emissiveIntensity>0,"low garden bollards remain lit initially");
for(const dark of [true,false,true]){
 courtyard.setTheme(dark);
 assert(pathLight.material.emissiveIntensity>0,"garden bollards remain lit in both themes");
}
// Street fixtures are preserved with a non-emitting lens; no theme can
// revive direct lights. Use an empty stand-in asset to exercise only the
// exterior practicals without needing GLTF texture decoding on Node.
for(const side of ["left","right"]){
 const street=createStreetLamp(side);
 for(const dark of [true,false,true]){
  street.setTheme(dark);assert.equal(street.light.intensity,0);assert.equal(street.light.visible,false);
  let lenses=0;street.root.traverse(o=>{if(o instanceof T.Mesh&&o.material.name==="Street lamp · unlit diffuser"){lenses++;assert.equal(o.material.emissiveIntensity,0);assert.equal(o.material.emissive.getHex(),0);}});
  assert.equal(lenses,1,"street fixture geometry retained");
 }
 street.dispose();
}
const exScene=new T.Scene(),exAsset={root:new T.Group(),pickMeshes:[],rotorOccluders:[]};
const exterior=refineExteriorDetails(exAsset,exScene,-.018);
for(const dark of [true,false,true]){
 exterior.setTheme(dark);
 let lamps=0,lenses=0,deviceLights=0,spills=0;
 exScene.traverse(o=>{
  if(o instanceof T.SpotLight&&o.name==="Guide shade · inactive practical"){lamps++;assert.equal(o.intensity,0);assert.equal(o.visible,false);}
  if(o instanceof T.Mesh&&o.material.name==="Guide shade · unlit diffuser"){lenses++;assert.equal(o.material.emissiveIntensity,0);assert.equal(o.material.emissive.getHex(),0);}
  if(o instanceof T.PointLight){deviceLights++;if(dark){assert.equal(o.intensity,0);assert.equal(o.visible,false);}else assert(o.intensity>0);}
  if(o.name==="Cabinet or roof · retained spill"){spills++;assert.equal(o.material.opacity,0,"machine ground spills remain off");}
 });
 assert.equal(lamps,2);assert.equal(lenses,2);assert.equal(deviceLights,2);assert.equal(spills,5,"only independent cabinet/roof pools remain");
}
exterior.dispose();
courtyard.dispose();courtyard.dispose();
assert.equal(scene.children.length,1,"dispose clears only courtyard");
assert(originalBounds.equals(new T.Box3().setFromObject(room)));
const g=new T.Group(),mat=new T.MeshStandardMaterial({name:"01 · satin aged birch",color:0x9f876f}),lit=new T.MeshStandardMaterial({name:"01 · satin aged birch",color:0xc0aaaa,emissive:0x111111}),glass=new T.MeshStandardMaterial({name:"01 · satin aged birch",color:0xf0eeee,transparent:true});
for(const m of [mat,lit,glass])g.add(new T.Mesh(new T.BoxGeometry(),m));
const base=mat.color.clone(),emission=lit.color.clone(),trans=glass.color.clone(),apply=sunsetFinishes(g);
apply(true);const warm=mat.color.clone();assert(!warm.equals(base));apply(true);assert(mat.color.equals(warm),"reapply is stable");
assert(lit.color.equals(emission)&&glass.color.equals(trans),"emission and glass must stay unchanged");
apply(false);assert(mat.color.equals(base),"day palette restored");
// Shell emission is distinct from screens or warm indoor practicals and
// toggling themes restores values exactly.
const deviceRoot=new T.Group();
const shell=new T.MeshStandardMaterial({name:"BYTE JUICE · vivid teal enamel",emissive:0x33ffff,emissiveIntensity:2});
const screen=new T.MeshStandardMaterial({name:"BYTE JUICE · original selection screen and plaque",emissive:0x33ffff,emissiveIntensity:2});
const indoor=new T.MeshStandardMaterial({name:"CustomLamp · warm frosted diffuser",emissive:0xffaa44,emissiveIntensity:2});
const neon=new T.MeshStandardMaterial({name:"Billboard neon · cyan glass tube",emissive:0x66ffff,emissiveIntensity:2});
for(const m of [shell,screen,indoor,neon])deviceRoot.add(new T.Mesh(new T.BoxGeometry(),m));
const shells=sunsetDeviceShells(deviceRoot);
for(const dark of [true,false,true]){
 shells(dark);assert.equal(shell.emissiveIntensity,dark?0:2);assert.equal(neon.emissiveIntensity,dark?.48:2);
 assert.equal(screen.emissiveIntensity,2);assert.equal(indoor.emissiveIntensity,dark?0:2);
}
// Exercise the exact receiver node/material predicate and ensure other meshes
// and the moving parent remain unchanged. The authored GLB has a single
// 24-vertex indicator child on this pivot, separate from dish/support.
const authoredFeed=glb.nodes.find(n=>n.name==="BillboardTourCyanStatusMovingPart");
const authoredPivot=glb.nodes.find(n=>n.name==="OutwardReceiverYawMotionPivot");
assert(authoredPivot.children.includes(glb.nodes.indexOf(authoredFeed)));
assert.equal(glb.accessors[glb.meshes[authoredFeed.mesh].primitives[0].attributes.POSITION].count,24);
const receiverRoot=new T.Group(),pivot=new T.Group(),supportMesh=new T.Mesh(new T.BoxGeometry(.1,1,.1),new T.MeshStandardMaterial());
const feedMesh=new T.Mesh(new T.BoxGeometry(.158,.129,.158),new T.MeshStandardMaterial({name:"Signal Halo · vivid turquoise core",color:0x66ffff,emissive:0x22ffff}));
const dishMesh=new T.Mesh(new T.SphereGeometry(.6,16,8),new T.MeshStandardMaterial());
feedMesh.name=authoredFeed.name;dishMesh.name="BroadcastSignalDish";dishMesh.position.z=.3;
pivot.add(feedMesh,dishMesh,supportMesh);receiverRoot.add(pivot);
const oldDish=dishMesh.geometry,oldSupport=supportMesh.geometry,oldParent=feedMesh.parent;
assert(refineSunsetReceiver(receiverRoot));
assert(feedMesh.geometry.type==="CapsuleGeometry"&&feedMesh.children.length===1);
assert(feedMesh.material.emissive.getHex()===0&&feedMesh.children[0].material.emissiveIntensity>0);
assert(feedMesh.parent===oldParent&&dishMesh.geometry===oldDish&&supportMesh.geometry===oldSupport);
assert.equal(refineSunsetReceiver(receiverRoot),false,"replacement idempotently guarded");
// Sky cue tracks the same key-light world direction, and disappears
// from the focused interface. It never adds a Three scene light/mesh.
const skyCamera=new T.OrthographicCamera(-10,10,6,-6,.1,100);
const skyKey=v(-.92,1.29,.53);
skyCamera.position.copy(v(Math.sin(settledYaw)*Math.cos(settledPitch),Math.sin(settledPitch),Math.cos(settledYaw)*Math.cos(settledPitch)).multiplyScalar(20));skyCamera.lookAt(v(0,0,0));skyCamera.updateMatrixWorld();
const skyFront=sunsetSkyDirection(skyCamera,skyKey,0);
skyCamera.position.x*=-1;skyCamera.position.z*=-1;skyCamera.lookAt(v(0,0,0));skyCamera.updateMatrixWorld();
const skyBack=sunsetSkyDirection(skyCamera,skyKey,0);
assert(skyFront.x<50&&skyBack.x>50&&skyFront.y<24&&skyBack.y<24);
assert.equal(sunsetSkyDirection(skyCamera,skyKey,1).visibility,0);
assert(skyFront.edgeX<0&&skyBack.edgeX>100&&skyFront.edgeVisibility>.9&&skyBack.edgeVisibility>.9,"only partial sky arc beyond respective corner");
assert.equal(sunsetSkyDirection(skyCamera,skyKey,1).edgeVisibility,0);
assert(sceneSource.includes("sunsetSkyDirection(camera,world.copy(key.position).sub(home),view.fit)"),"sky cue follows the actual unchanged key");
assert(sceneSource.includes("ambient.intensity=dark?1.42:1.25")&&sceneSource.includes("key.intensity=dark?2.24:1.7")&&sceneSource.includes("rim.intensity=dark?.39:.28"),"V73 subtle sunlight and fill lift");
console.log(JSON.stringify({solidPairs,lampViewChecks,minLampGap,bikeBenchGap,groundedFeet,maxFootError,skyDirectionFront:skyFront,skyDirectionBack:skyBack,receiverFeedPrecisionCheck:true,hazeChecks,hazeShaderChecks,maxEdgeAlpha,minCenterAlpha,minimumDecorOpacity:decoVisibility[0],medianDecorOpacity:decoVisibility[Math.floor(decoVisibility.length*.5)],soilDepth:underground.max.y-underground.min.y,soilThicknessPixelsAt6deg:thicknessPixels,pavedRatio,newGrassArea,tongueSamples,tongueHits,visibleTongueSamples,tongueCorridorHits,jointTufts:grass.jointTufts,jointBlades:grass.jointBlades,grassInteriorHits,grassRimHits,grassRimSamples,grassTufts:grass.tufts,grassBlades:grass.blades,grassHeightP10:heightP10,grassHeightP90:heightP90,bladeDensityRatio,grassSectorBlades:grass.sectorBlades,encroachingBlades:grass.encroaching,deviceShellLightingReduced:true,objects,instances,triangles,staticCasters,addedLights:lights,visibleSurfaceRaySamples:checked,blocked:0,cells:stones.userData.cells,rimChips:stones.userData.rimChips,rimFragments:stones.userData.rimFragments,areaP10:q(.1),areaP90:q(.9),areaRatio,distinctColors:new Set(stones.userData.cellColors).size,streetAndGuideOff:true,bollardsAndScreenSelfEmissionOn:true,cabinetCastLightOffInSunset:true,interiorPracticalOffInSunset:true,floorSamples,floorCovered,stoneCovered,perimeterVisible,initialVisible,minZoomVisible,minOrbitVisibility:Math.min(...minAcrossOrbit),maxOrbitVisibility:Math.max(...minAcrossOrbit),landScale,expanded,grassPigments:grassPigments.size,approachChecks,groundWidth,groundHeight,boundsIndependent:true,pickingDisabled:true,themeStable:true,cleanup:true},null,2));
