import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from "react";
import {ArrowLeft,ArrowUpRight,Mail,Phone,ChartNoAxesCombined,Terminal,Layers3,Grid2X2,Monitor,Globe2,FolderOpen,ChevronRight,SkipBack,SkipForward,Film} from "lucide-react";
import {CERTIFICATES,EXPERIENCE_STAGES,PROFILE,SKILL_GROUPS,UI_COPY,t,type Lang} from "../data/portfolioData";
import type {ScreenId} from "../three/screen-types";
import type {StudioSfxCue} from "./StudioSfx";
import {local,PROJECTS,storyData} from "./data";
type Props={id:ScreenId;locale:Lang;onBack:(trusted:boolean)=>void;onAction:(cue:StudioSfxCue,trusted:boolean)=>void;reducedMotion:boolean;mapped:boolean;onEntry:(id:ScreenId)=>void};
/** Short labels for genuine certificate cards. The full title and original document
 * remain accessible at the original verified certificate link. */
const certificateLabels:Record<string,string>={
 "capcut-video-editing":"CapCut Video","excel-work-smarter":"Work Smarter Excel","excel-ai-animation":"Excel, Animation & AI",
 "workspace-gemini":"Workspace & Gemini","workplace-automation-ai":"Workplace AI","n8n-automation":"n8n Automation",
 "prompt-chatgpt":"ChatGPT Prompting","advanced-prompt":"Advanced Prompts","vibe-coding-ai":"AI App Building",
 "genai-web":"GenAI & Web Dev","meta-frontend":"Meta Front-End","machine-learning":"Machine Learning",
 "api-architecture":"API Architecture","graphql-mastery":"GraphQL Mastery"
};
const packageColors=["#4bb79b","#e3ab4e","#70bdda","#e4a1a0","#8c9ed2","#68be89"] as const;
function StandbyDrink({index,code}:{index:number;code:string}){
 const color=packageColors[index%packageColors.length],kind=index%3;
 return <svg viewBox="0 0 48 60" aria-hidden="true" focusable="false" className="tx-vending-drink">
  <ellipse cx="24" cy="55" rx="17" ry="3" fill="#173b32" opacity=".15"/>
  {kind===0?<><rect x="11" y="8" width="26" height="45" rx="5" fill={color} stroke="#38685a" strokeWidth="1.1"/><ellipse cx="24" cy="9" rx="12.5" ry="3.3" fill="#dce9de" stroke="#38685a"/><ellipse cx="24" cy="9" rx="4" ry="1.3" fill="#76998a"/><rect x="13" y="50" width="22" height="3.5" rx="1.7" fill="#9eb9ab"/></>:kind===1?<><path d="M19 5h10v8l6 9v26q0 5-5 5H18q-5 0-5-5V22l6-9Z" fill={color} stroke="#38685a" strokeWidth="1.1"/><rect x="18" y="4" width="12" height="7" rx="1.5" fill="#dce9de" stroke="#38685a"/><path d="M17 25h3v23h-3z" fill="#fff" opacity=".20"/></>:<><path d="M10 16 17 7h20v45H10Z" fill={color} stroke="#38685a" strokeWidth="1.1"/><path d="M10 16h27L29 7H17Z" fill="#f2e4ca" stroke="#38685a" strokeWidth="1"/><rect x="29" y="10" width="7" height="5" rx="1" fill="#e8eae1"/><path d="M31 17h5v35h-5z" fill="#244d45" opacity=".18"/></>}
  <rect x="13" y="25" width="23" height="15" rx="2" fill="#fff5df" stroke="#577e6d" strokeWidth=".7"/>
  <path d="M16 30h17" stroke={color} strokeWidth="2.5"/>
  <text x="24.5" y="36.5" fontSize="6.7" fontWeight="800" fontFamily="monospace" textAnchor="middle" fill="#205b4c">{code}</text>
 </svg>;
}
const stages=[...EXPERIENCE_STAGES].reverse();
/** Twelve original 12×12 sprites. The pixel paths are compact and use no image assets. */
const projectSprites=[
  ["............", "............", ".111...111..", ".122111221..", ".122212221..", ".123213231..", ".122212221..", ".123213231..", ".122212221..", ".111111111..", ".....1......", "............"],
  ["............", "..1111111...", ".31122221...", "..1223321...", ".31222221.3.", "..122221.31.", ".312232.312.", "..1222.312..", ".3122.312...", "..111.21....", "......3.....", "............"],
  ["............", "..1....1....", ".111111111..", ".133333331..", ".133333331..", ".122222221..", ".121212121..", ".122222221..", ".121232121..", ".122222221..", ".111111111..", "............"],
  ["............", ".....1......", ".....1..1...", "..1..1..1...", "..1.212.1...", ".212212212..", ".212212212..", "..1.212.1...", "..1..1..1...", ".....1..1...", ".....1......", "............"],
  ["............", "..111111....", "..1222211...", "..12222121..", "..12222111..", "..12222221..", "..13333331..", "..13232231..", "..13333331..", "..12222221..", "..11111111..", "............"],
  ["............", "..11111111..", "..12222221..", "..12333321..", "..12222221..", "..12333221..", "..12222221..", "..12333321..", "..11111111..", "...11.1.....", "...1........", "............"],
  ["............", "..1111111...", ".113131311..", ".133333331..", ".131313131..", "..1111111...", "..1221221...", "..1231221...", "..1231221...", "..1111111...", ".111111111..", "............"],
  ["............","............",".......11...","....11.11...","....12121...","...121121...","..11121211..",".12.1112.21.",".12..1.2.21.",".12....2.21.","..11....11..","............"],
  ["............", ".....11.....", "....1221....", "...122221...", "..12222221..", ".1111111111.", ".1222222221.", ".1233333321.", ".1232222321.", ".1233333321.", ".1111111111.", "............"],
  ["............","..1.....1...","..11111111..",".1222222221.",".1111111111.",".1222222221.",".1222232221.",".1232322221.",".1223222221.",".1222222221.",".1111111111.","............"],
  ["............",".1111.......",".1221.......",".1221.1.....",".1111.11....","......131...","...1111131..","...122221...","...123321...","...122221...","...111111...","............"],
  ["............","..11111.....",".122221.....",".122221111..",".1222222221.",".1111111111.",".1233333321.",".1222222221.",".1233333321.",".1222222221.",".1111111111.","............"],
] as const;
// Portfolio order chosen by complexity; stable original indices retain their sprites.
const projectOrder=[8,6,7,0,3,5,4,11,10,1,2,9] as const;
const projectPixelPalette=["#e7f4ff","#b8d3ec","#6ef0cd"] as const;
function ProjectPixelIcon({index}:{index:number}){
 const rows=projectSprites[index];if(!rows)return null;
 return <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
  {projectPixelPalette.map((fill,n)=>{
   const color=String(n+1),segments:string[]=[];
   rows.forEach((row,y)=>{for(let x=0;x<row.length;){if(row[x]!==color){x++;continue}const start=x;while(row[x]===color)x++;const w=x-start;segments.push("M"+start+" "+y+"h"+w+"v1h-"+w+"z")}});
   return <path key={fill} fill={fill} d={segments.join("")}/>;
  })}
 </svg>;
}
const stageArt=(id:string)=>"/images/story-ui/"+id+".webp";

