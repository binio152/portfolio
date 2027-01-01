import * as T from "three";

/** A visual-only sky cue: project the actual key-light direction into
 * the camera's right/up basis. It is a CSS backdrop marker, not a new
 * light, 3D mesh, camera target, or screen-space overlay on the studio. */
export function sunsetSkyDirection(camera:T.Camera,direction:T.Vector3,fit:number){
 const m=camera.matrixWorld.elements,length=Math.max(1e-6,direction.length());
 const x=direction.x/length,y=direction.y/length,z=direction.z/length;
 const right=m[0]*x+m[1]*y+m[2]*z,up=m[4]*x+m[5]*y+m[6]*z;
 const visibility=1-T.MathUtils.smoothstep(fit,.08,.55);
 return{
  x:T.MathUtils.clamp(50+right*39,8,92),
  y:T.MathUtils.clamp(24-up*16,7,26),
  visibility,edgeX:right<0?-1.1:101.1,edgeVisibility:visibility*T.MathUtils.smoothstep(Math.abs(right),.20,.48),
 };
}
