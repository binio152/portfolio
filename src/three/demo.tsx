import { StrictMode, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { StoryOverlay } from "../story-ui/StoryOverlay";
import { SceneBridge } from "../story-ui/SceneBridge";
import { DesktopOnly } from "../story-ui/DesktopOnly";
import "../index.css";

// Touch-capable devices can enter 3D in either orientation; the bridge's
// actual WebGL2/load capability governs fallback. Keep old narrow mouse-only
// desktop fallback, and never tear down a phone scene on orientation change.
const mobile = "(max-width: 800px)";
const hasTouch=()=>navigator.maxTouchPoints>0||window.matchMedia("(any-pointer: coarse)").matches;
const subscribe = (callback:()=>void)=>{
  const query=window.matchMedia(mobile);
  query.addEventListener("change",callback);
  return()=>query.removeEventListener("change",callback);
};
const snapshot=()=>window.matchMedia(mobile).matches&&!hasTouch();
function Demo(){
  const staticOnly=useSyncExternalStore(subscribe,snapshot,()=>true);
  return staticOnly?<DesktopOnly/>:<StoryOverlay scene={state=><SceneBridge state={state}/>}/>;
}

createRoot(document.getElementById("root")!).render(<StrictMode><Demo/></StrictMode>);
