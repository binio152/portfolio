import type { Lang } from "../data/portfolioData";

type Props = {phase:number;lang?:Lang};
const accent="var(--accent-signal)",paper="var(--bg-surface)",text="var(--text-primary)",muted="var(--text-secondary)";
const line="color-mix(in srgb,var(--accent-signal) 20%,var(--bg-surface))";
const tint="color-mix(in srgb,var(--accent-signal) 7%,var(--bg-surface))";
const tau=2*Math.PI;
const soft=(t:number,a:number,b:number)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
const phaseTime=(phase:number)=>((phase%tau)+tau)%tau/tau;
const tr=(lang:Lang,vi:string,en:string,ko:string)=>({vi,en,ko})[lang];

// Original paired work-record examples retained. The date is a neutral
// visual placeholder rather than an invented exact date.
const requests=[
 {vi:"Yêu cầu",ko:"요청",left:"Báo cáo tuần",right:"주간 보고서",key:"task"},
 {vi:"Hạn",ko:"기한",left:null,right:null,key:"date"},
 {vi:"Trạng thái",ko:"상태",left:"Hoàn tất",right:"완료",key:"status"},
] as const;

function FileMark({x,y}:{x:number;y:number}){
 return <path transform={`translate(${x} ${y})`} d="M0 0h13l6 6v17H0zM13 0v7h6M4 12h11m-11 5h8" fill="none" stroke={accent} strokeWidth="1.8"/>;
}
function DateBlocks({x,y}:{x:number;y:number}){
 return <g data-date-placeholder="true" fill={accent} opacity=".45">
  {[0,1,2,3].map(i=><rect key={i} x={x+i*17} y={y} width="13" height="13" rx="2"/>)}
 </g>;
}

/** Polish of original CodeArt, not an isometric scene. Its two panels,
 * three matching transitions, and lower JSON result retain the original
 * composition, meaningful bilingual words, and exact normalized timing. */
export function OriginalTechPolish({phase,lang="vi"}:Props){
 const t=phaseTime(phase),reset=soft(t,.91,.99);
 const scan=(i:number)=>soft(t,.10+i*.15,.27+i*.15)*(1-reset);
 const result=soft(t,.58,.77)*(1-reset);
 return <>
  {/* Quiet matte background removes synthetic glow/dots, leaving original
      cards and their interaction as the visual focus. */}
  <rect width="760" height="448" fill="color-mix(in srgb,var(--accent-signal) 2%,var(--bg-surface))"/>
  <g fill={paper} stroke={line} strokeWidth="1.6">
   <rect x="44" y="52" width="312" height="269" rx="12"/>
   <rect x="404" y="52" width="312" height="269" rx="12"/>
   <path d="M44 98H356 M404 98H716" fill="none" strokeWidth="1.4"/>
  </g>
  <FileMark x={64} y={64}/><FileMark x={424} y={64}/>
  <g textAnchor="end" fill={accent} stroke="none" fontWeight="750" fontSize="21"><text x="336" y="83">VI</text><text x="696" y="83">KO</text></g>
  <g fill={text} stroke="none" fontWeight="750" fontSize="26">
   <text x="64" y="131">Phiếu công việc</text><text x="424" y="131">업무 요청서</text>
  </g>
  {requests.map((item,i)=>{
   const amount=scan(i),y=149+i*53;
   return <g key={item.key} data-record-row={item.key}>
    <rect x="59" y={y} width="282" height="48" rx="5" fill={tint} opacity={.72+.28*amount}/>
    <rect x="419" y={y} width="282" height="48" rx="5" fill={tint} opacity={.4+.6*amount}/>
    <path d={`M341 ${y+24}H419`} stroke={line} strokeWidth="1.8"/>
    <path d={`M341 ${y+24}H419`} stroke={accent} strokeWidth="2.4" pathLength="1" strokeDasharray="1" strokeDashoffset={1-amount}/>
    <circle cx={341+78*amount} cy={y+24} r="3.8" fill={accent} opacity={Math.sin(amount*Math.PI)}/>
    <g fill={muted} stroke="none" fontSize="18" fontWeight="650">
     <text x="70" y={y+18}>{item.vi}</text><text x="430" y={y+18}>{item.ko}</text>
    </g>
    {item.left!==null&&item.right!==null?<g fill={text} stroke="none" fontSize="22" fontWeight="650">
     <text x="70" y={y+41}>{item.left}</text><text x="430" y={y+41}>{item.right}</text>
    </g>:<><DateBlocks x={70} y={y+25}/><DateBlocks x={430} y={y+25}/></>}
    <path d={`M680 ${y+25}l3 3 7-7`} stroke={accent} strokeWidth="2.4" fill="none" opacity={amount}/>
   </g>;
  })}
  <rect x="99" y="344" width="562" height="64" rx="10" fill={paper} stroke={line} strokeWidth="1.6"/>
  <text x="119" y="365" fill={muted} stroke="none" fontSize="18" fontWeight="700">{tr(lang,"DỮ LIỆU MẪU","SAMPLE DATA","데이터 예시")}</text>
  <text x="119" y="391" fill={muted} stroke="none" fontSize="20" fontFamily="ui-monospace,monospace" opacity={1-result}>{"{ … }"}</text>
  <text x="119" y="391" fill={text} stroke="none" fontSize="20" fontFamily="ui-monospace,monospace" data-json-result="true" opacity={result}>{'{"task":"report", "status":"done"}'}</text>
  <path d="M632 372l5 5 10-11" stroke={accent} strokeWidth="2.5" fill="none" opacity={result}/>
 </>;
}
