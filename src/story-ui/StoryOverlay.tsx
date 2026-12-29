import {useCallback,useEffect,useRef,useState} from "react";
import {ArrowUpRight,Box,Moon,Mouse,Sun} from "lucide-react";
import {PROFILE,t,type Lang} from "../data/portfolioData";
import {storyData} from "./data";
import {chapters,type Chapter,type StoryOverlayProps,type StoryState,type Theme} from "./types";
import "./story.css";
import "./screen-ui.css";
const motionQuery="(prefers-reduced-motion: reduce)";
const number=(i:number)=>String(i+1).padStart(2,"0");
export function StoryOverlay(props:StoryOverlayProps){
 const [language,setLanguage]=useState<Lang>("vi"),[mode,setMode]=useState<Theme>("dark");
 const locale=props.locale??language,theme=props.theme??mode,copy=storyData(locale);
 const [chapter,setChapter]=useState<Chapter>(props.initialChapter??"overview");
 const index=chapters.indexOf(chapter),progress=index/(chapters.length-1);
 const [resetKey,setResetKey]=useState(0),[reducedMotion,setReduced]=useState(()=>matchMedia(motionQuery).matches);
 const [request,setRequest]=useState<{chapter:Chapter;key:number}|null>(null),serial=useRef(0),pending=useRef<{chapter:Chapter;key:number}|null>(null);
 const overviewHeading=useRef<HTMLHeadingElement>(null),restoreOverview=useRef(false);
 const jump=useCallback((id:Chapter)=>{const next={chapter:id,key:++serial.current};pending.current=next;setRequest(next);if(id==="overview")setResetKey(k=>k+1)},[]);
 const onArrive=useCallback((key:number,success:boolean)=>{
  const p=pending.current;if(!p||p.key!==key)return;pending.current=null;setRequest(null);
  if(success){restoreOverview.current=p.chapter==="overview";setChapter(p.chapter)}
 },[]);
 useEffect(()=>{if(!request&&chapter==="overview"&&restoreOverview.current){restoreOverview.current=false;overviewHeading.current?.focus({preventScroll:true})}},[chapter,request]);
 useEffect(()=>{const media=matchMedia(motionQuery),change=()=>setReduced(media.matches);media.addEventListener("change",change);return()=>media.removeEventListener("change",change)},[]);
 const cb=useRef(props.onChapterChange);useEffect(()=>{cb.current=props.onChapterChange});useEffect(()=>{cb.current?.(chapter,progress)},[chapter,progress]);
 const state:StoryState={chapter,index,progress,locale,theme,reducedMotion,resetKey,request,onArrive,goTo:jump,showDetails:jump};
 return <section className="tx-story tx-device-story" data-overview={chapter==="overview"} data-mode={theme} data-pending={!!request} lang={locale} aria-label="BINIO STUDIO">
  <header className="tx-bar">
   <h1><span>{t(PROFILE.fullName,locale)}<small lang="en">BINIO STUDIO</small></span></h1>
   <button className="tx-reset" aria-label={copy.labels.overview} title={copy.labels.overview} onClick={()=>jump("overview")}><Box size={18}/><span>{copy.labels.overview}</span></button>
   <select aria-label={copy.localeLabel} value={locale} onChange={e=>{const next=e.target.value as Lang;setLanguage(next);props.onLocaleChange?.(next)}}><option value="vi">VI</option><option value="en">EN</option><option value="ko">KO</option></select>
   <button aria-label={theme==="dark"?copy.light:copy.dark} onClick={()=>{const next=theme==="dark"?"light":"dark";setMode(next);props.onThemeChange?.(next)}}>{theme==="dark"?<Sun size={19}/>:<Moon size={19}/>}</button>
   <a className="tx-cv" href={PROFILE.cvUrl} target="_blank" rel="noreferrer">{copy.cv}<ArrowUpRight size={17}/></a>
  </header>
  <main className="tx-screen-layout">
   {typeof props.scene==="function"?props.scene(state):props.scene}
   {!request&&chapter==="overview"&&<div className="tx-overview-intro"><h2 ref={overviewHeading} tabIndex={-1}>{copy.intro}</h2></div>}
   {request&&<p className="tx-screen-travel" role="status">{copy.moving} · {copy.labels[request.chapter]}</p>}
  </main>
  <nav className="tx-nav tx-screen-nav" aria-label={copy.chapter}>
   <span className="tx-hint"><Mouse size={17}/>{copy.scroll}</span>
   {chapters.slice(1).map((id,i)=><button key={id} aria-label={copy.labels[id]} aria-current={chapter===id?"step":undefined} data-travel-target={request?.chapter===id||undefined} onClick={()=>jump(id)}><b>{number(i)}</b><span>{copy.labels[id]}</span></button>)}
  </nav>
 </section>;
}
