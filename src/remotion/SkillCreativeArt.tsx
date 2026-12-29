import type {Lang} from "../data/portfolioData";

/** Frame-driven SVG artwork, composed within SkillDemo's 760 × 448 canvas.
 * The normalized phase is supplied by the existing Remotion Player. */
type Props={phase:number;lang?:Lang};
const ink="var(--accent-signal)",paper="var(--bg-surface)",line="var(--art-line)",tint="var(--tint)",text="var(--text-primary)",muted="var(--text-muted)",prism="url(#skill-prism)";
const tau=2*Math.PI;
const soft=(t:number,a:number,b:number)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
const mix=(a:number,b:number,x:number)=>a+(b-a)*x;
const phaseTime=(phase:number)=>((phase%tau)+tau)%tau/tau;
const tr=(lang:Lang,vi:string,en:string,ko:string)=>({vi,en,ko})[lang];

function Chrome({x,y}:{x:number;y:number}){
 return <g fill={ink} stroke="none">{[0,1,2].map(i=><circle key={i} cx={x+i*14} cy={y} r="4" opacity={.42+i*.24}/>)}</g>;
}

/** One report slide: draft → aligned hierarchy → chart and color → completed
 * preview. The lower editing track represents a real stage, not audio. */
export function StudioArt({phase,lang="vi"}:Props){
 const t=phaseTime(phase),reset=soft(t,.92,.99),align=soft(t,.07,.40)*(1-reset),color=soft(t,.30,.57)*(1-reset),chart=soft(t,.44,.73)*(1-reset),done=soft(t,.72,.80)*(1-reset);
 const head=mix(202,158,align),cardX=mix(172,158,align),cardY=mix(190,172,align),barX=mix(393,418,align),barY=mix(254,263,align),play=148+434*(soft(t,.035,.80)*(1-reset));
 const label=tr(lang,"BÁO CÁO TUẦN","WEEKLY REPORT","주간 보고서");
 return <>
  <g className="art-paper"><rect x="70" y="40" width="620" height="278" rx="22"/><path d="M70 79H690" stroke={line}/></g>
  <Chrome x={94} y={59}/>
  <text x="142" y="65" fontSize="18" fontWeight="700" fill={ink}>SLIDE / 01</text>
  <g fill={ink} stroke="none" fontSize="18" fontWeight="700" textAnchor="end">
   <text x="666" y="65" opacity={1-done}>{tr(lang,"Bản nháp","Draft","초안")}</text>
   <text x="666" y="65" opacity={done}>{tr(lang,"Hoàn tất","Ready","완료")}</text>
  </g>
  <rect x="127" y="95" width="506" height="202" rx="10" fill={paper} stroke={line} strokeWidth="2"/>
  <rect x="128" y="96" width="504" height="201" rx="9" fill={tint} opacity={color*.8}/>
  {/* A very brief alignment grid and visible snap guides, not an opaque effect. */}
  <g opacity={Math.sin(Math.PI*align)*.85} stroke={ink} strokeWidth="2" strokeDasharray="6 5">
   <path d="M158 105V287 M402 105V287 M142 166H618 M142 270H618"/>
  </g>
  <g stroke="none">
   <text x={head} y={mix(149,140,align)} fontSize={mix(24,29,align)} fontWeight={600+200*align} transform={`rotate(${-2*(1-align)} ${head} 140)`} fill={text}>{label}</text>
   <rect x={head} y="150" width={mix(162,102,align)} height="4" rx="2" fill={ink} opacity={.25+.75*color}/>
  </g>
  {/* These are neutral illustrative figures, not a claimed personal KPI. */}
  <g transform={`translate(${cardX} ${cardY}) rotate(${3*(1-align)})`}>
   <rect width="208" height="93" rx="9" fill={paper} stroke={line} strokeWidth="2"/>
   <rect width="208" height="93" rx="9" fill={prism} opacity={.16*color}/>
   <text x="16" y="31" fontWeight="700" fontSize="19" fill={ink} stroke="none">{tr(lang,"ĐÃ XONG","COMPLETE","완료")}</text>
   <text x="16" y="71" fontWeight="800" fontSize="37" fill={text} stroke="none">12 <tspan fontSize="23" fontWeight="500">/ 16</tspan></text>
   <circle cx="174" cy="62" r="18" fill="none" stroke={line} strokeWidth="5"/>
   <circle cx="174" cy="62" r="18" fill="none" stroke={ink} strokeWidth="5" pathLength="100" strokeDasharray={`${75*chart} 100`} transform="rotate(-90 174 62)"/>
  </g>
  <g transform={`translate(${barX} ${barY}) rotate(${-4*(1-align)})`}>
   <path d="M-8 4H166" stroke={line} strokeWidth="2"/>
   {[48,76,61,95].map((height,i)=>{
    const h=mix(21+i*9,height,chart);
    return <g key={i}><rect x={i*42} y={-h} width="28" height={h} rx="4" fill={prism} opacity={.42+.58*color}/><text x={i*42+14} y="23" textAnchor="middle" fontSize="15" fill={ink} stroke="none">{i+1}</text></g>;
   })}
  </g>
  <g transform="translate(601 116)" opacity={done}><circle r="13" fill={ink}/><path d="M-6 0l4 4 8-9" stroke={paper} strokeWidth="3" fill="none"/></g>
  {/* Compact editor timeline below the live slide. */}
  <g className="art-paper"><rect x="70" y="335" width="620" height="76" rx="16"/></g>
  <text x="94" y="365" fontSize="18" fill={ink} stroke="none" fontWeight="700">V1</text>
  {[0,1,2].map(i=><g key={i} transform={`translate(${148+i*147} 349)`}>
   <rect width="140" height="40" rx="7" fill={tint} stroke={line} strokeWidth="1.5"/>
   <rect x="10" y="9" width="28" height="22" rx="3" fill={paper} stroke={line}/>
   <path d={i===0?"M15 16h16m-16 6h9":i===1?"M15 16h17m-17 6h17":"M15 26v-8m7 8V14m7 12V11"} stroke={ink} strokeWidth="2.6"/>
   <text x="48" y="26" fontSize="17" fontWeight="650" fill={ink} stroke="none">{[tr(lang,"Nháp","Draft","초안"),tr(lang,"Căn","Align","정렬"),tr(lang,"Xong","Ready","완료")][i]}</text>
  </g>)}
  <path d={`M${play} 341V398`} stroke={ink} strokeWidth="3"/>
  <path d={`M${play-7} 338h14v8l-7 6-7-6Z`} fill={ink}/>
 </>;
}

