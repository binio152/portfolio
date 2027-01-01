import {useCallback,useEffect,useRef,useState} from "react";
import {ArrowLeft,Volume2,VolumeX} from "lucide-react";
import {type Lang} from "../data/portfolioData";
import {storyData,local} from "./data";
import {createStudioSfx,type StudioSfx,type StudioSfxCue} from "./StudioSfx";
import type {SceneSelectionSource} from "../three/screen-types";
import {chapters,type Chapter,type StoryOverlayProps,type StoryState,type Theme,type NavigationRequest} from "./types";
import "./story.css";
import "./screen-ui.css";
import "./mobile-ui.css";
const motionQuery="(prefers-reduced-motion: reduce)";
const number=(i:number)=>String(i+1).padStart(2,"0");
export function StoryOverlay(props:StoryOverlayProps){
 const [language,setLanguage]=useState<Lang>("vi");
 const locale=props.locale??language,theme:Theme=props.theme??"dark",copy=storyData(locale);
 const [started,setStarted]=useState(false);
 const [pageHidden,setPageHidden]=useState(()=>document.hidden);
 const [chapter,setChapter]=useState<Chapter>(props.initialChapter??"overview");
 const index=chapters.indexOf(chapter),progress=index/(chapters.length-1);
 const [resetKey,setResetKey]=useState(0),[reducedMotion,setReduced]=useState(()=>matchMedia(motionQuery).matches);
 const [request,setRequest]=useState<NavigationRequest|null>(null),serial=useRef(0),pending=useRef<NavigationRequest|null>(null);
 const overviewHeading=useRef<HTMLHeadingElement>(null),restoreOverview=useRef(false);
 const audio=useRef<StudioSfx|null>(null),[muted,setMuted]=useState(false),audioEpoch=useRef(0),actionSerial=useRef(0);
 const audioTimer=useRef(0),navAudio=useRef<{key:number;epoch:number;action:number;unlock:Promise<boolean>}|null>(null);
 const introPermit=useRef<{controller:StudioSfx;epoch:number;action:number;click:Promise<boolean>}|null>(null),startConsumed=useRef(false),introAction=useRef<{controller:StudioSfx;epoch:number;action:number;until:number;authorized:boolean}|null>(null);
 const entryPermit=useRef<{chapter:Chapter;key:number;epoch:number;action:number;unlock:Promise<boolean>}|null>(null);
 const clearAudioTimer=useCallback(()=>{if(audioTimer.current){window.clearTimeout(audioTimer.current);audioTimer.current=0}},[]);
 useEffect(()=>{
  const controller=createStudioSfx();audio.current=controller;setMuted(controller.muted);controller.setVisible(!document.hidden);
  const visibility=()=>{setPageHidden(document.hidden);controller.setVisible(!document.hidden);if(document.hidden){++audioEpoch.current;clearAudioTimer();navAudio.current=null;entryPermit.current=null;introPermit.current=null;introAction.current=null;++actionSerial.current}};
  document.addEventListener("visibilitychange",visibility);
  return()=>{document.removeEventListener("visibilitychange",visibility);++audioEpoch.current;clearAudioTimer();navAudio.current=null;audio.current=null;controller.dispose()};
 },[clearAudioTimer]);
 const start=useCallback((trusted:boolean)=>{
  if(startConsumed.current)return;startConsumed.current=true;
  restoreOverview.current=true;setStarted(true);
  const controller=audio.current;
  if(!trusted||!controller||controller.muted)return;
  const epoch=audioEpoch.current,action=actionSerial.current;
  // The existing tactile click starts from the authorized Start gesture.
  // Only an actual automatic orbit can consume the following sound permit.
  const click=controller.enableAmbience().then(ok=>ok&&audio.current===controller&&audioEpoch.current===epoch&&actionSerial.current===action&&!document.hidden&&!controller.muted&&controller.play("device"));
  if(!matchMedia(motionQuery).matches)introPermit.current={controller,epoch,action,click};
 },[]);
 const onIntroStart=useCallback(()=>{
  const p=introPermit.current;introPermit.current=null;
  if(!p||document.hidden||matchMedia(motionQuery).matches)return;
  introAction.current={controller:p.controller,epoch:p.epoch,action:p.action,until:performance.now()+3800,authorized:false};
  void p.click.then(ok=>{
   const valid=()=>ok&&introAction.current?.action===p.action&&audio.current===p.controller&&audioEpoch.current===p.epoch&&actionSerial.current===p.action&&!document.hidden&&!p.controller.muted&&!matchMedia(motionQuery).matches;
   if(!valid()||!introAction.current)return;
   introAction.current.authorized=true;clearAudioTimer();
   audioTimer.current=window.setTimeout(()=>{audioTimer.current=0;if(valid())p.controller.play("intro-whoosh")},85);
  });
 },[clearAudioTimer]);
 const onIntroSettle=useCallback(()=>{
  const p=introAction.current;introAction.current=null;
  if(!p?.authorized||audio.current!==p.controller||audioEpoch.current!==p.epoch||actionSerial.current!==p.action||p.controller.muted||document.hidden||matchMedia(motionQuery).matches)return;
  p.controller.play("intro-settle");
 },[]);
 const jump=useCallback((id:Chapter,source:SceneSelectionSource|"navigate",trusted:boolean)=>{
  if(!started)return;
  const silentOverviewReset=!pending.current&&id==="overview"&&chapter==="overview";
  if(!pending.current&&id===chapter&&id!=="overview")return;
  clearAudioTimer();navAudio.current=null;entryPermit.current=null;introPermit.current=null;introAction.current=null;++actionSerial.current;
  audio.current?.cancelCue();
  const next:NavigationRequest={chapter:id,key:++serial.current,source};pending.current=next;setRequest(next);
  if(id==="overview")setResetKey(k=>k+1);
  const controller=audio.current;
  if(silentOverviewReset||!trusted||!controller||controller.muted)return;
  // This synchronous call runs within the real pointer/key gesture, before
  // any async camera receipt. Programmatic requests never unlock audio.
  const epoch=audioEpoch.current,action=actionSerial.current,unlock=controller.unlock();navAudio.current={key:next.key,epoch,action,unlock};
  void unlock.then(ok=>{
   if(!ok||audio.current!==controller||audioEpoch.current!==epoch||serial.current!==next.key||actionSerial.current!==action||document.hidden||(id!=="overview"&&pending.current?.key!==next.key))return;
   const cue=id==="overview"?"back":source==="guide"?"guide":source==="device"?"device":"navigate";
   controller.play(cue);
   // Mechanical pick and a short travel texture are sequential, never a
   // continuous loop. Reduced motion skips the travel texture.
   if(id!=="overview"&&(source==="guide"||source==="device")&&!reducedMotion){
    audioTimer.current=window.setTimeout(()=>{
     audioTimer.current=0;
     if(audio.current===controller&&audioEpoch.current===epoch&&actionSerial.current===action&&!document.hidden&&pending.current?.key===next.key&&serial.current===next.key)controller.play("navigate");
    },85);
   }
  });
 },[chapter,reducedMotion,clearAudioTimer,started]);
 const onArrive=useCallback((key:number,success:boolean)=>{
  const p=pending.current;if(!p||p.key!==key)return;
  pending.current=null;setRequest(null);clearAudioTimer();
  const sound=navAudio.current;navAudio.current=null;
  if(success){
   restoreOverview.current=p.chapter==="overview";setChapter(p.chapter);
   if(p.chapter!=="overview"&&sound?.key===key){
    if(!reducedMotion&&(p.chapter==="about"||p.chapter==="experience"||p.chapter==="skills")){entryPermit.current={chapter:p.chapter,...sound};return}
    const cue=p.chapter,controller=audio.current;
    void sound.unlock.then(ok=>{
     if(!ok||!controller||audio.current!==controller||audioEpoch.current!==sound.epoch||serial.current!==key||actionSerial.current!==sound.action||document.hidden||controller.muted)return;
     if(!controller.play(cue)){
      // An instant reduced-motion receipt may share a 35ms transient
      // window. Give it one short, cancellable retry rather than stacking.
      audioTimer.current=window.setTimeout(()=>{audioTimer.current=0;if(audio.current===controller&&audioEpoch.current===sound.epoch&&serial.current===key&&actionSerial.current===sound.action&&!document.hidden)controller.play(cue)},50);
     }
    });
   }
  }
 },[clearAudioTimer,reducedMotion]);
 const startScreenEntry=useCallback((id:Chapter)=>{
  const permit=entryPermit.current,controller=audio.current;
  if(!permit||permit.chapter!==id||!controller||controller.muted||document.hidden||pending.current)return;
  entryPermit.current=null;
  const cue=id==="about"?"about-entry":id==="experience"?"experience-entry":"skills-entry";
  void permit.unlock.then(ok=>{
   if(!ok||audio.current!==controller||audioEpoch.current!==permit.epoch||serial.current!==permit.key||actionSerial.current!==permit.action||document.hidden||pending.current||controller.muted)return;
   controller.play(cue);
  });
 },[]);
 const playAction=useCallback((cue:StudioSfxCue,trusted:boolean)=>{
  const controller=audio.current;
  if(!trusted||!controller||controller.muted||pending.current)return;
  clearAudioTimer();
  const action=++actionSerial.current,epoch=audioEpoch.current,key=serial.current;
  void controller.unlock().then(ok=>{if(ok&&audio.current===controller&&audioEpoch.current===epoch&&serial.current===key&&actionSerial.current===action&&!pending.current&&!document.hidden)controller.play(cue)});
 },[clearAudioTimer]);
 const toggleMute=(trusted:boolean)=>{
  const controller=audio.current;if(!controller||!trusted)return;
  ++audioEpoch.current;clearAudioTimer();navAudio.current=null;entryPermit.current=null;introPermit.current=null;introAction.current=null;++actionSerial.current;
  const next=!controller.muted;controller.setMuted(next);setMuted(next);
  // An explicit unmute gesture may resume the opted-in studio ambience.
  if(!next&&started)void controller.enableAmbience();
 };
 useEffect(()=>{if(!request&&chapter==="overview"&&restoreOverview.current){restoreOverview.current=false;overviewHeading.current?.focus({preventScroll:true})}},[chapter,request,started]);
 useEffect(()=>{const media=matchMedia(motionQuery),change=()=>{setReduced(media.matches);if(media.matches){entryPermit.current=null;introPermit.current=null;introAction.current=null;clearAudioTimer();audio.current?.cancelCue()}};media.addEventListener("change",change);return()=>media.removeEventListener("change",change)},[clearAudioTimer]);
 const priorTheme=useRef(theme);
 useEffect(()=>{
  if(priorTheme.current===theme)return;priorTheme.current=theme;
  const active=introAction.current;
  if(introPermit.current||active&&active.action===actionSerial.current&&performance.now()<active.until){
   introPermit.current=null;introAction.current=null;clearAudioTimer();audio.current?.cancelCue();
  }
 },[theme,clearAudioTimer]);
 const cb=useRef(props.onChapterChange);useEffect(()=>{cb.current=props.onChapterChange});useEffect(()=>{cb.current?.(chapter,progress)},[chapter,progress]);
 const state:StoryState={chapter,index,progress,locale,theme,reducedMotion,started,start,onIntroStart,onIntroSettle,resetKey,request,onArrive,goTo:(id,trusted=false)=>jump(id,id==="overview"?"back":"navigate",trusted),showDetails:jump,playAction,startScreenEntry};
 return <section className="tx-story tx-device-story" data-started={started} data-overview={chapter==="overview"} data-atmosphere={(request?.chapter??chapter)==="overview"} data-page-hidden={pageHidden} data-mode={theme} data-pending={!!request} lang={locale} aria-label="BINIO STUDIO">
  <h1 className="tx-sr-only">BINIO STUDIO</h1>
  <header className="tx-bar tx-floating-controls">
   {chapter==="overview"&&!request&&<a className="tx-web-return" href="/" aria-label={local(locale,"Về portfolio thường","Return to standard portfolio","일반 포트폴리오로 돌아가기")}><ArrowLeft size={15} aria-hidden="true"/><span>{local(locale,"Web thường","Portfolio","일반 웹")}</span></a>}
   <select aria-label={copy.localeLabel} value={locale} onChange={e=>{const next=e.target.value as Lang;setLanguage(next);props.onLocaleChange?.(next)}}><option value="vi">VI</option><option value="en">EN</option><option value="ko">KO</option></select>
   <button type="button" aria-label={muted?copy.unmute:copy.mute} title={muted?copy.unmute:copy.mute} aria-pressed={muted} onClick={e=>toggleMute(e.nativeEvent.isTrusted)}>{muted?<VolumeX size={19}/>:<Volume2 size={19}/>}</button>
  </header>
  <main className="tx-screen-layout">
   {typeof props.scene==="function"?props.scene(state):props.scene}
   {!request&&chapter==="overview"&&<div className="tx-sr-only"><h2 ref={overviewHeading} tabIndex={-1}>{copy.intro}</h2></div>}
   {request&&<p className="tx-sr-only" role="status">{copy.moving} · {copy.labels[request.chapter]}</p>}
  </main>
  {started&&chapter==="overview"&&<div className="tx-mobile-station-picker">
   <select aria-label={local(locale,"Khám phá không gian","Explore the studio","공간 둘러보기")} value="" onChange={e=>{const id=e.target.value as Chapter;if(chapters.slice(1).includes(id))jump(id,"navigate",e.nativeEvent.isTrusted)}}>
    <option value="" disabled>{local(locale,"Khám phá không gian","Explore the studio","공간 둘러보기")}</option>
    {chapters.slice(1).map(id=><option key={id} value={id}>{copy.labels[id]}</option>)}
   </select>
  </div>}
  <nav className="tx-nav tx-screen-nav" aria-label={copy.chapter} hidden={!started}>
   {chapters.slice(1).map((id,i)=><button key={id} disabled={!started} aria-label={copy.labels[id]} aria-current={chapter===id?"step":undefined} data-travel-target={request?.chapter===id||undefined} onClick={e=>jump(id,"navigate",e.nativeEvent.isTrusted)}><b>{number(i)}</b><span>{copy.labels[id]}</span></button>)}
  </nav>
 </section>;
}
