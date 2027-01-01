import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import * as T from "three";
import {COURTYARD_CX as CX,COURTYARD_CZ as CZ,COURTYARD_XR as XR,COURTYARD_ZR as ZR} from "../src/three/courtyard-haze.ts";
import {createCourtyardGround,courtyardInside} from "../src/three/courtyard-ground.ts";
const ground=createCourtyardGround(0),root=ground.root;
const grass=root.getObjectByName("Courtyard · natural grass fringe"),turf=root.getObjectByName("Courtyard · asymmetric grass perimeter"),stone=ground.pavers;
const s=grass.userData.growth,h=s.heights.slice().sort((a,b)=>a-b),soil=turf.userData.exposedSoil;
const sparse=s.sectorBlades.filter(n=>n<=5).length,dense=s.sectorBlades.filter(n=>n>=100).length;
const bareRatio=soil.filter(n=>n>.9).length/soil.length,lushRatio=soil.filter(n=>n<.25).length/soil.length;
assert(sparse<=4&&dense>=5,"low bridges join distinct dense colonies");
assert(bareRatio>.08&&bareRatio<.20&&lushRatio>.25,"small earth openings alternate with soft connected meadow");
const ribbon=Array(72).fill(1),turfPos=turf.geometry.attributes.position;
for(let i=0;i<turfPos.count;i++){
 const a=Math.atan2((turfPos.getZ(i)-CZ)/ZR,(turfPos.getX(i)-CX)/XR),s=((Math.round(a/(Math.PI*2)*72)%72)+72)%72;
 ribbon[s]=Math.min(ribbon[s],soil[i]);
}
assert(ribbon.every(x=>x<.4),"each angular section has a low turf connector");
const maxConnectorSoil=Math.max(...ribbon);
assert(s.blades>=3000&&s.blades<3900&&s.fineBlades>=2100&&s.edgeLeaves>=75,"bounded actual dense low meadow");
assert(s.fineSectors.filter(x=>x>40).length>=20,"fine foliage spread in connected varied sweeps");
assert(grass.geometry.attributes.position.count===15*(s.blades-s.fineBlades)+9*s.fineBlades,"compact fine blades are batched efficiently");
assert(h[Math.floor(h.length*.9)]/h[Math.floor(h.length*.1)]>3);
assert(s.encroaching<s.blades*.12&&s.jointRoots.length>=15);
const corridors=[[-7.85,-4.20,3.44,10],[3.85,5.75,3.46,10],[5.30,12,-3.10,-.55],[4.09,12,-.55,2.50],[-2,.05,-10,-2.85],[-12,-4.60,-1.70,.90]];
const inCorridor=(x,z)=>corridors.some(([x0,x1,z0,z1])=>x>x0&&x<x1&&z>z0&&z<z1);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),pos=grass.geometry.attributes.position;
for(const p of s.jointRoots){
 const hits=[];ray.set(new T.Vector3(p.x,2,p.z),down);
 T.Mesh.prototype.raycast.call(stone,ray,hits);assert.equal(hits.length,0);
}
let rootChecks=0,overgrownLip=0;
for(const [j,i] of s.rootOffsets.entries()){
 const x=(pos.getX(i)+pos.getX(i+1))*.5,z=(pos.getZ(i)+pos.getZ(i+1))*.5;
 assert(!inCorridor(x,z),"no grass roots in any approach corridor");
 assert(!courtyardInside(x,z,.920)||s.jointRoots.some(p=>Math.hypot(x-p.x,z-p.z)<.0001),"only a verified mortar joint can host a root in the paving");
 const tip=(s.rootOffsets[j+1]??pos.count)-1;
 if(j>=s.blades-s.fineBlades&&!courtyardInside(x,z,.923)&&courtyardInside(pos.getX(tip),pos.getZ(tip),.923))overgrownLip++;
 rootChecks++;
}
assert(overgrownLip>=20,"low rooted leaves naturally lean into isolated adjoining stone edges");
for(let i=0;i<pos.count;i++)assert(!inCorridor(pos.getX(i),pos.getZ(i)),"no grass silhouette overlaps the existing approaches");
const soilAlpha=root.getObjectByName("Courtyard · shallow underground profile").geometry.attributes.color;
const meanSoilAlpha=Array.from({length:soilAlpha.count},(_,i)=>soilAlpha.getW(i)).reduce((a,b)=>a+b,0)/soilAlpha.count;
assert(meanSoilAlpha<.52&&meanSoilAlpha>.38,"soften exposed shoulder, retain visible soil thickness");
const bytes=turf.material.map.image.data,channel=[];
for(let i=1;i<bytes.length;i+=4)channel.push(bytes[i]/255);
const texMean=channel.reduce((a,b)=>a+b,0)/channel.length,texStd=Math.sqrt(channel.reduce((a,b)=>a+(b-texMean)**2,0)/channel.length);
assert(Math.abs(texMean-.7524)<.025&&texStd>.13,"more granular grass without shifting approved average pigment");
const digest=createHash("sha256");
for(const name of ["Courtyard · shallow underground profile","Courtyard · connected grout bed","Courtyard · asymmetric grass perimeter"]){
 const g=root.getObjectByName(name).geometry;
 digest.update(Buffer.from(g.attributes.position.array.buffer));
}
const groundHash=digest.digest("hex");
assert.equal(groundHash,"8109f68106a51fcf48dfd74dbb3c999775c59be9049e1da9c70b55d58e16144d","soil, grout and turf footprint positions identical to V74");
const pp=stone.geometry.attributes.position,core=[];
for(let i=0;i<pp.count;i++)if(courtyardInside(pp.getX(i),pp.getZ(i),.9))core.push([pp.getX(i),pp.getY(i),pp.getZ(i)].join(","));
const coreHash=createHash("sha256").update(core.sort().join(";")).digest("hex");
assert.equal(coreHash,"41f176a4d97daa1578fc3ba3930d6ae322743ef0b1c2a186ef3a21c3a8a65795","all inner stone vertices identical to V74");
assert(stone.userData.softenedLipVertices>15&&stone.userData.sunkLipVertices>30,"localized softened/sunken rim");
console.log(JSON.stringify({sparse,dense,bareRatio,lushRatio,maxConnectorSoil,blades:s.blades,tufts:s.tufts,sectorBlades:s.sectorBlades,jointRoots:s.jointRoots.length,rootChecks,silhouetteChecks:pos.count,meanSoilAlpha,texMean,texStd,overgrownLip,fineBlades:s.fineBlades,edgeLeaves:s.edgeLeaves,triangleCount:pos.count/3,unchangedGroundPositionHash:groundHash,unchangedCoreStoneHash:coreHash,softenedLipVertices:stone.userData.softenedLipVertices,sunkLipVertices:stone.userData.sunkLipVertices,heightP10:h[Math.floor(h.length*.1)],heightP90:h[Math.floor(h.length*.9)]},null,2));
ground.dispose();
