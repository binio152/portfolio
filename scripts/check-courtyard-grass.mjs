import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import * as T from "three";
import {createCourtyardGround,courtyardInside} from "../src/three/courtyard-ground.ts";
const ground=createCourtyardGround(0),root=ground.root;
const grass=root.getObjectByName("Courtyard · natural grass fringe"),turf=root.getObjectByName("Courtyard · asymmetric grass perimeter"),stone=ground.pavers;
const s=grass.userData.growth,h=s.heights.slice().sort((a,b)=>a-b),soil=turf.userData.exposedSoil;
const sparse=s.sectorBlades.filter(n=>n<=5).length,dense=s.sectorBlades.filter(n=>n>=100).length;
const bareRatio=soil.filter(n=>n>.9).length/soil.length,lushRatio=soil.filter(n=>n<.25).length/soil.length;
assert(sparse>=6&&dense>=5,"distinct dense colonies and genuinely sparse stretches");
assert(bareRatio>.30&&bareRatio<.60&&lushRatio>.06,"bare earth alternates with substantial growth");
assert(s.blades<1560&&s.blades>=650,"reallocate existing grass budget, do not increase");
assert(h[Math.floor(h.length*.9)]/h[Math.floor(h.length*.1)]>3);
assert(s.encroaching<s.blades*.12&&s.jointRoots.length>=15);
const corridors=[[-7.85,-4.20,3.44,10],[3.85,5.75,3.46,10],[5.30,12,-3.10,-.55],[4.09,12,-.55,2.50],[-2,.05,-10,-2.85],[-12,-4.60,-1.70,.90]];
const inCorridor=(x,z)=>corridors.some(([x0,x1,z0,z1])=>x>x0&&x<x1&&z>z0&&z<z1);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),pos=grass.geometry.attributes.position;
for(const p of s.jointRoots){
 const hits=[];ray.set(new T.Vector3(p.x,2,p.z),down);
 T.Mesh.prototype.raycast.call(stone,ray,hits);assert.equal(hits.length,0);
}
let rootChecks=0;
for(let i=0;i<pos.count;i+=15){
 const x=(pos.getX(i)+pos.getX(i+1))*.5,z=(pos.getZ(i)+pos.getZ(i+1))*.5;
 assert(!inCorridor(x,z),"no grass roots in any approach corridor");
 assert(!courtyardInside(x,z,.920)||s.jointRoots.some(p=>Math.hypot(x-p.x,z-p.z)<.0001),"only a verified mortar joint can host a root in the paving");
 rootChecks++;
}
const digest=createHash("sha256");
for(const name of ["Courtyard · shallow underground profile","Courtyard · connected grout bed","Courtyard · contiguous irregular flagstones","Courtyard · asymmetric grass perimeter"]){
 const g=root.getObjectByName(name).geometry;
 digest.update(Buffer.from(g.attributes.position.array.buffer));
}
console.log(JSON.stringify({sparse,dense,bareRatio,lushRatio,blades:s.blades,tufts:s.tufts,sectorBlades:s.sectorBlades,jointRoots:s.jointRoots.length,rootChecks,unchangedGroundPositionHash:digest.digest("hex"),heightP10:h[Math.floor(h.length*.1)],heightP90:h[Math.floor(h.length*.9)]},null,2));
ground.dispose();
