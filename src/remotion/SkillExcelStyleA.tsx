import { Easing, interpolate } from "remotion";
import type { Lang } from "../data/portfolioData";

type ArtProps = {phase:number;lang?:Lang};
const paper="#fffaf0",ink="#35444d",muted="#69767a",violet="#796d9f",teal="#4f817b",line="#d5d4ca",rose="#a75d60";
const ease=(t:number,a:number,b:number)=>interpolate(t,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});
const move=(t:number,a:number,b:number)=>a+(b-a)*t;
const labels={
 vi:{sheet:"Đối soát số liệu",sample:"SỐ LIỆU MẪU",group:"Nhóm",book:"Sổ",count:"Thực",diff:"Lệch",total:"Tổng",summary:"Tổng hợp"},
 en:{sheet:"Stock reconciliation",sample:"SAMPLE DATA",group:"Group",book:"Book",count:"Count",diff:"Diff",total:"Total",summary:"Summary"},
 ko:{sheet:"재고 대조",sample:"예시 데이터",group:"그룹",book:"장부",count:"실사",diff:"차이",total:"합계",summary:"집계"}
} as const;
const tableRows=[{id:"A1",group:"A",book:24,count:24,sorted:0},{id:"B1",group:"B",book:18,count:17,sorted:2},{id:"A2",group:"A",book:12,count:12,sorted:1},{id:"B2",group:"B",book:8,count:9,sorted:3}];
const totals=["A","B"].map(group=>({group,count:tableRows.filter(r=>r.group===group).reduce((sum,r)=>sum+r.count,0)}));
const grand=totals.reduce((sum,r)=>sum+r.count,0);
function Desk({id}:{id:string}){
 return <>
  <defs>
   <linearGradient id={id+"-desk"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#eeeae3"/><stop offset="1" stopColor="#e1dcd4"/></linearGradient>
   <linearGradient id={id+"-page"} x1="0" y1="0" x2=".55" y2="1"><stop stopColor="#fffdf6"/><stop offset="1" stopColor="#f7f1e5"/></linearGradient>
   <pattern id={id+"-grain"} width="11" height="11" patternUnits="userSpaceOnUse"><path d="M1 4h2M7 8h1M9 2h1" stroke="#aaa394" strokeWidth=".6" opacity=".22"/></pattern>
  </defs>
  <rect width="760" height="448" fill={"url(#"+id+"-desk)"}/>
  <rect width="760" height="448" fill={"url(#"+id+"-grain)"}/>
  <path d="M0 422L760 392" stroke="#c8c3b9" strokeWidth="1.4" opacity=".35"/>
 </>;
}
function Paper({w,h,id}:{w:number;h:number;id:string}){
 return <g>
  <rect x="11" y="14" width={w} height={h} rx="5" fill="#9b958b" opacity=".13"/>
  <rect x="6" y="8" width={w} height={h} rx="5" fill="#aea79c" opacity=".32"/>
  <rect x="-4" y="5" width={w} height={h} rx="4" fill="#ddd6c9" stroke="#c8c1b7"/>
  <rect width={w} height={h} rx="4" fill={"url(#"+id+"-page)"} stroke="#c9c6ba" strokeWidth="1.2"/>
  <path d={`M8 9H${w-9}M8 ${h-8}H${w-9}`} stroke="#fffef7" strokeWidth="1"/>
 </g>;
}
function Clip({x,y,rotate=0}:{x:number;y:number;rotate?:number}){
 return <g transform={`translate(${x} ${y}) rotate(${rotate})`} fill="none">
  <path d="M0 42V9q0-11 9-11t9 11v42q0 7-6 7t-6-7V17" stroke="#514e4b" strokeWidth="4.6" opacity=".15" transform="translate(2 2)"/>
  <path d="M0 42V9q0-11 9-11t9 11v42q0 7-6 7t-6-7V17" stroke="#827d76" strokeWidth="3.5"/>
  <path d="M0 38V9q0-11 9-11" stroke="#eeeeea" strokeWidth=".9"/>
 </g>;
}
function CheckMark({x,y,size=1,opacity=1}:{x:number;y:number;size?:number;opacity?:number}){
 return <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}><path d="M0 11l8 8L25 0" stroke={teal} strokeWidth="4.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></g>;
}
export function ExcelPaperArt({phase,lang="vi"}:ArtProps){
 const t=phase/(2*Math.PI),l=labels[lang],reset=1-ease(t,.91,1);
 const sort=ease(t,.15,.32)*reset,check=ease(t,.36,.50)*reset,report=ease(t,.53,.69)*reset;
 const x=move(report,122,62),w=move(report,514,638);
 const tableW=move(report,456,354),cols=[.13,.38,.63,.87];
 return <g data-office-art="sheets-v2" fontFamily="system-ui,sans-serif" fill={ink}>
  <Desk id="sheet-v2"/>
  {/* one ledger page, larger when the summary unfolds */}
  <g transform={`translate(${x} 56) rotate(${-1.8+1.8*report} ${w/2} 158)`}>
   <Paper w={w} h={323} id="sheet-v2"/>
   <rect x="0" y="0" width={w} height="8" rx="2" fill={teal}/>
   <text x="30" y="53" fontSize="26" fontWeight="750" letterSpacing="-.65">{l.sheet}</text>
   <text x={w-30} y="51" textAnchor="end" fontSize="13" fontWeight="750" fill={muted} letterSpacing="1">{l.sample}</text>
   <g transform="translate(28 73)">
    <rect width={tableW} height="36" rx="2" fill="#dce7e1"/>
    {([l.group,l.book,l.count,l.diff] as const).map((word,i)=><text key={i} x={tableW*cols[i]} y="25" fontSize="20" fontWeight="700" textAnchor="middle" fill="#385d59">{word}</text>)}
    {[0,1,2,3].map(i=><g key={i}><rect y={36+i*38} width={tableW} height="38" fill={i%2?"#f1eee6":"#fffcf3"}/><path d={`M0 ${74+i*38}H${tableW}`} stroke={line} strokeWidth="1"/></g>)}
    {[.25,.5,.75].map(p=><path key={p} d={`M${tableW*p} 36V188`} stroke={line} strokeWidth=".9"/>)}
    {tableRows.map((r,i)=>{
     const rowY=36+move(sort,i,r.sorted)*38,d=r.count-r.book;
     return <g key={r.id} transform={`translate(0 ${rowY})`} data-row-id={r.id}>
      <rect width={tableW} height="38" fill={paper} opacity={sort>0&&sort<1?.95:0}/>
      <rect x="2" y="2" width="4" height="34" rx="1" fill={r.group==="A"?teal:violet} opacity=".8"/>
      <rect x={tableW*.76+2} y="3" width={tableW*.24-4} height="32" rx="2" fill={d===0?"#e0ebe4":"#ead6ce"} opacity={check}/>
      <g fontFamily="ui-monospace,monospace" fontSize="24" fontWeight="650" textAnchor="middle">
       <text x={tableW*cols[0]} y="27">{r.group}</text>
       <text x={tableW*cols[1]} y="27">{r.book}</text>
       <text x={tableW*cols[2]} y="27">{r.count}</text>
       <text x={tableW*cols[3]} y="27" opacity={check} fill={d===0?teal:rose}>{d>0?"+":""}{d}</text>
      </g>
     </g>;
    })}
    <path d={`M0 193H${tableW}`} stroke={teal} strokeWidth="1.6"/>
    <text x="2" y="221" fontSize="18" fill={muted} fontWeight="650">{l.total}</text>
    <text x={tableW*cols[1]} y="221" textAnchor="middle" fontSize="25" fontWeight="750">62</text>
    <text x={tableW*cols[2]} y="221" textAnchor="middle" fontSize="25" fontWeight="750">{grand}</text>
    <text x={tableW*cols[3]} y="221" textAnchor="middle" fontSize="25" fontWeight="750" fill={teal} opacity={check}>0</text>
   </g>
   <g opacity={report} transform={`translate(${w-222} 80)`}>
    <path d="M-11 0V225" stroke="#d2cec2" strokeWidth="1.4" strokeDasharray="3 6"/>
    <text x="0" y="22" fontSize="22" fontWeight="750" fill={muted}>{l.summary}</text>
    <path d="M7 171H190" stroke="#9caaa1" strokeWidth="1.2"/>
    {totals.map(({group,count},i)=>{
     const height=count/36*111*report,xx=39+i*94;
     return <g key={group}>
      <path d={`M${xx} ${171-height}l7-5h41v${height}l-7 5z`} fill={i?violet:teal} opacity=".42"/>
      <rect x={xx} y={171-height} width="41" height={height} rx="2" fill={i?violet:teal}/>
      <text x={xx+20.5} y={163-height} textAnchor="middle" fontSize="24" fontWeight="750">{count}</text>
      <text x={xx+20.5} y="196" textAnchor="middle" fontSize="19" fill={muted}>{group}</text>
     </g>;
    })}
    <CheckMark x={8} y={211} size={.55} opacity={report}/>
    <text x="30" y="224" fontSize="18" fill={teal}>{l.total} {grand}</text>
   </g>
   <Clip x={w-25} y={-23} rotate={6}/>
  </g>
  {/* understated straightedge, part of the desk, not an extra data panel */}
  <g transform={`translate(${move(report,90,57)} 402) rotate(-5)`} opacity={.8}>
   <path d="M0 0H224L221 13H0Z" fill="#b8b3ad" opacity=".3" transform="translate(2 3)"/>
   <path d="M0 0H224L221 10H0Z" fill="#d5c6a6" stroke="#b3a88c"/>
   {Array.from({length:16},(_,i)=><path key={i} d={`M${12+i*13} 0v${i%4===0?7:4}`} stroke="#8a806c" strokeWidth="1"/>)}
  </g>
 </g>;
}

