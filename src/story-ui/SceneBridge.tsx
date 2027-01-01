import {useEffect,useLayoutEffect,useRef,useState,useSyncExternalStore,type CSSProperties} from "react";
import {ArrowRight,Box} from "lucide-react";
import {local} from "./data";
import type {RoomLoadProgress} from "../three/room-asset";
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
const mobileSheetQuery="(max-width: 800px), (pointer: coarse) and (max-width: 1100px) and (max-height: 600px)";
const subscribeMobileSheet=(callback:()=>void)=>{const q=matchMedia(mobileSheetQuery);q.addEventListener("change",callback);return()=>q.removeEventListener("change",callback)};
const mobileSheetSnapshot=()=>matchMedia(mobileSheetQuery).matches;
export function SceneBridge({state}:{state:StoryState}){
 const mobileSheet=useSyncExternalStore(subscribeMobileSheet,mobileSheetSnapshot,()=>false);
 const canvas=useRef<HTMLCanvasElement>(null),renderer=useRef<StoryScene|null>(null),latest=useRef(state);
 const [loadProgress,setLoadProgress]=useState<RoomLoadProgress|{phase:"module"|"frame"}>({phase:"module"});
 const [status,setStatus]=useState<"loading"|"ready"|"fallback">("loading"),[projection,setProjection]=useState<ScreenProjection|null>(null),[retryKey,setRetryKey]=useState(0);
 useLayoutEffect(()=>{latest.current=state},[state]);
 useEffect(()=>{
  let live=true;const el=canvas.current;if(!el){setStatus("fallback");return}
  // Bound module/first-frame stalls, while real byte activity or an actual
  // preparation phase can renew the inactivity window, never past 60s total.
  const startedAt=performance.now();let timeout=0,lastLoaded=0;
  const arm=()=>{window.clearTimeout(timeout);timeout=window.setTimeout(()=>{if(live){live=false;renderer.current?.dispose();renderer.current=null;setProjection(null);setStatus("fallback")}},Math.max(0,Math.min(22000,60000-(performance.now()-startedAt))))};
  arm();
  import("../three/StoryScene").then(({createStoryScene})=>{
   if(!live)return;
   const scene=createStoryScene(el,ready=>{if(live){window.clearTimeout(timeout);setStatus(ready?"ready":"fallback");if(!ready)setProjection(null)}},
    (id,source,trusted)=>{if(live)latest.current.showDetails(id??"overview",source,trusted)},p=>{if(live)setProjection(p)},{initiallyInteractive:latest.current.started,onIntroStart:()=>{if(live)latest.current.onIntroStart()},onIntroSettle:()=>{if(live)latest.current.onIntroSettle()},onLoadProgress:progress=>{if(live){if(progress.phase==="prepare"||progress.phase==="frame"||(progress.phase==="download"&&progress.loaded>lastLoaded)){if(progress.phase==="download")lastLoaded=progress.loaded;arm()}setLoadProgress(progress)}}});
   if(!scene){window.clearTimeout(timeout);setStatus("fallback");return}renderer.current=scene;scene.setTheme(latest.current.theme);
  }).catch(()=>{if(live){window.clearTimeout(timeout);setStatus("fallback")}});
  return()=>{live=false;window.clearTimeout(timeout);renderer.current?.dispose();renderer.current=null};
 },[retryKey]);
 useEffect(()=>{renderer.current?.setTheme(state.theme)},[state.theme]);
 useEffect(()=>{renderer.current?.setInteractive(state.started)},[state.started]);
 const request=state.request;
 useEffect(()=>{
  if(!request||status==="loading")return;
  let live=true;const finish=(ok:boolean)=>{if(live)latest.current.onArrive(request.key,ok)};
  const scene=renderer.current;
  if(status==="fallback"||!scene){finish(true);return}
  // StoryScene samples the live media query and handles changes mid-flight.
  // Replaying the same request on a React preference update can re-enter
  // an already-arrived device and create an unnecessary exterior detour.
  void scene.navigate(request.chapter==="overview"?null:request.chapter,{source:request.source}).then(finish,()=>finish(false));
  return()=>{live=false}
 },[request,status]);
 const visible=state.started&&state.chapter!=="overview"&&!state.request&&status!=="loading";
 const placement=!mobileSheet&&visible&&status==="ready"&&projection?.id===state.chapter?screenPlacement(projection):null;
 const l=(vi:string,en:string,ko:string)=>local(state.locale,vi,en,ko);
 const retry3D=(trusted:boolean)=>{if(status!=="fallback")return;if(state.started)state.goTo("overview",trusted);setProjection(null);setLoadProgress({phase:"module"});setStatus("loading");setRetryKey(n=>n+1)};
 const pct=loadProgress.phase==="download"&&typeof loadProgress.total==="number"&&Number.isFinite(loadProgress.total)&&loadProgress.total>0?Math.min(100,Math.max(0,Math.floor(loadProgress.loaded/loadProgress.total*100))):null;
 // Bytes are the only measurable percentage. Material preparation and first
 // render are honest named phases, never a second percentage or a reset.
 const progressMode=pct!==null?"measured":loadProgress.phase==="prepare"||loadProgress.phase==="frame"?"processing":"waiting";
 const phaseText=loadProgress.phase==="module"?l("Đang khởi tạo","Initializing","초기화 중"):loadProgress.phase==="download"?l("Đang tải mô hình","Downloading model","모델 다운로드 중"):loadProgress.phase==="prepare"?l("Đang chuẩn bị vật liệu","Preparing materials","재질 준비 중"):l("Đang dựng cảnh","Rendering scene","장면 렌더링 중");
 return <div className="tx-scene-viewport tx-device-viewport" data-status={status} data-started={state.started}>
  {status!=="ready"&&<img className="tx-device-poster" src="/atelier/chapter-1.webp" alt=""/>}
  <canvas key={retryKey} ref={canvas} aria-hidden="true" style={{opacity:status==="ready"?1:0,pointerEvents:status==="ready"&&state.started?"auto":"none"}}/>
  {(!state.started||status==="loading")&&<section className="tx-studio-gate" aria-labelledby="tx-gate-title">
   <div className="tx-gate-card"><span className="tx-gate-mark" aria-hidden="true"><Box size={40} strokeWidth={1.5}/></span><h2 id="tx-gate-title">BINH’S PORTFOLIO</h2>
    <p className="tx-gate-status" role="status" aria-live="polite">{status==="loading"?phaseText:status==="ready"?l("Xoay · Zoom · Khám phá","Rotate · Zoom · Explore","회전 · 확대/축소 · 탐색"):l("Chế độ xem nhẹ · Chọn mục","Lightweight view · Choose a section","간단한 보기 · 항목 선택")}</p>
    <div className="tx-gate-action">{status==="loading"?<div className="tx-gate-progress" data-mode={progressMode} role="progressbar" aria-label={phaseText} aria-valuemin={pct===null?undefined:0} aria-valuemax={pct===null?undefined:100} aria-valuenow={pct??undefined}>
      <div className="tx-gate-track" aria-hidden="true"><span className="tx-gate-fill" style={pct===null?undefined:{width:pct+"%"}}/></div>
      {pct!==null&&<span className="tx-gate-value" aria-hidden="true">{pct}%</span>}
    </div>:<button type="button" className="tx-gate-start" onClick={e=>state.start(e.nativeEvent.isTrusted)}>{l("Bắt đầu khám phá","Start Exploring","탐색 시작")} <ArrowRight size={19}/></button>}</div>
    {status==="fallback"&&<button type="button" className="tx-gate-retry" onClick={e=>retry3D(e.nativeEvent.isTrusted)}>{l("Thử tải lại 3D","Retry 3D","3D 다시 시도")}</button>}
   </div>
  </section>}
  {state.started&&status==="fallback"&&<button type="button" className="tx-fallback-retry" onClick={e=>retry3D(e.nativeEvent.isTrusted)}>{l("Thử tải lại 3D","Retry 3D","3D 다시 시도")}</button>}
  {visible&&state.chapter!=="overview"&&<div className="tx-device-host" data-mapped={!!placement} data-mobile-sheet={mobileSheet||undefined} style={placement??undefined}>
   <ScreenContent key={state.chapter} id={state.chapter} locale={state.locale} mapped={!!placement||(mobileSheet&&status==="ready")} reducedMotion={state.reducedMotion} onBack={trusted=>state.goTo("overview",trusted)} onAction={state.playAction} onEntry={state.startScreenEntry}/>
  </div>}
 </div>
}
