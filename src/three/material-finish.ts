import * as T from "three";

/**
 * Original, deterministic baked-look material finish.
 * Four small orthographic contact masks share one RGBA texture. The masks are
 * generated once from the room's primitive footprints, not screen-space AO:
 * no extra render pass, geometry, download, or dependency. Existing live key
 * shadows/character motion remain independent.
 */
const size=192;
const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
function softBox(x:number,y:number,cx:number,cy:number,hx:number,hy:number,falloff:number){
  const dx=Math.max(0,Math.abs(x-cx)-hx),dy=Math.max(0,Math.abs(y-cy)-hy);
  const t=clamp01(1-Math.hypot(dx,dy)/falloff);
  return t*t*(3-2*t);
}
function softPoint(x:number,y:number,cx:number,cy:number,r:number,falloff:number){
  const t=clamp01(1-Math.max(0,Math.hypot(x-cx,y-cy)-r)/falloff);
  return t*t*(3-2*t);
}
function smoothEdge(value:number,edge:number,r:number){
  const t=clamp01(1-Math.abs(value-edge)/r);
  return t*t*(3-2*t);
}
function createContactTexture(){
  const data=new Uint8Array(size*size*4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const u=(i+.5)/size,v=(j+.5)/size;
    // Orthographic floor, desk, left wall and rear wall contact coverage.
    const x=-5.6+u*10.8,z=-3.5+v*7.65;
    const px=-4.05+u*8.1,pz=-2.55+v*5.1;
    const wy=-1.36+v*6.1,lz=-3.5+u*7.65;
    let floor=.12*softBox(x,z,0,0,3.75,2.35,1.1);
    for(const lx of [-3.49,3.49])for(const lz of [-2.07,2.07])
      floor+=.16*softBox(x,z,lx,lz,.20,.19,.36);
    floor+=.17*softBox(x,z,-4.62,3.01,.70,.32,.42);
    floor+=.22*softPoint(x,z,4.55,-2.52,.34,.42);
    floor+=.11*smoothEdge(x,-5.36,.85)+.12*smoothEdge(z,-3.25,.75);
    floor+=.06*softBox(x,z,0,3,3.75,.85,.26);
    let desk=.09*softBox(px,pz,.20,.39,2.6,1.32,.23);
    desk+=.19*softBox(px,pz,.45,-1.03,.56,.30,.30);
    desk+=.15*softBox(px,pz,-2.47,-.82,.42,.28,.30);
    desk+=.12*softBox(px,pz,.45,.60,1.29,.43,.22);
    desk+=.13*softBox(px,pz,2.10,.60,.22,.31,.22);
    desk+=.14*softPoint(px,pz,3.12,-1.21,.29,.24);
    desk+=.20*softPoint(px,pz,3.05,.50,.18,.22);
    desk+=.17*softBox(px,pz,-2.48,.67,.52,.38,.23);
    // Static wall contact near baseboards, shelving and window frame.
    let left=.15*smoothEdge(wy,-1.18,1.0)+.09*smoothEdge(lz,-3.24,.9);
    left+=.13*softBox(lz,wy,.82,1.22,1.64,2.44,.40);
    let rear=.15*smoothEdge(wy,-1.18,1.0)+.09*smoothEdge(x,-5.36,.9);
    rear+=.13*softBox(x,wy,3.03,2.69,1.72,1.61,.46);
    for(const hx of [-5.02,-2.91,-.81,1.24])rear+=.05*softBox(x,wy,hx,2.1,.055,2.06,.25);
    const k=(j*size+i)*4;
    data[k]=Math.round(clamp01(floor)*255);
    data[k+1]=Math.round(clamp01(desk)*255);
    data[k+2]=Math.round(clamp01(left)*255);
    data[k+3]=Math.round(clamp01(rear)*255);
  }
  const texture=new T.DataTexture(data,size,size,T.RGBAFormat);
  texture.minFilter=texture.magFilter=T.LinearFilter;
  texture.generateMipmaps=false;
  texture.needsUpdate=true;
  return texture;
}
export function applyStudioFinish(material:T.MeshToonMaterial){
  const contact=createContactTexture();
  material.onBeforeCompile=shader=>{
    shader.uniforms.studioContact={value:contact};
    shader.vertexShader=shader.vertexShader.replace("#include <common>",
      "#include <common>\nvarying vec3 studioPosition; varying vec3 studioNormal;")
      .replace("#include <begin_vertex>",
      "#include <begin_vertex>\nstudioPosition=(modelMatrix*vec4(transformed,1.0)).xyz; studioNormal=normalize(mat3(modelMatrix)*normal);");
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
      uniform sampler2D studioContact;
      varying vec3 studioPosition;
      varying vec3 studioNormal;
      // Restrained broad wood/paper grain; no random pixel noise.
      float studioGrain(vec2 p){
        float flow=p.y+0.035*sin(p.x*2.1)+0.012*sin(p.x*7.0+p.y*3.0);
        return 0.58*sin(flow*34.0)+0.28*sin(flow*79.0+p.x*1.4)+0.14*sin(flow*11.0);
      }
      float studioMask(vec3 p,vec3 n){
        if(n.y>.75 && p.y>-1.27 && p.y< -1.13){
          vec2 uv=vec2((p.x+5.6)/10.8,(p.z+3.5)/7.65);
          float ao=texture2D(studioContact,clamp(uv,0.0,1.0)).r;
          float edge=smoothstep(-5.3,1.5,p.x)*smoothstep(-3.2,3.4,p.z);
          float grain=p.y< -1.20?studioGrain(p.xz)*.027:studioGrain(p.zx)*.009;
          return 0.99+0.065*edge-ao*.88+grain;
        }
        if(n.y>.75 && p.y>.05 && p.y<.14 && abs(p.x)<4.04 && abs(p.z)<2.52){
          vec2 uv=vec2((p.x+4.05)/8.1,(p.z+2.55)/5.1);
          float ao=texture2D(studioContact,clamp(uv,0.0,1.0)).g;
          float broad=0.065*(1.0-smoothstep(-2.2,1.9,p.z))*smoothstep(-4.0,0.0,p.x);
          float grain=p.y<.08?studioGrain(p.xz)*.032:0.0;
          return 1.0+broad-ao*.91+grain;
        }
        if(n.x>.8 && p.x>-5.40 && p.x< -5.25){
          vec2 uv=vec2((p.z+3.5)/7.65,(p.y+1.36)/6.1);
          float wash=0.13*smoothstep(-.9,4.2,p.y)*smoothstep(-3.2,3.5,p.z);
          return 0.98+wash-texture2D(studioContact,clamp(uv,0.0,1.0)).b*.94;
        }
        if(n.z>.8 && p.z>-3.165 && p.z< -3.142 && p.x>-5.0 && p.x<1.26 && p.y>.06 && p.y<4.12){
          // A broad hand-painted sky gradient across the window's inner face.
          return .92+0.20*smoothstep(.15,4.0,p.y)+0.05*smoothstep(-4.95,.9,p.x);
        }
        if(n.z>.8 && p.z>-3.30 && p.z< -3.16){
          vec2 uv=vec2((p.x+5.6)/10.8,(p.y+1.36)/6.1);
          return 0.99+0.085*smoothstep(-1.2,4.3,p.y)-texture2D(studioContact,clamp(uv,0.0,1.0)).a*.94;
        }
        return 1.0;
      }`)
      .replace("#include <color_fragment>",
      "#include <color_fragment>\ndiffuseColor.rgb*=studioMask(studioPosition,normalize(studioNormal));");
  };
  material.customProgramCacheKey=()=>"studio-contact-v1";
  return ()=>contact.dispose();
}
