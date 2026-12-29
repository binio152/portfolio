import * as T from "three";
import { Parts } from "./Parts";
import type {FloorPoint} from "./navigation";

// Original miniature traveler. Matte hair, a blue jacket and canvas satchel;
// the low-poly assemblies remain merged into six articulated meshes.
export function makeExplorer(parent:T.Object3D,material:T.Material){
 const root=new T.Group();parent.add(root);root.scale.setScalar(1.12);
 const b=new Parts(),navy=0x303a4b,jacket=0x527c89,trim=0x89b0ad,bag=0x987a61,skin=0xe9b59b,hair=0x292e3a;
 b.drum(jacket,[0,.58,0],.205,.43,.25);
 b.box(bag,[0,.59,-.243],[.42,.47,.24],.075);
 b.box(0xc7a78b,[0,.68,-.366],[.36,.155,.055],.025);
 b.drum(trim,[0,.79,0],.226,.095);
 b.box(bag,[-.12,.68,.205],[.075,.28,.06],.018,[0,0,-.17]);
 b.box(navy,[0,.54,.223],[.018,.275,.015]);
 const torso=b.finish(root,material);
 b.bead(hair,[0,.24,-.055],.298);
 b.box(skin,[0,.191,.092],[.486,.395,.405],.156);
 for(const s of [-1,1]){
  b.bead(skin,[.24*s,.19,.036],.052);
  b.box(navy,[.109*s,.206,.285],[.044,.063,.026],.02);
  b.box(0xd79586,[.137*s,.145,.277],[.06,.021,.016]);
 }
 // Asymmetric soft fringe and swept side-locks are built into the hair mesh.
 b.bead(hair,[0,.365,-.015],.287);
 b.box(hair,[-.098,.35,.224],[.265,.145,.126],.065,[0,0,-.25]);
 b.box(hair,[.157,.337,.205],[.14,.19,.105],.045,[0,0,.3]);
 const head=b.finish(torso,material,[0,.838,0]);
 const limbs=[-1,1].map(s=>{
  b.box(navy,[0,-.112,0],[.154,.285,.178],.04);
  b.box(0x4a4750,[0,-.258,.034],[.19,.158,.275],.047);
  b.box(0x988c83,[0,-.329,.034],[.19,.041,.275],.018);
  const leg=b.finish(root,material,[s*.119,.35,0]);
  b.drum(jacket,[0,-.109,0],.079,.266,.1);
  b.bead(skin,[0,-.275,0],.074);
  const arm=b.finish(torso,material,[s*.266,.707,0]);arm.rotation.z=s*.18;
  return{leg,arm,s};
 });
 // A tiny, soft two-band contact patch moves with the figure. This avoids
 // rebuilding the room's shadow map on every footfall.
 root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=false});
 const shadowMat=new T.MeshBasicMaterial({color:0x243044,transparent:true,opacity:.17,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const outerMat=shadowMat.clone();outerMat.opacity=.08;
 const shadow=new T.Mesh(new T.CircleGeometry(1,20),shadowMat),outer=new T.Mesh(new T.CircleGeometry(1,20),outerMat);
 for(const [mesh,s] of [[outer,1],[shadow,.76]] as const){mesh.rotation.x=-Math.PI/2;mesh.scale.set(.39*s,.27*s,1);mesh.receiveShadow=false;parent.add(mesh)}
 return{
  pose(point:FloorPoint,yaw:number,distance:number,walking:boolean){
   const stride=walking?Math.sin(distance*10.2):0;
   const rug=point.z>2.24&&point.z<3.75?T.MathUtils.clamp((3.77-Math.abs(point.x))/.23,0,1):0;
   const ground=-1.224+0.084*rug;
   root.position.set(point.x,ground,point.z);root.rotation.y=yaw;
   shadow.position.set(point.x,ground+.002,point.z);outer.position.set(point.x,ground-.001,point.z);
   torso.position.y=walking?.043*Math.abs(stride):0;
   head.rotation.y=walking?-.12+.08*stride:0;head.rotation.x=walking?.03:-.08;
   for(const{leg,arm,s}of limbs){leg.rotation.x=stride*s*.49;arm.rotation.x=-stride*s*.39-.12}
  },
  dispose(){shadowMat.dispose();outerMat.dispose()}
 };
}
