import * as T from "three";

/** Replace only the authored 24-vertex square indicator on the moving
 * receiver pivot. The dish, support, animator, and original GLB remain
 * unchanged. A short cream feed points along the actual dish axis. */
export function refineSunsetReceiver(root:T.Object3D){
 const feed=root.getObjectByName("BillboardTourCyanStatusMovingPart");
 const dish=root.getObjectByName("BroadcastSignalDish");
 if(!(feed instanceof T.Mesh)||!(dish instanceof T.Mesh)||feed.geometry.attributes.position.count!==24||Array.isArray(feed.material)||
    !(feed.material instanceof T.MeshStandardMaterial)||feed.material.name!=="Signal Halo · vivid turquoise core")return false;
 root.updateMatrixWorld(true);
 feed.geometry.computeBoundingBox();dish.geometry.computeBoundingBox();
 const center=feed.geometry.boundingBox!.getCenter(new T.Vector3()),size=feed.geometry.boundingBox!.getSize(new T.Vector3());
 const dishCenter=dish.localToWorld(dish.geometry.boundingBox!.getCenter(new T.Vector3()));
 const axis=feed.worldToLocal(dishCenter).sub(center).normalize();
 if(axis.lengthSq()<.9)return false;
 const radius=Math.min(size.x,size.y,size.z)*.42,length=Math.max(size.x,size.y,size.z)*.33;
 const orientation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis);
 const body=new T.CapsuleGeometry(radius,length,4,16);
 body.applyQuaternion(orientation);body.translate(center.x,center.y,center.z);
 const face=feed.material.clone();face.name="Receiver · restrained cyan indicator";face.emissiveIntensity=.42;
 const tip=new T.Mesh(new T.CylinderGeometry(radius*.48,radius*.48,.009,16),face);
 tip.name="Receiver · tiny self-lit tip";tip.quaternion.copy(orientation);
 tip.position.copy(center).addScaledVector(axis,-(length*.5+radius*.86));
 tip.raycast=()=>{};tip.castShadow=false;
 const old=feed.geometry;feed.geometry=body;
 feed.material=new T.MeshStandardMaterial({name:"Receiver · weathered cream feed",color:0xc2b39d,roughness:.70,metalness:.08});
 feed.add(tip);
 old.dispose();
 return true;
}
