import * as T from "three";

/** Static street-side practical for the adjacent arcade and vending cabinets.
 * Scene sibling: deliberately not part of the GLB's bounds or picking tree.
 * No shadow map, extra render loop, external resource, or animated state. */
export function createStreetLamp(side:"right"|"left"="right"){
 const root=new T.Group();root.name=side==="left"?"BINIO left street lamp":"BINIO street lamp";
 const slate=new T.MeshStandardMaterial({color:0x35424b,metalness:.65,roughness:.46});
 const graphite=new T.MeshStandardMaterial({color:0x1f2830,metalness:.28,roughness:.72});
 const nickel=new T.MeshStandardMaterial({color:0x879395,metalness:.72,roughness:.39});
 const paving=new T.MeshStandardMaterial({color:0x8b9192,metalness:0,roughness:.91});
 const cream=new T.MeshStandardMaterial({color:0xffe9c9,emissive:0xffdda0,emissiveIntensity:.78,roughness:.52});
 const materials=[slate,graphite,nickel,paving,cream],geometries=new Set<T.BufferGeometry>();
 function mesh(geometry:T.BufferGeometry,material:T.Material,x:number,y:number,z:number){
  geometries.add(geometry);const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;root.add(m);return m;
 }
 const poleX=4.98,poleZ=-3.17;
 // Continue the machines' existing sidewalk pad toward the back corner.
 // Pole/footing stay beyond the arcade, with no object in either screen path.
 if(side==="left"){
  // The prize pad already reaches z=-3.21; add only the missing
  // rear strip, rather than overlapping two sets of paving faces.
  mesh(new T.BoxGeometry(.94,.15,.28),graphite,4.99,.08,-3.35);
  const extensionPaver=new T.BoxGeometry(.452,.095,.264);
  for(const x of [4.754,5.226])mesh(extensionPaver,paving,x,.20,-3.35);
 }else{
  mesh(new T.BoxGeometry(.94,.15,.69),graphite,4.99,.08,-3.145);
  const paver=new T.BoxGeometry(.452,.095,.334);
  for(const x of [4.754,5.226])for(const z of [-3.32,-2.97])mesh(paver,paving,x,.20,z);
 }
 function cylinder(top:number,bottom:number,height:number,material:T.Material,x:number,y:number,z:number){
  return mesh(new T.CylinderGeometry(top,bottom,height,12,1),material,x,y,z);
 }
 cylinder(.177,.215,.14,graphite,poleX,.312,poleZ);
 cylinder(.096,.121,.30,slate,poleX,.485,poleZ);
 cylinder(.067,.088,4.18,slate,poleX,2.70,poleZ);
 cylinder(.073,.073,.045,nickel,poleX,.635,poleZ);
 cylinder(.069,.069,.052,nickel,poleX,4.72,poleZ);
 // A slender, gently curved arm extends overhead toward both cabinets.
 const path=new T.CatmullRomCurve3([
  new T.Vector3(poleX,4.77,poleZ),new T.Vector3(poleX,5.07,-3.04),
  new T.Vector3(5.14,5.24,-2.73),new T.Vector3(5.38,5.29,-2.34),new T.Vector3(5.60,5.20,-1.98)]);
 mesh(new T.TubeGeometry(path,12,.052,8,false),slate,0,0,0);
 const hx=5.60,hz=-1.98;
 const housing=cylinder(.12,.176,.13,graphite,hx,5.13,hz);housing.scale.z=1.28;
 const lip=cylinder(.176,.176,.036,nickel,hx,5.052,hz);lip.scale.z=1.28;
 const diffuser=cylinder(.145,.145,.035,cream,hx,5.018,hz);diffuser.scale.z=1.28;
 for(const piece of [housing,lip,diffuser])piece.rotation.y=.70;
 // The shade is just above/forward of the two authored display planes at
 // x≈5.14 and 5.39, z≈-2.25 and -1.47. The broad soft cone covers both.
 const light=new T.SpotLight(0xffe3be,30,7.2,.86,.82,2);
 light.name="Shared arcade and vending street practical";
 light.position.set(hx,4.98,hz);light.target.position.set(5.17,1.38,-1.83);light.castShadow=false;
 root.add(light,light.target);
 // Exact mirror across the studio centerline: same Z, Y and height,
 // opposite X. The preceding short prize lamp was removed from the GLB.
 // Aim the same broad spot toward the three left cabinets, not a doorway.
 if(side==="left"){
  root.scale.x=-1;
  light.name="Shared left arcade and prize street practical";
  light.target.position.z=-1.12;
 }
 let disposed=false;
 return {root,light,setTheme(dark:boolean){light.intensity=dark?98:34;cream.emissiveIntensity=dark?2.4:.72},dispose(){if(disposed)return;disposed=true;root.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());light.dispose();root.clear()}};
}