// Existing JourneySection chapter facts; shown here without importing the Remotion runtime.
const stageDetails={
 "seoul-study":[
      { label: { vi: "Nền tảng kỹ thuật", en: "Technical Foundation", ko: "기술 기반" }, detail: { vi: "Kỹ thuật Máy tính và lập trình", en: "Computer Engineering and programming", ko: "컴퓨터공학 및 프로그래밍" } },
      { label: { vi: "Tư duy dữ liệu", en: "Data Literacy", ko: "데이터 이해" }, detail: { vi: "Phân tích và xử lý thông tin", en: "Information analysis and processing", ko: "정보 분석 및 처리" } },
      { label: { vi: "Ngoại ngữ", en: "Languages", ko: "외국어" }, detail: { vi: "TOPIK 5 · Tiếng Anh B1", en: "TOPIK 5 · English B1", ko: "TOPIK 5 · 영어 B1" } },
 ],
 "seoul-fullstack":[
      { label: { vi: "Frontend", en: "Frontend", ko: "프론트엔드" }, detail: { vi: "React, giao diện web", en: "React and web interfaces", ko: "React 및 웹 인터페이스" } },
      { label: { vi: "Backend", en: "Backend", ko: "백엔드" }, detail: { vi: "Express.js & API", en: "Express.js & APIs", ko: "Express.js 및 API" } },
      { label: { vi: "Làm việc nhóm", en: "Teamwork", ko: "팀워크" }, detail: { vi: "Phối hợp nhóm, hỗ trợ kiểm thử", en: "Team collaboration and testing support", ko: "팀 협업 및 테스트 지원" } },
 ],
 "ciic-admin":[
      { label: { vi: "Hồ sơ & chứng từ", en: "Records & Documents", ko: "문서 및 증빙" }, detail: { vi: "Quản lý và cập nhật hồ sơ", en: "Managed and updated records", ko: "문서 관리 및 업데이트" } },
      { label: { vi: "Thống kê & báo cáo", en: "Statistics & Reporting", ko: "통계 및 보고" }, detail: { vi: "Tổng hợp, đối soát số liệu", en: "Compiled and reconciled data", ko: "데이터 집계 및 대조" } },
      { label: { vi: "Tài liệu & truyền thông", en: "Documents & Media", ko: "문서 및 미디어" }, detail: { vi: "Soạn thảo, hỗ trợ ấn phẩm/video", en: "Drafted documents and supported media content", ko: "문서 작성 및 콘텐츠 제작 지원" } },
 ]
};
const toolIcons={about:Terminal,experience:Film,skills:ChartNoAxesCombined,projects:Grid2X2,certificates:Layers3,contact:Monitor};
const toolNames={about:"CRT / PROFILE",experience:"EDITOR / TIMELINE",skills:"SKILL MATRIX",projects:"PIXEL LAB / APPS",certificates:"CERTIFICATE DISPENSER",contact:"BINIO STUDIO"};
export function ScreenContent({id,locale,onBack,onAction,reducedMotion,mapped,onEntry}:Props){
 const copy=storyData(locale),l=(vi:string,en:string,ko:string)=>local(locale,vi,en,ko);
 const heading=useRef<HTMLHeadingElement>(null),[stageIndex,setStageIndex]=useState(0),[skillIndex,setSkillIndex]=useState(0);
 const editorDetails=useRef<HTMLDivElement>(null),previousStage=useRef(stageIndex);
 const [decodedPreviews,setDecodedPreviews]=useState<ReadonlySet<number>>(()=>new Set()),[previewIndex,setPreviewIndex]=useState(0);
 // Keep the last decoded image visible until the selected image is decoded.
 // Preload only these three existing local assets on the Experience screen;
 // rapid selection cannot replace the preview with a late obsolete image.
 useLayoutEffect(()=>{
  if(id==="experience"&&decodedPreviews.has(stageIndex))setPreviewIndex(stageIndex);
 },[id,stageIndex,decodedPreviews]);
 const previewLoaded=(element:HTMLImageElement,index:number)=>{
  void element.decode().catch(()=>undefined).then(()=>{
   if(!element.isConnected||!element.complete||!element.naturalWidth)return;
   setDecodedPreviews(previous=>previous.has(index)?previous:new Set(previous).add(index));
  });
 };
 // Fade only the information pane. The preview image changes directly,
 // without opacity flicker when chapters are selected quickly.
 useLayoutEffect(()=>{
  const changed=previousStage.current!==stageIndex;
  previousStage.current=stageIndex;
  if(!changed||id!=="experience"||!mapped||reducedMotion||document.hidden)return;
  const animations=[editorDetails.current].flatMap(element=>
   element?.animate?[element.animate([{opacity:.78},{opacity:1}],{duration:180,easing:"cubic-bezier(.2,.7,.2,1)"})]:[]);
  const cancel=()=>animations.forEach(animation=>animation.cancel());
  const visibility=()=>{if(document.hidden)cancel()};
  document.addEventListener("visibilitychange",visibility);
  return()=>{document.removeEventListener("visibilitychange",visibility);cancel()};
 },[id,stageIndex,mapped,reducedMotion]);
 const [vendingReady,setVendingReady]=useState(false),[terminalReady,setTerminalReady]=useState(false);
 const entryPlayed=useRef(false);
 useEffect(()=>{if(!entryPlayed.current&&mapped&&!reducedMotion&&(id==="about"||id==="experience"||id==="skills")){entryPlayed.current=true;onEntry(id)}},[id,mapped,reducedMotion,onEntry]);
 const typing=id==="about"&&mapped&&!reducedMotion&&!terminalReady;
 useEffect(()=>{
  if(id!=="about")return;
  if(!mapped||reducedMotion){setTerminalReady(true);return}
  if(terminalReady)return;
  const timer=window.setTimeout(()=>setTerminalReady(true),1324);
  return()=>window.clearTimeout(timer);
 },[id,mapped,reducedMotion,terminalReady]);
 const [skillVisible,setSkillVisible]=useState(true);
 useEffect(()=>{if(id!=="skills")return;const update=()=>setSkillVisible(!document.hidden);update();document.addEventListener("visibilitychange",update);return()=>document.removeEventListener("visibilitychange",update)},[id]);
 const showMenu=id==="certificates"&&mapped&&!reducedMotion&&!vendingReady;
 useEffect(()=>{
  if(id!=="certificates")return;
  if(!mapped||reducedMotion){setVendingReady(true);return}
  if(vendingReady)return;
  const timer=window.setTimeout(()=>setVendingReady(true),750);
  return()=>window.clearTimeout(timer);
 },[id,mapped,reducedMotion,vendingReady]);
 useEffect(()=>{
  heading.current?.focus({preventScroll:true});
 },[id]);
 const stage=stages[stageIndex],ToolIcon=toolIcons[id];
 return <section className="tx-device-content tx-native-screen" data-screen={id} data-entry-animated={mapped&&!reducedMotion&&(id==="experience"||id==="skills")} data-vending-phase={id==="certificates"?(showMenu?"menu":"certificates"):undefined} lang={locale} aria-labelledby="tx-device-title">
  <header className="tx-device-toolbar">
   <button type="button" onClick={e=>onBack(e.nativeEvent.isTrusted)} aria-label={copy.back}><ArrowLeft size={17}/><span>{copy.back}</span></button>
   <h2 id="tx-device-title" ref={heading} tabIndex={-1} aria-label={copy.labels[id]}><ToolIcon aria-hidden="true" size={18}/><span className={id==="certificates"?"tx-vending-title":undefined}><span className={showMenu?"tx-vending-reserve":undefined}>{copy.labels[id]}</span>{showMenu&&<span className="tx-vending-title-overlay" aria-hidden="true">BYTE JUICE</span>}</span></h2>
   <span className="tx-native-mode" aria-hidden="true">{toolNames[id]}</span>
  </header>
  <div className="tx-device-scroll">
   {id==="about"&&<div className="tx-crt-content">
    <div className="tx-crt-shell" data-terminal-phase={typing?"typing":"ready"} data-terminal-animated={mapped&&!reducedMotion}><div className="tx-terminal-command" aria-hidden="true"><span>binio@studio:~$</span> <span className="tx-terminal-typed">profile --show</span><span className="tx-terminal-cursor">▮</span><span className="tx-terminal-file">PROFILE.TXT</span></div>
    {!typing&&<>
     <div className="tx-terminal-profile"><p className="tx-device-kicker">[ {l("HỒ SƠ","PROFILE","프로필")} ]</p><h3>{t(PROFILE.fullName,locale)}</h3><p>{t(UI_COPY.hero.headline,locale)}</p><p className="tx-crt-summary">{t(UI_COPY.hero.subheadline,locale)}</p></div>
     <dl className="tx-terminal-record"><div><dt>{l("HỌC VẤN","EDUCATION","학력")}</dt><dd>{t(PROFILE.education.degree,locale)}<small>{PROFILE.education.school} · {PROFILE.education.period}</small></dd></div><div><dt>{l("ĐỊNH HƯỚNG","FOCUS","관심 분야")}</dt><dd>{t(PROFILE.availability,locale)}<small>{t(PROFILE.location,locale)}</small></dd></div><div><dt>{l("NGÔN NGỮ","LANGUAGES","언어")}</dt><dd className="tx-terminal-languages">{PROFILE.languages.map(v=><span key={v.level}>{t(v.name,locale)} <b>{v.level}</b></span>)}</dd></div></dl>
     <div className="tx-terminal-status"><span><i aria-hidden="true"/>{l("Hồ sơ cá nhân","Personal profile","개인 프로필")}</span><span>{PROFILE.languages.length} {l("ngôn ngữ","languages","언어")}</span></div></>}
    </div>
   </div>}
   {id==="experience"&&<div className="tx-editor-content">
    <div className="tx-editor-workspace"><div className="tx-editor-preview">
     <div className="tx-editor-windowbar"><span><Monitor size={14} aria-hidden="true"/>{l("Khung xem","Preview","미리 보기")}</span><span>0{stageIndex+1} / 0{stages.length}</span></div>
     <div className="tx-editor-stage tx-editor-image-stage">
      <div className="tx-editor-preview-frame">{stages.map((v,i)=><img key={v.id} className="tx-editor-scene-art" data-preview-active={i===previewIndex} src={stageArt(v.id)} alt="" aria-hidden="true" decoding="async" onLoad={e=>previewLoaded(e.currentTarget,i)}/>)}</div>
      <div className="tx-editor-transport" aria-hidden="true" style={{"--preview-position":((stageIndex+.5)/stages.length*100)+"%"} as CSSProperties}>
       <span className="tx-editor-transport-play"><svg viewBox="0 0 20 20" focusable="false"><path fill="currentColor" d="M7 4.5 16 10 7 15.5Z"/></svg></span>
       <span className="tx-editor-transport-rail"><i/><b/></span>
       <span className="tx-editor-transport-meta">V1 <span>{String(stageIndex+1).padStart(2,"0")} / {String(stages.length).padStart(2,"0")}</span></span>
      </div>
     </div>
    </div><div className="tx-editor-bin tx-editor-info"><div className="tx-editor-windowbar"><span><FolderOpen size={14} aria-hidden="true"/>{l("Thông tin","Details","상세 정보")}</span><span>0{stageIndex+1} / 0{stages.length}</span></div>
     <div ref={editorDetails} className="tx-editor-caption" aria-live="polite" aria-atomic="true">
      <p className="tx-device-kicker">{stage.period}</p><h3>{t(stage.role,locale)}</h3><p>{t(stage.organization,locale)}</p><span><Globe2 size={14} aria-hidden="true"/> {t(stage.location,locale)}</span>
      <ul className="tx-editor-facts">{stageDetails[stage.id as keyof typeof stageDetails]?.map(card=><li key={card.label.en}><strong>{t(card.label,locale)}</strong><p>{t(card.detail,locale)}</p></li>)}</ul>
     </div></div></div>
    <div className="tx-editor-sequence" style={{"--editor-playhead":((stageIndex+.5)/stages.length*100)+"%"} as CSSProperties}><div className="tx-editor-windowbar"><span><Layers3 size={15} aria-hidden="true"/>{l("Dòng thời gian","Timeline","타임라인")}</span><span>{l("Theo cột mốc","By chapter","단계별")}</span></div><div className="tx-editor-ruler" aria-hidden="true">{stages.map((v,i)=><span key={v.id} data-active={i===stageIndex}>{String(i+1).padStart(2,"0")}</span>)}<i className="tx-editor-playhead"/></div><div className="tx-editor-tracks"><span className="tx-track-label" aria-hidden="true">V1</span>{stages.map((v,i)=><button key={v.id} type="button" aria-label={t(v.role,locale)+" · "+v.period} aria-pressed={stageIndex===i} onClick={e=>{if(stageIndex!==i){onAction("experience",e.nativeEvent.isTrusted);setStageIndex(i)}}}><strong>{t(v.role,locale)}</strong><small>{v.period}</small></button>)}</div></div>
   </div>}
   {id==="skills"&&<div className="tx-skill-player">
    <div className="tx-skill-track-strip" role="group" aria-label={l("Nhóm kỹ năng","Skill categories","기술 분야")}>{SKILL_GROUPS.map((group,i)=><button key={group.id} type="button" aria-pressed={i===skillIndex} aria-label={t(group.title,locale)} onClick={e=>{if(i!==skillIndex){onAction("skills",e.nativeEvent.isTrusted);setSkillIndex(i)}}}>{String(i+1).padStart(2,"0")}</button>)}</div>
    <div className="tx-skill-player-body"><div className="tx-skill-record" aria-hidden="true"><div className="tx-skill-vinyl-sleeve"><div className="tx-skill-vinyl-disc" data-animate={!reducedMotion&&mapped} data-visible={skillVisible}><span className="tx-skill-vinyl-label"/></div><div className="tx-skill-vinyl-cover"><img src={stageArt(SKILL_GROUPS[skillIndex].id)} alt="" decoding="async"/></div></div></div><div className="tx-skill-player-copy"><p className="tx-device-kicker">{l("NHÓM KỸ NĂNG","SKILL TRACK","기술 트랙")} {String(skillIndex+1).padStart(2,"0")}</p><h3>{t(SKILL_GROUPS[skillIndex].title,locale)}</h3><p className="tx-skill-subtitle">{t(SKILL_GROUPS[skillIndex].subtitle,locale)}</p><div className="tx-skill-tile-tags">{(SKILL_GROUPS[skillIndex].itemLabels??SKILL_GROUPS[skillIndex].items.map(item=>({vi:item,en:item,ko:item}))).map((item,i)=><span key={i}>{t(item,locale)}</span>)}</div><p className="tx-skill-description">{t(SKILL_GROUPS[skillIndex].description,locale)}</p></div></div>
    <div className="tx-skill-player-controls"><button type="button" aria-label={l("Nhóm trước","Previous group","이전 분야")} onClick={e=>{onAction("skills",e.nativeEvent.isTrusted);setSkillIndex(i=>(i+SKILL_GROUPS.length-1)%SKILL_GROUPS.length)}}><SkipBack aria-hidden="true"/></button><div className="tx-skill-wave" aria-hidden="true">{[.4,.65,.9,.5,.78,.35,.92,.55,.7,.4,.8,.6].map((height,i)=><i key={i} style={{"--wave-level":height} as CSSProperties}/>)}</div><span className="tx-skill-track-counter">{skillIndex+1} / {SKILL_GROUPS.length}</span><button type="button" aria-label={l("Nhóm tiếp theo","Next group","다음 분야")} onClick={e=>{onAction("skills",e.nativeEvent.isTrusted);setSkillIndex(i=>(i+1)%SKILL_GROUPS.length)}}><SkipForward aria-hidden="true"/></button></div>
   </div>}
   {id==="projects"&&<div className="tx-project-list"><div className="tx-app-catalog-heading"><p className="tx-device-kicker">{l("Ứng dụng cá nhân","Personal apps","개인 앱")}</p><span>{PROJECTS.length} {l("dự án","projects","프로젝트")}<span className="tx-sr-only"> · {l("3 ô dự án tương lai","3 future project slots","향후 프로젝트 슬롯 3개")}</span></span></div><div className="tx-arcade-app-grid">{projectOrder.map(i=>{const item=PROJECTS[i];return <article key={item.name}><span className="tx-app-icon" data-project={i} aria-hidden="true"><ProjectPixelIcon index={i}/></span><div><h3>{item.name}</h3><p>{t(item.desc,locale)}</p></div></article>})}{[0,1,2].map(i=><article key={"future-"+i} className="tx-project-placeholder" aria-hidden="true"><span className="tx-app-icon" aria-hidden="true"><svg viewBox="0 0 12 12" shapeRendering="crispEdges" focusable="false"><path fill="currentColor" d="M5 2h2v3h3v2H7v3H5V7H2V5h3z"/></svg></span><div><h3>{l("Đang phát triển","Coming soon","개발 중")}</h3><p>{l("Ô dự án trống","Future slot","빈 프로젝트 슬롯")}</p></div></article>)}</div></div>}
   {id==="certificates"&&<div className="tx-juice-frame">
    <div className="tx-juice-header"><span className="tx-juice-brand">BYTE <b>JUICE</b><i aria-hidden="true"/></span><div className="tx-vending-header-labels"><span className={showMenu?"tx-vending-reserve":undefined}>{l("Chọn chứng chỉ","Choose certificate","자격증 선택")}</span><small className={showMenu?"tx-vending-reserve":undefined}>{CERTIFICATES.length} {l("mục","items","항목")}</small>{showMenu&&<span className="tx-vending-header-overlay" aria-hidden="true"><span>FRESH DRINKS</span><small>MENU</small></span>}</div></div>
    <div className="tx-certificate-list tx-juice-selector" inert={showMenu} aria-hidden={showMenu?true:undefined}><div className="tx-juice-grid">{CERTIFICATES.map((cert,i)=>{const code=String.fromCharCode(65+Math.floor(i/2))+(i%2+1),name=["CITRUS","BERRY","MILK","MINT","PEACH","SODA","GRAPE","APPLE","COCOA","LEMON","MATCHA","COLA","MANGO","WATER"][i%14];return <a key={cert.id} className="tx-juice-card" href={cert.id==="capcut-video-editing"||!cert.verifyUrl?cert.imageUrl:cert.verifyUrl} target="_blank" rel="noopener noreferrer" aria-label={copy.view+" · "+cert.title+" · "+l("Mở tab mới","Opens a new tab","새 탭에서 열기")} onClick={e=>onAction("certificates",e.nativeEvent.isTrusted)}><span className="tx-juice-slot">{code}</span><img className="tx-juice-certificate-thumb" src={cert.imageUrl} alt="" loading="lazy" decoding="async"/><strong>{certificateLabels[cert.id]??cert.title}</strong><small>{t(cert.category,locale)}</small><span className="tx-juice-action">{l("Xem","View","보기")}<ChevronRight size={11} aria-hidden="true"/></span>{showMenu&&<span className="tx-vending-preview" aria-hidden="true"><span className="tx-juice-slot">{code}</span><StandbyDrink index={i} code={code}/><strong>{name}</strong><small>BYTE JUICE</small><span className="tx-juice-action">SELECT<ChevronRight size={11} aria-hidden="true"/></span></span>}</a>})}</div></div>
    <div className="tx-juice-dispenser" aria-hidden="true"><i/><span/></div>
   </div>}

   {id==="contact"&&<div className="tx-contact-led">
    <div className="tx-led-identity">
     <div className="tx-led-label"><i aria-hidden="true"/>BINIO STUDIO</div>
     <h3>{t(PROFILE.fullName,locale)}</h3><p>{t(PROFILE.availability,locale)}</p>
    </div>
    <nav className="tx-led-directory" aria-label={copy.labels.contact}>
     <a href={"mailto:"+PROFILE.email}><Mail aria-hidden="true"/><span>{PROFILE.email}</span><ArrowUpRight aria-hidden="true"/></a>
     <a href={"tel:"+PROFILE.phone}><Phone aria-hidden="true"/><span>{PROFILE.phone}</span><ArrowUpRight aria-hidden="true"/></a>
     <a href={PROFILE.cvUrl} target="_blank" rel="noreferrer"><Monitor aria-hidden="true"/><span>{copy.cv}</span><ArrowUpRight aria-hidden="true"/></a>
    </nav>
   </div>}
  </div>
 </section>;
}
