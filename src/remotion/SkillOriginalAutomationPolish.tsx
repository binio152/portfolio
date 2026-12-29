import {FileText,Mail,Check,MousePointer2,ClipboardCheck} from "lucide-react";
import type {Lang} from "../data/portfolioData";

type Props={phase:number;lang?:Lang};
const ink="var(--accent-signal)",paper="var(--bg-surface)",text="var(--text-primary)",muted="var(--text-secondary)";
const line="color-mix(in srgb,var(--text-secondary) 25%,var(--bg-surface))";
const tint="color-mix(in srgb,var(--text-secondary) 8%,var(--bg-surface))";
const teal="#6f9990";
const copy={
 vi:{sample:"Dữ liệu mẫu",doc:"Hồ sơ / Email",extract:"Trích dữ liệu",review:"Người duyệt",update:"Cập nhật bảng",code:"Mã",amount:"SL",approved:"Đã duyệt",saved:"Đã cập nhật"},
 en:{sample:"Sample data",doc:"Docs / Email",extract:"Extract fields",review:"Human review",update:"Update table",code:"ID",amount:"Qty",approved:"Approved",saved:"Updated"},
 ko:{sample:"예시 데이터",doc:"문서 / 메일",extract:"정보 추출",review:"담당자 검토",update:"표 업데이트",code:"번호",amount:"수량",approved:"승인 완료",saved:"반영 완료"}
} as const;
function ease(t:number,a:number,b:number){const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
function Flow({d,p}:{d:string;p:number}){
 return <g fill="none" strokeWidth="3"><path d={d} stroke={line}/><path d={d} pathLength="1" stroke={ink} strokeOpacity=".86" strokeDasharray="1" strokeDashoffset={1-p}/></g>;
}
function Checked({x,y}:{x:number;y:number}){
 return <g><circle cx={x} cy={y} r="13.5" fill={paper} stroke={teal} strokeWidth="2"/><Check x={x-9} y={y-9} color={teal} size={18} strokeWidth={2.6}/></g>;
}
function Fields({x,y,active=false}:{x:number;y:number;active?:boolean}){
 return <g transform={`translate(${x} ${y})`} fill={active?ink:muted} opacity={active?.65:.45}>
  {[0,1,2].map(i=><rect key={i} x={i*18} width="13" height="13" rx="1.5"/>)}
 </g>;
}
function Amount({x,y,active=false}:{x:number;y:number;active?:boolean}){
 return <rect x={x} y={y} width="17" height="17" rx="2" fill={active?teal:muted} opacity={active?.9:.45}/>;
}

/** Original four-stage workflow; same geometry and pacing, calmer visual language.
 *  All fields are schematic blocks, not purported real records or measurements. */
export function AutomationOriginalPolish({phase,lang="vi"}:Props){
 const l=copy[lang],t=phase/(2*Math.PI),reset=1-ease(t,.94,1);
 const a=ease(t,.09,.23)*reset,b=ease(t,.30,.48)*reset,c=ease(t,.55,.75)*reset;
 const cursorOpacity=ease(t,.35,.40)*(1-ease(t,.54,.61));
 const cursorY=286+32*ease(t,.40,.48);
 return <g data-original-automation-polish>
  <rect width="760" height="448" fill={paper} opacity=".75"/>
  <Flow d="M340 120H420" p={a}/>
  <Flow d="M584 193V221H176V249" p={b}/>
  <Flow d="M340 321H420" p={c}/>
  {/* Keep the original four stations but remove the repeated glossy shadows. */}
  <g fill={paper} stroke={line} strokeWidth="1.6">
   <rect x="22" y="25" width="318" height="168" rx="8"/>
   <rect x="420" y="25" width="318" height="168" rx="8"/>
   <rect x="22" y="249" width="318" height="159" rx="8"/>
   <rect x="420" y="249" width="318" height="159" rx="8"/>
  </g>
  <g fill={text} stroke="none" fontFamily="inherit" fontSize="25" fontWeight="650">
   {[[l.doc,42,58],[l.extract,440,58],[l.review,42,282],[l.update,440,282]].map(([v,x,y],i)=><text key={i} x={x} y={y}>{v}</text>)}
   <FileText x={44} y={84} size={72} color={muted} strokeWidth={1.6}/>
   <Mail x={106} y={110} size={55} color={ink} strokeWidth={1.6}/>
   <g fontSize="22" fill={muted} fontWeight="600">
    <text x="181" y="113">{l.code}</text><text x="285" y="113">{l.amount}</text>
   </g>
   <Fields x={181} y={130}/><Amount x={285} y={128}/>
   <g opacity={a}>
    <rect x="441" y="79" width="276" height="44" rx="3" fill={tint}/>
    <rect x="441" y="132" width="276" height="44" rx="3" fill={tint}/>
    <text x="455" y="108" fontSize="23" fill={muted}>{l.code}</text>
    <text x="455" y="161" fontSize="23" fill={muted}>{l.amount}</text>
    <Fields x={648} y={94} active/><Amount x={682} y={145} active/>
   </g>
   <g opacity={1-a}><ClipboardCheck x={549} y={85} size={64} color={muted} strokeWidth={1.5}/></g>
   <rect x="43" y="301" width="276" height="51" rx="3" fill={tint} stroke={line}/>
   <Fields x={61} y={321} active/><Amount x={283} y={319} active/>
   <g opacity={b}><Checked x={58} y={384}/><text x="85" y="392" fontSize="23" fill={muted}>{l.approved}</text></g>
   <g stroke={line} strokeWidth="1.4">
    <rect x="440" y="298" width="277" height="83" rx="3" fill={paper}/>
    <path d="M440 298H717V336H440Z" fill={tint} stroke="none"/>
    <path d="M575 298V381M440 336H717"/>
   </g>
   <g fontSize="22" fill={muted} fontWeight="650"><text x="457" y="324">{l.code}</text><text x="592" y="324">{l.amount}</text></g>
   <g opacity={c}><Fields x={457} y={349} active/><Amount x={592} y={347} active/><Checked x={456} y={393}/><text x="482" y="401" fontSize="22" fill={muted}>{l.saved}</text></g>
   <rect x="296" y="207" width="168" height="28" fill={paper}/><text x="380" y="229" fontSize="21" textAnchor="middle" fill={muted} fontWeight="550">{l.sample}</text>
  </g>
  <g opacity={cursorOpacity}><MousePointer2 x={274} y={cursorY} size={30} fill={ink} color={paper} strokeWidth={1.5}/></g>
 </g>;
}
