import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { StoryScene } from "../three/StoryScene";
import type { Chapter, StoryState } from "./types";

// Gallery = experience/certificates, editor workstation = projects,
// equipment shelf = technical skills. Existing portfolio content is unchanged.
const zones: Chapter[] = ["seoul", "desk", "laptop"];
const target = (chapter: Chapter) => chapter === "seoul" || chapter === "wall" ? 0 :
  chapter === "desk" ? 1 : chapter === "laptop" ? 2 : null;

/** A single persistent renderer. Navigation is a command/receipt pair, not a
 * scroll position. No content commits on a stale arrival or canceled motion. */
export function SceneBridge({state}: {state:StoryState}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const renderer=useRef<StoryScene|null>(null);
  const latest=useRef(state);
  const [status,setStatus]=useState<"loading"|"ready"|"fallback">("loading");
  useLayoutEffect(()=>{latest.current=state},[state]);
  useEffect(()=>{
    let live=true;
    const el=canvas.current;
    if(!el){setStatus("fallback"); return}
    import("../three/StoryScene").then(({createStoryScene})=>{
      if(!live)return;
      const scene=createStoryScene(el,ready=>{
        if(live)setStatus(ready?"ready":"fallback");
      },index=>{
        if(live)latest.current.showDetails(index===null?"overview":zones[index]??"overview");
      });
      if(!scene){setStatus("fallback");return}
      renderer.current=scene;
      scene.setTheme(latest.current.theme);
    }).catch(()=>{if(live)setStatus("fallback")});
    return()=>{live=false;renderer.current?.dispose();renderer.current=null};
  },[]);
  useEffect(()=>{renderer.current?.setTheme(state.theme)},[state.theme]);
  const request=state.request;
  useEffect(()=>{
    if(!request||status==="loading")return;
    let live=true;
    const finish=(success:boolean)=>{if(live)latest.current.onArrive(request.key,success)};
    const scene=renderer.current;
    if(status==="fallback"||!scene){finish(true);return}
    const goal=target(request.chapter);
    void scene.navigate(goal,{reducedMotion:state.reducedMotion}).then(finish,()=>finish(false));
    return()=>{live=false};
  },[request,status,state.reducedMotion]);
  const poster=target(request?.chapter??state.chapter)??0;
  return <div className="tx-scene-viewport">
    {status!=="ready"&&<img src={`/atelier/chapter-${poster+1}.webp`} alt="" />}
    <canvas ref={canvas} aria-hidden="true" style={{opacity:status==="ready"?1:0,pointerEvents:status==="ready"?"auto":"none"}}/>
  </div>
}