const requests=[
 {vi:"Yêu cầu",ko:"요청",left:"Báo cáo tuần",right:"주간 보고서",key:"task"},
 {vi:"Hạn",ko:"기한",left:"12/06",right:"12/06",key:"date"},
 {vi:"Trạng thái",ko:"상태",left:"Hoàn tất",right:"완료",key:"status"},
] as const;

/** Bilingual example work record + a compact structured-data result. No real
 * document, personal information, translation claim or hidden network work. */
export function CodeArt({phase,lang="vi"}:Props){
 const t=phaseTime(phase),reset=soft(t,.91,.99);
 const scan=(i:number)=>soft(t,.10+i*.15,.27+i*.15)*(1-reset);
 const result=soft(t,.58,.77)*(1-reset);
 return <>
  <g className="art-paper">
   <rect x="44" y="52" width="312" height="269" rx="19"/><rect x="404" y="52" width="312" height="269" rx="19"/>
   <path d="M44 98H356 M404 98H716" stroke={line}/>
  </g>
  <Chrome x={64} y={75}/><Chrome x={424} y={75}/>
  <g textAnchor="end" fill={ink} stroke="none" fontWeight="750" fontSize="21"><text x="336" y="83">VI</text><text x="696" y="83">KO</text></g>
  <g fill={text} stroke="none" fontWeight="800" fontSize="26">
   <text x="64" y="131">Phiếu công việc</text><text x="424" y="131">업무 요청서</text>
  </g>
  {[0,1,2].map(i=>{
   const item=requests[i],amount=scan(i),y=149+i*53;
   return <g key={item.key}>
    <rect x="59" y={y} width="282" height="48" rx="8" fill={tint} opacity={.50+.48*amount}/>
    <rect x="419" y={y} width="282" height="48" rx="8" fill={tint} opacity={.18+.80*amount}/>
    <path d={`M341 ${y+24}H419`} stroke={line} strokeWidth="2"/>
    <path d={`M341 ${y+24}H419`} stroke={ink} strokeWidth="3" pathLength="1" strokeDasharray="1" strokeDashoffset={1-amount}/>
    <circle cx={341+78*amount} cy={y+24} r="5" fill={ink} opacity={Math.sin(amount*Math.PI)}/>
    <g fill={ink} stroke="none" fontSize="17" fontWeight="700">
     <text x="70" y={y+18}>{item.vi}</text><text x="430" y={y+18}>{item.ko}</text>
    </g>
    <g fill={text} stroke="none" fontSize="22" fontWeight="650">
     <text x="70" y={y+41}>{item.left}</text><text x="430" y={y+41}>{item.right}</text>
    </g>
    <g transform={`translate(684 ${y+25})`} opacity={amount}>
     <circle r="10" fill={ink}/><path d="M-4 0l3 3 5-6" stroke={paper} strokeWidth="2.5" fill="none"/>
    </g>
   </g>
  })}
  <g className="art-paper"><rect x="99" y="344" width="562" height="64" rx="15"/></g>
  <text x="119" y="365" fill={ink} stroke="none" fontSize="16" fontWeight="750">{tr(lang,"DỮ LIỆU MẪU","SAMPLE DATA","데이터 예시")}</text>
  <text x="119" y="391" fill={muted} stroke="none" fontSize="20" fontFamily="ui-monospace,monospace" opacity={1-result}>{"{ … }"}</text>
  <text x="119" y="391" fill={text} stroke="none" fontSize="20" fontFamily="ui-monospace,monospace" opacity={result}>{'{"task":"report", "status":"done"}'}</text>
  <g transform="translate(639 372)" opacity={result}><circle r="13" fill={ink}/><path d="M-6 0l4 4 8-9" stroke={paper} strokeWidth="3" fill="none"/></g>
 </>;
}
