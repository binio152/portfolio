import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Player, type PlayerRef } from "@remotion/player";
import { useCurrentFrame } from "remotion";
import { ArrowLeft, Moon, Sun, Play, Pause } from "lucide-react";
import type { Lang } from "../data/portfolioData";
import { ExcelPaperArt, ExcelKineticArt } from "../remotion/SkillExcelStyleA";
import { ExcelIsometricArt, ExcelPixelArt } from "../remotion/SkillExcelStyleB";
import "../index.css";
import "./demo.css";

const DUR=240;
const styles=[
 {name:{vi:"Sổ giấy",en:"Paper ledger",ko:"종이 장부"},note:{vi:"Sổ tay, giấy và biểu đồ",en:"Tactile notebook and chart",ko:"종이 질감과 차트"},Art:ExcelPaperArt},
 {name:{vi:"Hình học chuyển động",en:"Kinetic flat",ko:"플랫 모션"},note:{vi:"Dòng dữ liệu gom nhóm thành biểu đồ",en:"Data strips merge into a chart",ko:"데이터 막대를 집계 차트로"},Art:ExcelKineticArt},
 {name:{vi:"Bàn làm việc isometric",en:"Isometric workspace",ko:"아이소메트릭 작업대"},note:{vi:"Không gian thu nhỏ, có chiều sâu",en:"Miniature workspace with depth",ko:"입체적인 작은 작업 공간"},Art:ExcelIsometricArt},
 {name:{vi:"Pixel retro",en:"Retro pixel",ko:"레트로 픽셀"},note:{vi:"Màn hình cổ điển và ô vuông",en:"Retro monitor and pixel cells",ko:"복고풍 모니터와 픽셀"},Art:ExcelPixelArt},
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
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]')?.setAttribute("content",theme==="dark"?"#101119":"#f7f7fa");document.title=l("Excel — So sánh 4 phong cách minh họa","Excel — Compare four illustration styles","Excel — 네 가지 일러스트 스타일 비교")},[lang,theme]);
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
  <div className="compare-heading"><p className="compare-kicker">{l("BẢN XEM THỬ · EXCEL","STYLE PREVIEW · EXCEL","스타일 미리 보기 · EXCEL")}</p>
   <h1>{l("4 phong cách minh họa Excel","Four Excel illustration styles","네 가지 Excel 일러스트 스타일")}</h1>
   <p>{l("Cùng dữ liệu mẫu, cùng 8 giây. Chọn Phát để xem từng cách trình bày.","Same sample data, same eight seconds. Play each style to compare.","같은 예시 데이터, 같은 8초. 각 스타일을 재생해 비교하세요.")}</p>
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
