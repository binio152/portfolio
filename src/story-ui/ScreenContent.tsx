import {useEffect,useRef,useState,type CSSProperties} from "react";
import {createPortal} from "react-dom";
import {ArrowLeft,ArrowUpRight,ExternalLink,Mail,Phone,X,BookOpen,ChartNoAxesCombined,Workflow,Clapperboard,Code2,Terminal,Layers3,Grid2X2,Monitor,Globe2,FolderOpen,ChevronRight,Film,Database} from "lucide-react";
import {CERTIFICATES,EXPERIENCE_STAGES,PROFILE,SKILL_GROUPS,UI_COPY,formatCertificateDate,t,type CertificateItem,type Lang} from "../data/portfolioData";
import type {ScreenId} from "../three/screen-types";
import type {StudioSfxCue} from "./StudioSfx";
import {local,PROJECTS,storyData} from "./data";
type Props={id:ScreenId;locale:Lang;onBack:(trusted:boolean)=>void;onAction:(cue:StudioSfxCue,trusted:boolean)=>void;reducedMotion:boolean;mapped:boolean};
function CertificateDialog({cert,locale,onClose}:{cert:CertificateItem;locale:Lang;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),copy=storyData(locale);
 useEffect(()=>{const el=ref.current;el?.showModal();return()=>{if(el?.open)el.close()}},[]);
 return createPortal(<dialog ref={ref} className="tx-cert-dialog" onClose={onClose} aria-label={cert.title}>
  <div className="tx-cert-dialog-head"><h2>{cert.title}</h2><button aria-label={copy.close} onClick={()=>ref.current?.close()}><X size={21}/></button></div>
  <img src={cert.imageUrl} alt={cert.title}/><p>{cert.issuer} · {formatCertificateDate(cert.date,locale)}</p><p>{t(cert.summary,locale)}</p>
  <a href={cert.id==="capcut-video-editing"?cert.imageUrl:cert.verifyUrl} target="_blank" rel="noreferrer">{copy.verify}<ExternalLink size={16}/></a>
 </dialog>,document.body);
}