// Variant 2: a kinetic data poster. The four source strips physically sort,
// then their exact lengths join into group bars; no duplicate analytic cards.
export function ExcelKineticArt({phase,lang="vi"}:ArtProps){
 const t=phase/(2*Math.PI), l=labels[lang],reset=1-ease(t,.91,1);
 const sort=ease(t,.14,.34)*reset,match=ease(t,.31,.43)*reset,join=ease(t,.50,.72)*reset;
 const c=["#246e67","#6955a0"],scale=11.4;
 const poster="#e9eeec",navy="#142e39",sub="#566b71";
 return <g data-office-art="sheets-kinetic" fontFamily="system-ui,sans-serif" fill={navy}>
  <rect width="760" height="448" fill={poster}/>
  <rect x="0" y="0" width="12" height="448" fill="#246e67"/>
  <path d="M44 96H714" stroke="#b6c7c4" strokeWidth="2"/>
  <text x="44" y="72" fontSize="37" fontWeight="850" letterSpacing="-1.15" opacity={1-join}>{l.sheet}</text>
  <text x="44" y="72" fontSize="37" fontWeight="850" letterSpacing="-1.15" opacity={join}>{l.summary}</text>
  <text x="708" y="72" textAnchor="end" fontSize="15" fontWeight="700" letterSpacing="1.3" fill={sub}>{l.sample}</text>
  {/* A single chart area: row bars slide within it instead of forming cards. */}
  <g transform="translate(0 0)">
   {[0,12,24,36].map(n=><g key={n} opacity={join*.8}><path d={`M${144+n*scale} 125V319`} stroke="#c1d0cc" strokeWidth="1.5"/><text x={144+n*scale} y="342" fontSize="18" fill={sub} textAnchor="middle">{n}</text></g>)}
   {tableRows.map((r,i)=>{
    const a=r.group==="A",color=a?c[0]:c[1],initialY=126+i*53,sortedY=126+r.sorted*53,groupY=a?157:248;
    const y=move(join,move(sort,initialY,sortedY),groupY);
    const startX=144,offset=r.id==="A2"?24*scale:r.id==="B2"?17*scale:0,x=startX+offset*join,w=r.count*scale;
    const d=r.count-r.book,first=r.id==="A1"||r.id==="B1";
    return <g key={r.id} data-record={r.id}>
     <rect x={x} y={y} width={w} height={move(join,39,61)} rx={move(join,4,0)} fill={color}/>
     <text x={x+w/2} y={y+move(join,28,40)} textAnchor="middle" fill="#fff" fontSize={move(join,22,26)} fontWeight="800">{r.count}</text>
     <text x="117" y={y+move(join,28,41)} textAnchor="end" fontSize={move(join,26,35)} fontWeight="850" opacity={first?1:1-join} fill={color}>{r.group}</text>
     {d!==0&&<g opacity={match*(1-join)}><text x={x+w+16} y={y+27} fontSize="21" fontWeight="750" fill="#9c474b">{d>0?"+":""}{d}</text><path d={`M${x+w+12} ${y+34}h30`} stroke="#9c474b" strokeWidth="2"/></g>}
    </g>;
   })}
   {totals.map(({group,count},i)=><text key={group} x={158+count*scale} y={i===0?197:288} opacity={join} fill={c[i]} fontSize="37" fontWeight="850">{count}</text>)}
  </g>
  <path d="M44 364H714" stroke="#b6c7c4" strokeWidth="2"/>
  <g opacity={join}>
   <text x="44" y="412" fontSize="24" fontWeight="650" fill={sub}>{l.total}</text>
   <text x="608" y="414" fontSize="51" fontWeight="900" textAnchor="end" letterSpacing="-2">{grand}</text>
  </g>
  <g opacity={(1-join)*match}>
   <text x="44" y="406" fontSize="20" fontWeight="650" fill={sub}>{l.diff}</text>
   <text x="608" y="410" fontSize="34" fontWeight="800" textAnchor="end" fill={teal}>0</text>
  </g>
 </g>;
}
