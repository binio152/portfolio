import type {Lang} from "../data/portfolioData";

/** Frame-driven SVG artwork, composed within SkillDemo's 760 × 448 canvas.
 * The normalized phase is supplied by the existing Remotion Player. */
type Props={phase:number;lang?:Lang};
const ink="var(--accent-signal)",paper="var(--bg-surface)",line="var(--art-line)",tint="var(--tint)",text="var(--text-primary)";
const tau=2*Math.PI;
const soft=(t:number,a:number,b:number)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
const mix=(a:number,b:number,x:number)=>a+(b-a)*x;
const phaseTime=(phase:number)=>((phase%tau)+tau)%tau/tau;
const tr=(lang:Lang,vi:string,en:string,ko:string)=>({vi,en,ko})[lang];

/** One report slide: draft → aligned hierarchy → chart and color → completed
 * preview. The lower editing track represents a real stage, not audio. */
export function OriginalMediaArt({phase,lang="vi"}:Props){
 const t=phaseTime(phase),reset=soft(t,.92,.99),align=soft(t,.07,.40)*(1-reset),color=soft(t,.30,.57)*(1-reset),chart=soft(t,.44,.73)*(1-reset),done=soft(t,.72,.80)*(1-reset);
 const head=mix(202,158,align),cardX=mix(172,158,align),cardY=mix(190,172,align),barX=mix(393,418,align),barY=mix(254,263,align),play=148+434*(soft(t,.035,.80)*(1-reset));
 const label=tr(lang,"BÁO CÁO TUẦN","WEEKLY REPORT","주간 보고서");
 return <>
  <g><rect x="70" y="40" width="620" height="278" rx="14" fill={paper} stroke={line} strokeWidth="2"/><path d="M70 79H690" stroke={line}/></g>
  <g transform="translate(96 50)" fill="none" stroke={ink} strokeWidth="2"><rect width="24" height="18" rx="2"/><path d="M5 6h14M5 12h8"/></g>
  <text x="132" y="65" fontSize="21" fontWeight="700" fill={ink}>{tr(lang,"Slide","Slide","슬라이드")}</text>
  <g fill={ink} stroke="none" fontSize="18" fontWeight="700" textAnchor="end">
   <text x="666" y="65" opacity={1-done}>{tr(lang,"Bản nháp","Draft","초안")}</text>
   <text x="666" y="65" opacity={done}>{tr(lang,"Hoàn tất","Ready","완료")}</text>
  </g>
  <rect x="127" y="95" width="506" height="202" rx="6" fill={paper} stroke={line} strokeWidth="2"/>
  <rect x="128" y="96" width="504" height="201" rx="5" fill={tint} opacity={color*.8}/>
  {/* A very brief alignment grid and visible snap guides, not an opaque effect. */}
  <g opacity={Math.sin(Math.PI*align)*.85} stroke={ink} strokeWidth="2" strokeDasharray="6 5">
   <path d="M158 105V287 M402 105V287 M142 166H618 M142 270H618"/>
  </g>
  <g stroke="none">
   <text x={head} y={mix(149,140,align)} fontSize={mix(24,29,align)} fontWeight={600+200*align} transform={`rotate(${-2*(1-align)} ${head} 140)`} fill={text}>{label}</text>
   <rect x={head} y="150" width={mix(162,102,align)} height="4" rx="2" fill={ink} opacity={.25+.75*color}/>
  </g>
  {/* Generic visual status marks, deliberately no numerical sample KPI. */}
  <g transform={`translate(${cardX} ${cardY}) rotate(${3*(1-align)})`}>
   <rect width="208" height="93" rx="6" fill={paper} stroke={line} strokeWidth="2"/>
   <rect width="208" height="93" rx="6" fill={tint} opacity={color*.55}/>
   <text x="16" y="31" fontWeight="700" fontSize="22" fill={ink} stroke="none">{tr(lang,"ĐÃ XONG","COMPLETE","완료")}</text>
   {[0,1,2,3].map(i=><rect key={i} x={17+i*29} y="49" width="21" height="21" rx="3" fill={i===0?ink:line} opacity={i===0?.55+.35*chart:1}/>)}
   <circle cx="174" cy="62" r="17" fill={tint} stroke={line} strokeWidth="2"/>
   <g opacity={chart}><circle cx="174" cy="62" r="17" fill={ink}/><path d="M166 62l6 6 11-12" stroke={paper} strokeWidth="3" fill="none"/></g>
  </g>
  <g transform={`translate(${barX} ${barY}) rotate(${-4*(1-align)})`}>
   <path d="M-8 4H166" stroke={line} strokeWidth="2"/>
   {[48,76,61,95].map((height,i)=>{
    const h=mix(21+i*9,height,chart);
    return <rect key={i} x={i*42} y={-h} width="28" height={h} rx="3" fill={ink} opacity={.42+.40*color}/>;
   })}
  </g>
  <g transform="translate(601 116)" opacity={done}><circle r="13" fill={ink}/><path d="M-6 0l4 4 8-9" stroke={paper} strokeWidth="3" fill="none"/></g>
  {/* Compact editor timeline below the live slide. */}
  <rect x="70" y="335" width="620" height="76" rx="10" fill={paper} stroke={line} strokeWidth="2"/>
  <g transform="translate(94 357)" stroke={ink} fill="none" strokeWidth="2"><rect width="22" height="24" rx="3"/><path d="M5 0V24M17 0V24M0 8H5M0 16H5M17 8H22M17 16H22"/></g>
  {[0,1,2].map(i=><g key={i} transform={`translate(${148+i*147} 349)`}>
   <rect width="140" height="40" rx="4" fill={tint} stroke={line} strokeWidth="1.5"/>
   <path d={i===0?"M15 16h16m-16 6h9":i===1?"M15 16h17m-17 6h17":"M15 26v-8m7 8V14m7 12V11"} stroke={ink} strokeWidth="2.6"/>
   <text x="48" y="26" fontSize="20" fontWeight="650" fill={ink} stroke="none">{[tr(lang,"Nháp","Draft","초안"),tr(lang,"Căn","Align","정렬"),tr(lang,"Xong","Ready","완료")][i]}</text>
  </g>)}
  <path d={`M${play} 341V398`} stroke={ink} strokeWidth="3"/>
  <path d={`M${play-7} 338h14v8l-7 6-7-6Z`} fill={ink}/>
 </>;
}

