// Lightweight rooftop-only check; no geometry/RAM stress rerun.
import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import {sunsetDeviceShells} from "../src/three/sunset-materials.ts";
import {createSaturnHologram} from "../src/three/saturn-hologram.ts";
const root=new T.Group(),scene=new T.Scene();
const neon=new T.MeshStandardMaterial({name:"Billboard neon · cyan glass tube",color:0x327d78,emissive:0x33eeee,emissiveIntensity:2});
const purple=new T.MeshStandardMaterial({name:"Billboard neon · lavender glass tube",color:0x8b68bf,emissive:0xa86bfe,emissiveIntensity:2});
const graphic=new T.MeshStandardMaterial({name:"Billboard · original LED tile display",color:0xffffff,emissive:0xaabbff,emissiveIntensity:1});
for(const m of [neon,purple,graphic])root.add(new T.Mesh(new T.BoxGeometry(),m));
const saved=[neon,purple,graphic].map(m=>[m.color.clone(),m.emissive.clone()]);
const update=sunsetDeviceShells(root);
for(const dark of [true,false,true]){
 update(dark);
 for(let i=0;i<saved.length;i++){
  const m=[neon,purple,graphic][i];assert(m.color.equals(saved[i][0])&&m.emissive.equals(saved[i][1]),"only intensity may change");
 }
 assert.equal(neon.emissiveIntensity,dark?.48:2);assert.equal(purple.emissiveIntensity,dark?.48:2);
 assert.equal(graphic.emissiveIntensity,1,"display artwork remains independent");
}
const anchor=new T.Group();anchor.name="projected_weather_motif";root.add(anchor);
const hologram=createSaturnHologram({root},scene);
const group=scene.getObjectByName("idle_saturn_hologram");
const [sphere,ring]=group.children;
const colors=group.children.map(o=>Array.from(o.geometry.attributes.color.array));
const positions=group.children.map(o=>Array.from(o.geometry.attributes.position.array));
for(const dark of [true,false,true]){
 hologram.setTheme(dark);
 assert.equal(sphere.material.opacity,dark?.49:.9);assert.equal(ring.material.opacity,dark?.56:.9);
 group.children.forEach((o,i)=>{
  assert.deepEqual(Array.from(o.geometry.attributes.color.array),colors[i],"original hologram hue preserved");
  assert.deepEqual(Array.from(o.geometry.attributes.position.array),positions[i],"original hologram geometry preserved");
 });
}
let old=sphere.rotation.y;hologram.tick(500);assert.notEqual(sphere.rotation.y,old,"original rotation still runs");
hologram.dispose();assert.equal(scene.children.length,0);
const source=fs.readFileSync(new URL("../src/three/StoryScene.ts",import.meta.url),"utf8");
for(const fragment of ['["screen_contact",.98]','["BinioStudioBrandLights",.64]','key.intensity=dark?2.24:1.7','ambient.intensity=dark?1.42:1.25','billboardWash.intensity=0;billboardWash.visible=false'])assert(source.includes(fragment));
console.log(JSON.stringify({neonFactor:.24,billboardDisplayFactor:.98,brandFactor:.64,hologramSphereOpacity:.49,hologramRingOpacity:.56,dayRestored:true,colorAndGeometryUnchanged:true,animationStillActive:true,dayLightingUnchanged:true,sunsetLightLift:true},null,2));
