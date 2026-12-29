import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from "react";
import type {StoryScene} from "../three/StoryScene";
import type {ScreenProjection} from "../three/screen-types";
import type {StoryState} from "./types";
import {ScreenContent} from "./ScreenContent";
export function screenPlacement(p:ScreenProjection):CSSProperties|null{
 if(!p.visible)return null;
 const [x,y]=p.topLeft,[rx,ry]=p.topRight,[bx,by]=p.bottomLeft;
 const w=Math.hypot(rx-x,ry-y),h=Math.hypot(bx-x,by-y);
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<235||h<(p.id==="contact"&&w/h>=3?155:210))return null;
 if(p.id==="projects"&&(w<580||h<470))return null;
 const width=Math.round(w),height=Math.round(h);
 return{width,height,transform:"matrix("+[(rx-x)/width,(ry-y)/width,(bx-x)/height,(by-y)/height,x,y].join(",")+")"};
}
export function SceneBridge({state}:{state:StoryState}){
 const canvas=useRef<HTMLCanvasElement>(null),renderer=useRef<StoryScene|null>(null),latest=useRef(state);
 const [status,setStatus]=useState<"loading"|"ready"|"fallback">("loading"),[projection,setProjection]=useState<ScreenProjection|null>(null);
 useLayoutEffect(()=>{latest.current=state},[state]);
 useEffect(()=>{
  let live=true;const el=canvas.current;if(!el){setStatus("fallback");return}
  import("../three/StoryScene").then(({createStoryScene})=>{
   if(!live)return;
   const scene=createStoryScene(el,ready=>{if(live){setStatus(ready?"ready":"fallback");if(!ready)setProjection(null)}},
    (id,source,trusted)=>{if(live)latest.current.showDetails(id??"overview",source,trusted)},p=>{if(live)setProjection(p)});
   if(!scene){setStatus("fallback");return}renderer.current=scene;scene.setTheme(latest.current.theme);
  }).catch(()=>{if(live)setStatus("fallback")});
  return()=>{live=false;renderer.current?.dispose();renderer.current=null};
 },[]);
 useEffect(()=>{renderer.current?.setTheme(state.theme)},[state.theme]);
 const request=state.request;
 useEffect(()=>{
  if(!request||status==="loading")return;
  let live=true;const finish=(ok:boolean)=>{if(live)latest.current.onArrive(request.key,ok)};
  const scene=renderer.current;
  if(status==="fallback"||!scene){finish(true);return}
  void scene.navigate(request.chapter==="overview"?null:request.chapter,{reducedMotion:state.reducedMotion}).then(finish,()=>finish(false));
  return()=>{live=false}
 },[request,status,state.reducedMotion]);
 const visible=state.chapter!=="overview"&&!state.request&&status!=="loading";
 const placement=visible&&status==="ready"&&projection?.id===state.chapter?screenPlacement(projection):null;
 return <div className="tx-scene-viewport tx-device-viewport" data-status={status}>
  {status!=="ready"&&<img className="tx-device-poster" src="/atelier/chapter-1.webp" alt=""/>}
  <canvas ref={canvas} aria-hidden="true" style={{opacity:status==="ready"?1:0,pointerEvents:status==="ready"?"auto":"none"}}/>
  {visible&&state.chapter!=="overview"&&<div className="tx-device-host" data-mapped={!!placement} style={placement??undefined}>
   <ScreenContent key={state.chapter} id={state.chapter} locale={state.locale} onBack={trusted=>state.goTo("overview",trusted)} onAction={state.playAction}/>
  </div>}
 </div>
}
