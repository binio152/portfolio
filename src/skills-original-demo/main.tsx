import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Player, type PlayerRef } from "@remotion/player";
import { useCurrentFrame } from "remotion";
import { ArrowLeft, Moon, Sun, Play, Pause } from "lucide-react";
import type { Lang } from "../data/portfolioData";
import { SheetArtPolished } from "../remotion/SkillOriginalSheetPolish";
import { SheetArt, AutomationArt } from "../remotion/SkillOfficeArt";
import { StudioArt, CodeArt } from "../remotion/SkillCreativeArt";
import { AutomationOriginalPolish } from "../remotion/SkillOriginalAutomationPolish";
import { OriginalMediaArt } from "../remotion/SkillOriginalMediaPolish";
import { OriginalTechPolish } from "../remotion/SkillOriginalTechPolish";
import "../index.css";
import "../skills-demo/demo.css";
import "../remotion/demos.css";
import "./compare.css";

const DUR=240;
const styles=[
 {name:{vi:"Excel & Thống kê",en:"Excel & Statistics",ko:"Excel 및 통계"},note:{vi:"Đối soát dữ liệu và tổng hợp báo cáo",en:"Reconcile data and summarize reports",ko:"데이터 대조 및 보고서 집계"},Art:SheetArtPolished,Old:SheetArt},
 {name:{vi:"AI & Tự động hóa",en:"AI & Automation",ko:"AI 및 자동화"},note:{vi:"Trích xuất, kiểm tra và cập nhật dữ liệu",en:"Extract, review and update records",ko:"정보 추출, 검토 및 데이터 갱신"},Art:AutomationOriginalPolish,Old:AutomationArt},
 {name:{vi:"Soạn thảo, Thiết kế & Video",en:"Documents, Design & Video",ko:"문서 작성, 디자인 및 영상"},note:{vi:"Bố cục, trình bày và hoàn thiện nội dung",en:"Compose, arrange and finish content",ko:"콘텐츠 구성 및 편집"},Art:OriginalMediaArt,Old:StudioArt},
 {name:{vi:"Công nghệ & Ngoại ngữ",en:"Technology & Languages",ko:"기술 및 외국어"},note:{vi:"Xử lý dữ liệu và phối hợp đa ngôn ngữ",en:"Data processing and multilingual collaboration",ko:"데이터 처리와 다국어 협업"},Art:OriginalTechPolish,Old:CodeArt},
] as const;
type SceneProps={variant:number;lang:Lang;polished:boolean};
function ArtFrame({variant,lang,polished,frame}:SceneProps&{frame:number}){
 const Art=polished?styles[variant].Art:styles[variant].Old;
 return <svg width="760" height="448" viewBox="0 0 760 448" fill="none" strokeLinecap="round" strokeLinejoin="round" data-demo-frame={frame} data-demo-variant={variant+1} aria-hidden="true">
   <defs><linearGradient id="skill-prism" x1="0" y1="0" x2=".55" y2="1"><stop stopColor="var(--art-highlight)"/><stop offset="1" stopColor="var(--accent-signal)"/></linearGradient><pattern id="skill-grid" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="1.45" fill="var(--accent-signal)" opacity=".15"/></pattern></defs>
   {!polished&&<rect width="760" height="448" fill="url(#skill-grid)"/>}
   <Art phase={frame/DUR*2*Math.PI} lang={lang}/>
 </svg>;
}
function AnimatedFrame(props:SceneProps){const frame=useCurrentFrame();return <ArtFrame {...props} frame={frame}/>}

