import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Player, type PlayerRef } from "@remotion/player";
import { useCurrentFrame } from "remotion";
import { ArrowLeft, Moon, Sun, Play, Pause } from "lucide-react";
import type { Lang } from "../data/portfolioData";
import { ExcelIsometricRefined } from "../remotion/SkillExcelIsometricRefined";
import { AutomationIsometric } from "../remotion/SkillAutomationIsometric";
import { MediaIsometricArt } from "../remotion/SkillMediaIsometricArt";
import { TechIsometric } from "../remotion/SkillTechIsometric";
import "../index.css";
import "../skills-demo/demo.css";

const DUR=240;
const styles=[
 {name:{vi:"Excel & Thống kê",en:"Excel & Statistics",ko:"Excel 및 통계"},note:{vi:"Đối soát dữ liệu và tổng hợp báo cáo",en:"Reconcile data and summarize reports",ko:"데이터 대조 및 보고서 집계"},Art:ExcelIsometricRefined},
 {name:{vi:"AI & Tự động hóa",en:"AI & Automation",ko:"AI 및 자동화"},note:{vi:"Trích xuất, kiểm tra và cập nhật dữ liệu",en:"Extract, review and update records",ko:"정보 추출, 검토 및 데이터 갱신"},Art:AutomationIsometric},
 {name:{vi:"Soạn thảo, Thiết kế & Video",en:"Documents, Design & Video",ko:"문서 작성, 디자인 및 영상"},note:{vi:"Bố cục, trình bày và hoàn thiện nội dung",en:"Compose, arrange and finish content",ko:"콘텐츠 구성 및 편집"},Art:MediaIsometricArt},
 {name:{vi:"Công nghệ & Ngoại ngữ",en:"Technology & Languages",ko:"기술 및 외국어"},note:{vi:"Xử lý dữ liệu và phối hợp đa ngôn ngữ",en:"Data processing and multilingual collaboration",ko:"데이터 처리와 다국어 협업"},Art:TechIsometric},
] as const;
type SceneProps={variant:number;lang:Lang};
function ArtFrame({variant,lang,frame}:SceneProps&{frame:number}){
 const Art=styles[variant].Art;
 return <svg width="760" height="448" viewBox="0 0 760 448" fill="none" strokeLinecap="round" strokeLinejoin="round" data-demo-frame={frame} data-demo-variant={variant+1} aria-hidden="true">
   <Art phase={frame/DUR*2*Math.PI} lang={lang}/>
 </svg>;
}
function AnimatedFrame(props:SceneProps){const frame=useCurrentFrame();return <ArtFrame {...props} frame={frame}/>}

function App(){
 const [lang,setLang]=useState<Lang>("vi"),[theme,setTheme]=useState<"light"|"dark">("dark");
 const [active,setActive]=useState<number|null>(null),[playing,setPlaying]=useState(false);
 const player=useRef<PlayerRef>(null),frame=useRef<HTMLDivElement>(null);
 const l=(vi:string,en:string,ko:string)=>({vi,en,ko})[lang];
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]')?.setAttribute("content",theme==="dark"?"#101119":"#f7f7fa");document.title=l("Minh họa kỹ năng · Isometric","Skills illustration · Isometric","기술 일러스트 · 아이소메트릭")},[lang,theme]);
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
  <div className="compare-heading"><p className="compare-kicker">{l("BẢN XEM THỬ · ISOMETRIC","STYLE PREVIEW · ISOMETRIC","스타일 미리 보기 · 아이소메트릭")}</p>
   <h1>{l("4 minh họa kỹ năng","Four skill illustrations","네 가지 기술 일러스트")}</h1>
   <p>{l("Một phong cách Isometric thống nhất. Chọn Phát để xem từng quy trình 8 giây.","One consistent isometric style. Play each eight-second workflow.","일관된 아이소메트릭 스타일입니다. 각 8초 업무 과정을 재생해 보세요.")}</p>
  </div>
  <div className="compare-grid">
   {styles.map((style,i)=><article className="compare-card" data-active={active===i} key={i}>
    <div className="compare-card-header"><span className="compare-number">{i+1}</span><div className="compare-copy"><h2>{style.name[lang]}</h2><p>{style.note[lang]}</p></div>
     <button type="button" className="compare-play" onClick={()=>toggle(i)} aria-pressed={active===i&&playing} aria-label={`${active===i&&playing?l("Dừng","Pause","일시 정지"):l("Phát","Play","재생")} ${i+1}: ${style.name[lang]}`}>{active===i&&playing?<Pause size={18}/>:<Play size={18}/>}<span>{active===i&&playing?l("Dừng","Pause","정지"):l("Phát","Play","재생")}</span></button>
    </div>
    <div className="compare-art" role="img" aria-label={style.name[lang]} ref={active===i?frame:undefined}>
     {active===i?<Player key={i} ref={player} component={AnimatedFrame} inputProps={{variant:i,lang}} durationInFrames={DUR} fps={30} compositionWidth={760} compositionHeight={448} initialFrame={0} loop controls={false} clickToPlay={false} spaceKeyToPlayOrPause={false} initiallyMuted numberOfSharedAudioTags={0} acknowledgeRemotionLicense style={{width:"100%",height:"100%"}}/>:<ArtFrame variant={i} lang={lang} frame={207}/>}
    </div>
   </article>)}
  </div>
 </main>;
}
createRoot(document.getElementById("root")!).render(<StrictMode><App/></StrictMode>);
