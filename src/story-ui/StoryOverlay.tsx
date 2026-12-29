import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Box, ChevronDown, Mail, Moon, Mouse, Phone, Plus, Sun } from "lucide-react";
import { CERTIFICATES, PROFILE, formatCertificateDate, t, type Lang } from "../data/portfolioData";
import { storyData } from "./data";
import { chapters, type Chapter, type StoryOverlayProps, type StoryState, type Theme } from "./types";
import "./story.css";

const motionQuery = "(prefers-reduced-motion: reduce)";
const number = (i: number) => String(i + 1).padStart(2, "0");

export function StoryOverlay(props: StoryOverlayProps) {
  const [language, setLanguage] = useState<Lang>("vi");
  const [mode, setMode] = useState<Theme>("dark");
  const locale = props.locale ?? language;
  const theme = props.theme ?? mode;
  const copy = storyData(locale);
  const prefix = useId();
  const root = useRef<HTMLElement>(null);
  const sections = useRef(new Map<Chapter, HTMLElement>());
  const [index, setIndex] = useState(() => chapters.indexOf(props.initialChapter ?? "overview"));
  const [resetKey, setResetKey] = useState(0);
  const [reducedMotion, setReduced] = useState(() => typeof window !== "undefined" && matchMedia(motionQuery).matches);
  const serial = useRef(0);
  const [request,setRequest]=useState<{chapter:Chapter;key:number}|null>(null);
  const pendingRef=useRef<{chapter:Chapter;key:number;expand:boolean}|null>(null);
  const focusHeading=useRef(false);
  const expandHeading=useRef(false);
  const chapter = chapters[index];
  const progress = index / (chapters.length - 1);

  const jump = useCallback((id: Chapter, expand = false) => {
    const next={chapter:id,key:++serial.current,expand};
    pendingRef.current=next;
    setRequest(next);
    if(id==="overview")setResetKey(key=>key+1);
  }, []);
  const showDetails = useCallback((id: Chapter) => jump(id, true), [jump]);
  const onArrive=useCallback((key:number,success:boolean)=>{
    const pending=pendingRef.current;
    if(!pending||pending.key!==key)return;
    pendingRef.current=null;
    setRequest(null);
    if(!success)return;
    focusHeading.current=true;
    expandHeading.current=pending.expand;
    setIndex(chapters.indexOf(pending.chapter));
  },[]);
  useEffect(()=>{
    if(request||!focusHeading.current)return;
    focusHeading.current=false;
    const section=sections.current.get(chapter);
    if(!section)return;
    const details=section.querySelector("details");
    if(expandHeading.current&&details)details.open=true;
    section.querySelector<HTMLElement>("h2")?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:"instant"});
  },[chapter,request]);
  useEffect(()=>{
    const media=matchMedia(motionQuery);
    const update=()=>setReduced(media.matches);
    media.addEventListener("change",update);
    return()=>media.removeEventListener("change",update);
  },[]);
  const callback = useRef(props.onChapterChange);
  useEffect(() => { callback.current = props.onChapterChange; });
  useEffect(() => { callback.current?.(chapter, progress); }, [chapter, progress]);
  const state: StoryState = { chapter, index, progress, locale, theme, reducedMotion, resetKey, request, onArrive, goTo: jump, showDetails };
  const pins = typeof props.hotspots === "function" ? props.hotspots(state) : props.hotspots;
  const dark = theme === "dark";
  const cv = <a className="tx-cv" href={PROFILE.cvUrl} target="_blank" rel="noreferrer">{copy.cv}<ArrowUpRight size={17}/></a>;

  return <section className="tx-story" ref={root} data-overview={chapter === "overview"} data-mode={theme} data-pending={!!request} lang={locale} aria-label="The Time Capsule Studio">
    <header className="tx-bar">
      <h1><span>{t(PROFILE.fullName, locale)}<small lang="en">The Time Capsule Studio</small></span></h1>
      <button className="tx-reset" aria-label={copy.entries.overview.nav} title={copy.entries.overview.nav} onClick={() => jump("overview")}><Box size={18}/><span>{copy.entries.overview.nav}</span></button>
      <button className="tx-skip" onClick={() => jump("contact")}>{copy.skip}</button>
      <select aria-label={copy.localeLabel} value={locale} onChange={e => {
        const next = e.target.value as Lang;
        setLanguage(next);
        props.onLocaleChange?.(next);
      }}>
        <option value="vi">VI</option><option value="en">EN</option><option value="ko">KO</option>
      </select>
      <button aria-label={dark ? copy.light : copy.dark} onClick={() => {
        const next = dark ? "light" : "dark";
        setMode(next);
        props.onThemeChange?.(next);
      }}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</button>
      {cv}
    </header>
    <div className="tx-layout">
      <div className="tx-inset" aria-hidden/>
      <div className="tx-scene">
        {typeof props.scene === "function" ? props.scene(state) : props.scene}
        {pins?.map(pin => {
          const label = pin.label ?? copy.entries[pin.chapter].nav;
          return <button key={pin.id} className="tx-pin" aria-label={copy.more + " · " + label} title={label}
            style={{left: `clamp(25px, ${pin.x * 100}%, 100% - 25px)`, top: `clamp(25px, ${pin.y * 100}%, 100% - 25px)`}}
            onClick={() => showDetails(pin.chapter)}><Plus size={20}/></button>;
        })}
      </div>
      <div className="tx-pages">
        {request && <p className="tx-travel" role="status">{locale==="vi"?"Đang di chuyển…":locale==="ko"?"이동 중…":"Moving…"} · {copy.entries[request.chapter].nav}</p>}
        {chapters.map((id, i) => {
          if(id!==chapter||request)return null;
          const item = copy.entries[id];
          if (id === "overview") return <article key={id} className="tx-cover"
            ref={node => { if (node) sections.current.set(id,node); else sections.current.delete(id); }}>
            <h2 tabIndex={-1}>{item.title}</h2>
            <div className="tx-zones">
              {(["seoul","desk","laptop"] as const).map(zone =>
                <button key={zone} onClick={() => jump(zone)}>{copy.zones[zone]}<ArrowUpRight size={16}/></button>)}
            </div>
          </article>;
          return <article key={id} aria-labelledby={prefix + id}
            ref={node => { if (node) sections.current.set(id, node); else sections.current.delete(id); }}>
            <div className="tx-stamp">{copy.chapter} {number(i-1)} <i/> {item.stamp}</div>
            <h2 id={prefix + id} tabIndex={-1}>{item.title}</h2>
            <strong>{item.lead}</strong>
            <p>{item.text}</p>
            {item.detail && <p>{item.detail}</p>}
            {id === "contact" ? <div className="tx-contact">
              <a href={"mailto:" + PROFILE.email}><Mail size={18}/>{PROFILE.email}</a>
              <a href={"tel:" + PROFILE.phone}><Phone size={18}/>{PROFILE.phone}</a>
              {cv}
            </div> : <details>
              <summary><span>{copy.more}</span><span>{copy.less}</span><ChevronDown size={18}/></summary>
              {id === "seoul" && <p>{t(copy.study.location, locale)} · {t(copy.study.role, locale)}</p>}
              {item.groups.map(group => <div className="tx-row" key={group.id}>
                <h3>{t(group.title, locale)}</h3><p>{t(group.description, locale)}</p>
              </div>)}
              {id === "wall" && CERTIFICATES.map(cert => <div className="tx-row" key={cert.id}>
                <h3>{cert.title}</h3>
                <p>{cert.issuer} · {formatCertificateDate(cert.date, locale)}</p>
                <p>{t(cert.summary, locale)}</p>
                <a href={cert.id === "capcut-video-editing" ? cert.imageUrl : cert.verifyUrl}
                  target="_blank" rel="noreferrer" aria-label={copy.view + " · " + cert.title}>{copy.view}<ArrowUpRight size={16}/></a>
              </div>)}
            </details>}
          </article>;
        })}
      </div>
    </div>
    <nav className="tx-nav" aria-label={copy.chapter}>
      <span className="tx-hint"><Mouse size={17}/>{copy.scroll}</span>
      {chapters.slice(1).map((id, i) => <button key={id} aria-label={copy.entries[id].nav}
        aria-current={id === chapter ? "step" : undefined} data-travel-target={request?.chapter===id||undefined} onClick={() => jump(id)}>
        <b>{number(i)}</b><span className="tx-nav-full">{copy.entries[id].nav}</span><span className="tx-nav-short" aria-hidden="true">{copy.mobileNav[id]}</span>
      </button>)}
      <div className="tx-arrows">
        <button aria-label={copy.prev} disabled={!index} onClick={() => jump(chapters[index - 1])}><ArrowLeft/></button>
        <button aria-label={chapter === "contact" ? copy.start : copy.next}
          onClick={() => jump(chapters[index + 1] ?? chapters[0])}>{chapter === "contact" ? <ArrowUp/> : <ArrowRight/>}</button>
      </div>
    </nav>
  </section>;
}