/** Short labels for genuine certificate cards. The full title and original document
 * remain available in the preview dialog. */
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
/** Eight original 12×12 sprites. The pixel paths are compact and use no image assets. */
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
] as const;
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
const skillIcons={sheets:ChartNoAxesCombined,automation:Workflow,creative:Clapperboard,engineering:Code2};
const toolIcons={about:Terminal,experience:Film,skills:ChartNoAxesCombined,projects:Grid2X2,certificates:Layers3,contact:Monitor};
const toolNames={about:"CRT / PROFILE",experience:"EDITOR / TIMELINE",skills:"SKILL MATRIX",projects:"PIXEL LAB / APPS",certificates:"CERTIFICATE DISPENSER",contact:"BINIO STUDIO"};
export function ScreenContent({id,locale,onBack,onAction,reducedMotion,mapped}:Props){
 const copy=storyData(locale),l=(vi:string,en:string,ko:string)=>local(locale,vi,en,ko);
 const heading=useRef<HTMLHeadingElement>(null),[certificate,setCertificate]=useState<CertificateItem|null>(null),[stageIndex,setStageIndex]=useState(0),[skillIndex,setSkillIndex]=useState(0);
 const [skillView,setSkillView]=useState<"journey"|"skills">("journey"),[journeyIndex,setJourneyIndex]=useState(0);
 const [vendingReady,setVendingReady]=useState(false),[terminalReady,setTerminalReady]=useState(false);
 const typing=id==="about"&&mapped&&!reducedMotion&&!terminalReady;
 useEffect(()=>{
  if(id!=="about")return;
  if(!mapped||reducedMotion){setTerminalReady(true);return}
  if(terminalReady)return;
  const timer=window.setTimeout(()=>setTerminalReady(true),1320);
  return()=>window.clearTimeout(timer);
 },[id,mapped,reducedMotion,terminalReady]);
 const showMenu=id==="certificates"&&mapped&&!reducedMotion&&!vendingReady;
 useEffect(()=>{
  if(id!=="certificates")return;
  if(!mapped||reducedMotion){setVendingReady(true);return}
  if(vendingReady)return;
  const timer=window.setTimeout(()=>setVendingReady(true),1340);
  return()=>window.clearTimeout(timer);
 },[id,mapped,reducedMotion,vendingReady]);
 useEffect(()=>{
  heading.current?.focus({preventScroll:true});
 },[id]);
 const stage=stages[stageIndex],skill=SKILL_GROUPS[skillIndex],SkillIcon=skillIcons[skill.id],ToolIcon=toolIcons[id];
 const topicMax=Math.max(...SKILL_GROUPS.map(group=>(group.itemLabels??group.items).length));
 return <section className="tx-device-content tx-native-screen" data-screen={id} data-vending-phase={id==="certificates"?(showMenu?"menu":"certificates"):undefined} lang={locale} aria-labelledby="tx-device-title">
  <header className="tx-device-toolbar">
   <button type="button" onClick={e=>onBack(e.nativeEvent.isTrusted)} aria-label={copy.back}><ArrowLeft size={17}/><span>{copy.back}</span></button>
   <h2 id="tx-device-title" ref={heading} tabIndex={-1} aria-label={copy.labels[id]}><ToolIcon aria-hidden="true" size={18}/><span>{showMenu?"BYTE JUICE":copy.labels[id]}</span></h2>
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
     <div className="tx-editor-stage"><span className="tx-editor-preview-icon" aria-hidden="true"><Film/></span><p className="tx-device-kicker">{stage.period}</p><h3>{t(stage.role,locale)}</h3><p>{t(stage.organization,locale)}</p><span><Globe2 size={15} aria-hidden="true"/> {t(stage.location,locale)}</span></div>
    </div><div className="tx-editor-bin"><div className="tx-editor-windowbar"><span><FolderOpen size={14} aria-hidden="true"/>{l("Cột mốc","Chapters","주요 단계")}</span><span>{stages.length}</span></div><ol>{stages.map((v,i)=><li key={v.id}><button type="button" aria-pressed={stageIndex===i} onClick={e=>{if(stageIndex!==i){onAction("experience",e.nativeEvent.isTrusted);setStageIndex(i)}}}><span className="tx-editor-thumb" aria-hidden="true">{i===0?<BookOpen/>:i===1?<Code2/>:<Database/>}</span><span><strong>{t(v.role,locale)}</strong><small>{v.period}</small></span><ChevronRight aria-hidden="true" size={15}/></button></li>)}</ol></div></div>
    <div className="tx-editor-sequence" style={{"--editor-playhead":((stageIndex+.5)/stages.length*100)+"%"} as CSSProperties}><div className="tx-editor-windowbar"><span><Layers3 size={15} aria-hidden="true"/>{l("Dòng thời gian","Timeline","타임라인")}</span><span>{l("Theo cột mốc","By chapter","단계별")}</span></div><div className="tx-editor-ruler" aria-hidden="true">{stages.map((v,i)=><span key={v.id} data-active={i===stageIndex}>{String(i+1).padStart(2,"0")}</span>)}<i className="tx-editor-playhead"/></div><div className="tx-editor-tracks"><span className="tx-track-label" aria-hidden="true">V1</span>{stages.map((v,i)=><button key={v.id} type="button" aria-label={t(v.role,locale)+" · "+v.period} aria-pressed={stageIndex===i} onClick={e=>{if(stageIndex!==i){onAction("experience",e.nativeEvent.isTrusted);setStageIndex(i)}}}><strong>{t(v.role,locale)}</strong><small>{v.period}</small></button>)}</div></div>
   </div>}
   {id==="skills"&&<div className="tx-skill-board">
    <div className="tx-journey-switch" role="group" aria-label={l("Chế độ thống kê","Statistics view","통계 보기")}><button type="button" aria-pressed={skillView==="journey"} onClick={e=>{if(skillView!=="journey"){onAction("skills",e.nativeEvent.isTrusted);setSkillView("journey")}}}>{l("Hành trình","Journey","여정")}</button><button type="button" aria-pressed={skillView==="skills"} onClick={e=>{if(skillView!=="skills"){onAction("skills",e.nativeEvent.isTrusted);setSkillView("skills")}}}>{l("Kỹ năng","Skills","기술")}</button></div>
    {skillView==="journey"?<div className="tx-journey-dashboard">
     <div className="tx-dashboard-head"><p className="tx-device-kicker">{l("HÀNH TRÌNH PHÁT TRIỂN","LEARNING & CAREER JOURNEY","학습 및 경력 여정")}</p><span>{stages.length} {l("cột mốc","milestones","주요 단계")}</span></div>
     <div className="tx-journey-chart"><svg viewBox="0 0 300 124" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="tx-journey-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#62d6c4" stopOpacity=".28"/><stop offset="1" stopColor="#62d6c4" stopOpacity="0"/></linearGradient></defs><path className="tx-journey-gridlines" d="M0 26h300M0 56h300M0 86h300M0 116h300"/><path fill="url(#tx-journey-fill)" d="M50 110L150 85 250 60V124H50Z"/><path className="tx-journey-line" d="M50 110L150 85 250 60"/></svg><ol className="tx-journey-nodes">{stages.map((v,i)=><li key={v.id} style={{"--journey-level":i} as CSSProperties}><button aria-pressed={i===journeyIndex} type="button" onClick={e=>{if(i!==journeyIndex){onAction("skills",e.nativeEvent.isTrusted);setJourneyIndex(i)}}}><div className="tx-journey-note"><span>0{i+1}</span><strong>{t(v.role,locale)}</strong><small>{v.period}</small></div><i aria-hidden="true"/></button></li>)}</ol></div>
     <p className="tx-journey-caption">{l("Theo trình tự cột mốc, không phải điểm số.","Chronological milestones, not performance scores.","시간순 주요 단계이며 성과 점수가 아닙니다.")}</p>
     <div className="tx-journey-detail"><span className="tx-device-kicker">{stages[journeyIndex].period}</span><h3>{t(stages[journeyIndex].role,locale)}</h3><p>{t(stages[journeyIndex].organization,locale)}</p><span><Globe2 size={14} aria-hidden="true"/> {t(stages[journeyIndex].location,locale)}</span></div>
    </div>:<>
    <div className="tx-dashboard-head"><p className="tx-device-kicker">{t(UI_COPY.skills.sectionTitle,locale)}</p><div><span>{SKILL_GROUPS.length} {l("nhóm","categories","분야")}</span><span>{l("Theo lĩnh vực","By domain","분야별")}</span></div></div>
    <div className="tx-dashboard-select" aria-label={l("Nhóm kỹ năng","Skill categories","기술 분야")}>{SKILL_GROUPS.map((group,i)=>{const Icon=skillIcons[group.id],count=(group.itemLabels??group.items).length;return <button key={group.id} type="button" aria-pressed={i===skillIndex} onClick={e=>{if(skillIndex!==i){onAction("skills",e.nativeEvent.isTrusted);setSkillIndex(i)}}}><Icon aria-hidden="true"/><strong>{t(group.title,locale)}</strong><small>{count} {l("chủ đề","topics","주제")}</small><span className="tx-topic-meter" aria-hidden="true">{Array.from({length:topicMax},(_,n)=><i key={n} data-filled={n<count}/>)}</span></button>})}</div>
    <div className="tx-dashboard-detail"><div className="tx-dashboard-title"><SkillIcon aria-hidden="true"/><div><h3>{t(skill.title,locale)}</h3><span>{t(skill.subtitle,locale)}</span></div></div><p>{t(skill.description,locale)}</p><div className="tx-dashboard-tags"><p>{l("CÔNG CỤ & CHỦ ĐỀ","TOOLS & TOPICS","도구 및 주제")}</p><ul>{(skill.itemLabels??skill.items.map(v=>({vi:v,en:v}))).map((v,i)=><li key={i}>{t(v,locale)}</li>)}</ul></div></div>
   </>}
   </div>}
   {id==="projects"&&<div className="tx-project-list"><div className="tx-app-catalog-heading"><p className="tx-device-kicker">{l("Ứng dụng cá nhân","Personal apps","개인 앱")}</p><span>{PROJECTS.length} {l("dự án","projects","프로젝트")}<span className="tx-sr-only"> · {l("3 ô dự án tương lai","3 future project slots","향후 프로젝트 슬롯 3개")}</span></span></div><div className="tx-arcade-app-grid">{PROJECTS.map((item,i)=><article key={item.name}><span className="tx-app-icon" data-project={i} aria-hidden="true"><ProjectPixelIcon index={i}/></span><div><h3>{item.name}</h3><p>{t(item.desc,locale)}</p></div></article>)}{[0,1,2].map(i=><article key={"future-"+i} className="tx-project-placeholder" aria-hidden="true"><span className="tx-app-icon" aria-hidden="true"><svg viewBox="0 0 12 12" shapeRendering="crispEdges" focusable="false"><path fill="currentColor" d="M5 2h2v3h3v2H7v3H5V7H2V5h3z"/></svg></span><div><h3>{l("Đang phát triển","Coming soon","개발 중")}</h3><p>{l("Ô dự án trống","Future slot","빈 프로젝트 슬롯")}</p></div></article>)}</div></div>}
   {id==="certificates"&&(showMenu?<div className="tx-juice-standby" aria-hidden="true">
    <div className="tx-juice-header"><span className="tx-juice-brand">BYTE <b>JUICE</b><i/></span><div><span>FRESH DRINKS</span><small>MENU</small></div></div>
    <div className="tx-juice-menu-grid">{["CITRUS","BERRY","MILK","MINT","PEACH","SODA","GRAPE","APPLE","COCOA"].map((name,i)=><div key={name}><StandbyDrink index={i} code={String(i+1).padStart(2,"0")}/><strong>{name}</strong></div>)}</div>
    <div className="tx-juice-dispenser"><i/><span/></div>
   </div>:<div className="tx-certificate-list tx-juice-selector">
    <div className="tx-juice-header"><span className="tx-juice-brand">BYTE <b>JUICE</b><i aria-hidden="true"/></span><div><span>{l("Chọn chứng chỉ","Choose certificate","자격증 선택")}</span><small>{CERTIFICATES.length} {l("mục","items","항목")}</small></div></div>
    <div className="tx-juice-grid">{CERTIFICATES.map((cert,i)=>{const code=String.fromCharCode(65+Math.floor(i/2))+(i%2+1);return <button key={cert.id} type="button" aria-label={copy.view+" · "+cert.title} onClick={e=>{onAction("certificates",e.nativeEvent.isTrusted);setCertificate(cert)}}><span className="tx-juice-slot">{code}</span><img className="tx-juice-certificate-thumb" src={cert.imageUrl} alt="" loading="lazy" decoding="async"/><strong>{certificateLabels[cert.id]??cert.title}</strong><small>{t(cert.category,locale)}</small><span className="tx-juice-action">{l("Xem","View","보기")}<ChevronRight size={11} aria-hidden="true"/></span></button>})}</div>
    <div className="tx-juice-dispenser" aria-hidden="true"><i/><span/></div>
   </div>)}
   {id==="contact"&&<div className="tx-contact-screen"><div className="tx-billboard-brand"><p className="tx-device-kicker"><i aria-hidden="true"/> BINIO STUDIO / CONTACT</p><h3>{t(PROFILE.fullName,locale)}</h3><p>{t(PROFILE.availability,locale)}</p></div><div className="tx-billboard-actions"><a href={"mailto:"+PROFILE.email}><Mail size={17}/>{PROFILE.email}</a><a href={"tel:"+PROFILE.phone}><Phone size={17}/>{PROFILE.phone}</a><a href={PROFILE.cvUrl} target="_blank" rel="noreferrer">{copy.cv}<ArrowUpRight size={17}/></a></div></div>}
  </div>
  {certificate&&<CertificateDialog cert={certificate} locale={locale} onClose={()=>setCertificate(null)}/>}
 </section>;
}