function App(){
 const [lang,setLang]=useState<Lang>("vi"),[theme,setTheme]=useState<"light"|"dark">("dark");
 const [polished,setPolished]=useState(true);
 const [active,setActive]=useState<number|null>(null),[playing,setPlaying]=useState(false);
 const player=useRef<PlayerRef>(null),frame=useRef<HTMLDivElement>(null);
 const l=(vi:string,en:string,ko:string)=>({vi,en,ko})[lang];
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]')?.setAttribute("content",theme==="dark"?"#101119":"#f7f7fa");document.title=l("Minh họa kỹ năng · Tinh chỉnh","Skill illustrations · Refined","기술 일러스트 · 개선")},[lang,theme]);
 useEffect(()=>{
  const instance=player.current,element=frame.current;
  if(!instance||!element)return;
  let inView=false;
  const sync=()=>inView&&playing&&!document.hidden?instance.play():instance.pause();
  const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()});
  observer.observe(element);document.addEventListener("visibilitychange",sync);sync();
  return()=>{observer.disconnect();document.removeEventListener("visibilitychange",sync);instance.pause()};
 },[active,playing]);
 const toggle=(i:number)=>{if(active===i)setPlaying(p=>!p);else{setActive(i);setPlaying(true)}};
 return <main className="compare-page">
  <header className="compare-top">
   <a href="/portfolio/" className="compare-back"><ArrowLeft size={18} aria-hidden="true"/>{l("Portfolio","Portfolio","포트폴리오")}</a>
   <div className="compare-tools">
    <label className="sr-only" htmlFor="compare-lang">{l("Ngôn ngữ","Language","언어")}</label>
    <select id="compare-lang" value={lang} onChange={e=>setLang(e.target.value as Lang)}><option value="vi">VI</option><option value="en">EN</option><option value="ko">KO</option></select>
    <button type="button" onClick={()=>setTheme(t=>t==="dark"?"light":"dark")} aria-label={l("Đổi giao diện","Switch theme","테마 전환")}>{theme==="dark"?<Sun size={19}/>:<Moon size={19}/>}</button>
   </div>
  </header>
  <div className="compare-heading"><p className="compare-kicker">{l("BẢN XEM THỬ","STYLE PREVIEW","스타일 미리 보기")}</p>
   <h1>{l("4 minh họa kỹ năng","Four skill illustrations","네 가지 기술 일러스트")}</h1>
   <p>{l("Giữ bố cục gốc, tinh giản nét và màu sắc. Chuyển giữa hai phiên bản để so sánh.","Original composition, refined lines and colors. Switch between the two versions to compare.","기존 구성을 유지하면서 선과 색을 다듬었습니다. 두 버전을 비교해 보세요.")}</p>
  </div>
  <div className="original-switch" role="group" aria-label={l("Phiên bản","Version","버전")}><button type="button" aria-pressed={!polished} onClick={()=>setPolished(false)}>{l("Bản gốc","Original","기존")}</button><button type="button" aria-pressed={polished} onClick={()=>setPolished(true)}>{l("Tinh chỉnh","Refined","개선")}</button></div>
  <div className="compare-grid" data-polished={polished}>
   {styles.map((style,i)=><article className="compare-card" data-active={active===i} key={i}>
    <div className="compare-card-header"><span className="compare-number">{i+1}</span><div className="compare-copy"><h2>{style.name[lang]}</h2><p>{style.note[lang]}</p></div>
     <button type="button" className="compare-play" onClick={()=>toggle(i)} aria-pressed={active===i&&playing} aria-label={`${active===i&&playing?l("Dừng","Pause","일시 정지"):l("Phát","Play","재생")} ${i+1}: ${style.name[lang]}`}>{active===i&&playing?<Pause size={18}/>:<Play size={18}/>}<span>{active===i&&playing?l("Dừng","Pause","정지"):l("Phát","Play","재생")}</span></button>
    </div>
    <div className="compare-art" role="img" aria-label={style.name[lang]} ref={active===i?frame:undefined}>
     {active===i?<Player key={i} ref={player} component={AnimatedFrame} inputProps={{variant:i,lang,polished}} durationInFrames={DUR} fps={30} compositionWidth={760} compositionHeight={448} initialFrame={0} loop controls={false} clickToPlay={false} spaceKeyToPlayOrPause={false} initiallyMuted numberOfSharedAudioTags={0} acknowledgeRemotionLicense style={{width:"100%",height:"100%"}}/>:<ArtFrame variant={i} lang={lang} polished={polished} frame={207}/>}
    </div>
   </article>)}
  </div>
 </main>;
}
createRoot(document.getElementById("root")!).render(<StrictMode><App/></StrictMode>);
