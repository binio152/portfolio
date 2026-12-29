import { StrictMode, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { StoryOverlay } from "../story-ui/StoryOverlay";
import { SceneBridge } from "../story-ui/SceneBridge";
import { DesktopOnly } from "../story-ui/DesktopOnly";
import "../index.css";

// Narrow screens and phone-shaped landscape touch devices are static.
// Do not exclude wide touch-enabled desktop/laptop displays.
const mobile = "(max-width: 800px), (pointer: coarse) and (max-width: 1100px) and (max-height: 600px)";
const subscribe = (callback:()=>void)=>{
  const query=window.matchMedia(mobile);
  query.addEventListener("change",callback);
  return()=>query.removeEventListener("change",callback);
};
const snapshot=()=>window.matchMedia(mobile).matches;
function Demo(){
  const staticOnly=useSyncExternalStore(subscribe,snapshot,()=>true);
  return staticOnly?<DesktopOnly/>:<StoryOverlay scene={state=><SceneBridge state={state}/>}/>;
}

createRoot(document.getElementById("root")!).render(<StrictMode><Demo/></StrictMode>);
