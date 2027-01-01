// node --experimental-strip-types scripts/check-courtyard.mjs
// Geometry-level smoke test independent of a GPU. It cannot replace visual QA.
import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import {createCourtyard} from "../src/three/courtyard.ts";
import {sunsetFinishes} from "../src/three/sunset-materials.ts";
const v=(x,y,z)=>new T.Vector3(x,y,z);
const bytes=fs.readFileSync(new URL("../public/art/room.glb",import.meta.url));
const glb=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
const scene=new T.Scene(),room=new T.Group();
room.add(new T.Mesh(new T.BoxGeometry(9.16,.30,6.86),new T.MeshBasicMaterial()));
scene.add(room);
const originalBounds=new T.Box3().setFromObject(room);
const courtyard=createCourtyard(scene,-.018);
scene.updateMatrixWorld(true);
assert(originalBounds.equals(new T.Box3().setFromObject(room)),"court must not enlarge room bounds");
assert(courtyard.root.parent===scene,"court is a scene sibling");
assert(new T.Box3().setFromObject(courtyard.root).max.y<1.01,"keep decorative props low");
const props=[];
let objects=0,triangles=0,instances=0,lights=0;
courtyard.root.traverse(o=>{
 if(o instanceof T.Light)lights++;
 if(o instanceof T.Mesh){
  const count=o instanceof T.InstancedMesh?o.count:1;
  objects++;instances+=count;triangles+=count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  assert.equal(o.castShadow,false);
  if(o instanceof T.InstancedMesh)props.push(o);
 }
});
assert.equal(lights,0,"no new light/shadow passes");
assert(objects<=40&&triangles<=26000,"small static geometry budget");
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
courtyard.setTheme(true);courtyard.setTheme(false);courtyard.dispose();courtyard.dispose();
assert.equal(scene.children.length,1,"dispose clears only courtyard");
assert(originalBounds.equals(new T.Box3().setFromObject(room)));
const g=new T.Group(),mat=new T.MeshStandardMaterial({name:"01 · satin aged birch",color:0x9f876f}),lit=new T.MeshStandardMaterial({name:"01 · satin aged birch",color:0xc0aaaa,emissive:0x111111}),glass=new T.MeshStandardMaterial({name:"01 · satin aged birch",color:0xf0eeee,transparent:true});
for(const m of [mat,lit,glass])g.add(new T.Mesh(new T.BoxGeometry(),m));
const base=mat.color.clone(),emission=lit.color.clone(),trans=glass.color.clone(),apply=sunsetFinishes(g);
apply(true);const warm=mat.color.clone();assert(!warm.equals(base));apply(true);assert(mat.color.equals(warm),"reapply is stable");
assert(lit.color.equals(emission)&&glass.color.equals(trans),"emission and glass must stay unchanged");
apply(false);assert(mat.color.equals(base),"day palette restored");
console.log(JSON.stringify({objects,instances,triangles,addedLights:lights,visibleSurfaceRaySamples:checked,blocked:0,boundsIndependent:true,pickingDisabled:true,themeStable:true,cleanup:true},null,2));
