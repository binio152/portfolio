import * as T from "three";

/** Static street-side fixture, intentionally unlit in both themes.
 * Scene sibling: deliberately not part of the GLB's bounds or picking tree.
 * No shadow map, extra render loop, external resource, or animated state. */
export function createStreetLamp(side:"right"|"left"="right"){
 const root=new T.Group();root.name=side==="left"?"BINIO left street lamp":"BINIO street lamp";
 const slate=new T.MeshStandardMaterial({color:0x35424b,metalness:.65,roughness:.46});
 const graphite=new T.MeshStandardMaterial({color:0x1f2830,metalness:.28,roughness:.72});
 const nickel=new T.MeshStandardMaterial({color:0x879395,metalness:.72,roughness:.39});
 const cream=new T.MeshStandardMaterial({name:"Street lamp · unlit diffuser",color:0xbeb6a8,emissive:0x000000,emissiveIntensity:0,roughness:.68});
 const materials=[slate,graphite,nickel,cream],geometries=new Set<T.BufferGeometry>();
 function mesh(geometry:T.BufferGeometry,material:T.Material,x:number,y:number,z:number){
  geometries.add(geometry);const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;root.add(m);return m;
 }
 const poleX=4.98,poleZ=-3.17;
 // The continuous matched sidewalk is now owned by exterior-details.
 // Keep the same pole, bracket, lamp and footprint geometry.
 function cylinder(top:number,bottom:number,height:number,material:T.Material,x:number,y:number,z:number){
  return mesh(new T.CylinderGeometry(top,bottom,height,12,1),material,x,y,z);
 }
 cylinder(.215,.26,.16,graphite,poleX,.322,poleZ);
 cylinder(.125,.151,.30,slate,poleX,.485,poleZ);
 cylinder(.090,.118,4.40,slate,poleX,2.81,poleZ);
 cylinder(.098,.098,.050,nickel,poleX,.635,poleZ);
 cylinder(.094,.094,.058,nickel,poleX,4.94,poleZ);
 // A slender, gently curved arm extends overhead toward both cabinets.
 const path=new T.CatmullRomCurve3([
  new T.Vector3(poleX,4.99,poleZ),new T.Vector3(poleX,5.29,-3.04),
  new T.Vector3(5.14,5.46,-2.73),new T.Vector3(5.38,5.51,-2.34),new T.Vector3(5.60,5.42,-1.98)]);
 mesh(new T.TubeGeometry(path,12,.067,8,false),slate,0,0,0);
 const hx=5.60,hz=-1.98;
 const housing=cylinder(.155,.240,.17,graphite,hx,5.35,hz);housing.scale.z=1.28;
 const lip=cylinder(.240,.240,.046,nickel,hx,5.254,hz);lip.scale.z=1.28;
 const diffuser=cylinder(.200,.200,.045,cream,hx,5.215,hz);diffuser.scale.z=1.28;
 for(const piece of [housing,lip,diffuser])piece.rotation.y=.70;
 // The shade is just above/forward of the two authored display planes at
 // x≈5.14 and 5.39, z≈-2.25 and -1.47. The broad soft cone covers both.
 const light=new T.SpotLight(0xffe8c9,0,8.5,.99,.92,2);light.visible=false;
 light.name="Shared arcade and vending street practical";
 light.position.set(hx,5.18,hz);light.target.position.set(7.25,.05,-1.83);light.castShadow=false;
 root.add(light,light.target);
 // Exact mirror across the studio centerline: same Z, Y and height,
 // opposite X. The preceding short prize lamp was removed from the GLB.
 // Aim the same broad spot toward the three left cabinets, not a doorway.
 if(side==="left"){
  root.scale.x=-1;
  light.name="Shared left arcade and prize street practical";
  light.target.position.set(5.55,.45,-1.12);
 }
 let disposed=false;
 return {root,light,setTheme(_dark:boolean){light.intensity=0;light.visible=false;cream.emissiveIntensity=0},dispose(){if(disposed)return;disposed=true;root.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());light.dispose();root.clear()}};
}
