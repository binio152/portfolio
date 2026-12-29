import {Filter, Check, MousePointer2, Table2} from "lucide-react";
import type {Lang} from "../data/portfolioData";

type ArtProps = {phase:number;lang?:Lang};
const ink="var(--accent-signal)", paper="var(--bg-surface)", line="var(--art-line)", tint="var(--tint)", text="var(--text-primary)";
const green="#6f9990";
const copy={
  vi:{sample:"Dữ liệu mẫu",rows:"Số liệu",group:"Nhóm",expected:"Sổ",actual:"Thực",diff:"Lệch",pivot:"Tổng hợp",filter:"Đối soát",total:"Tổng",check:"Kiểm tra"},
  en:{sample:"Sample data",rows:"Records",group:"Group",expected:"Book",actual:"Count",diff:"Diff",pivot:"Summary",filter:"Reconcile",total:"Total",check:"Checked"},
  ko:{sample:"예시 데이터",rows:"기록",group:"그룹",expected:"장부",actual:"실사",diff:"차이",pivot:"집계",filter:"대조",total:"합계",check:"확인"},
} as const;
function ease(t:number,a:number,b:number) {
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return x*x*(3-2*x);
}
function Cursor({x,y,opacity=1}:{x:number;y:number;opacity?:number}) {
  return <g opacity={opacity}><MousePointer2 x={x} y={y} size={30} fill={ink} color={paper} strokeWidth={1.5}/></g>;
}
function Checked({x,y,opacity=1}:{x:number;y:number;opacity?:number}) {
  return <g opacity={opacity}><Check x={x-11} y={y-11} color={green} size={22} strokeWidth={3}/></g>;
}
// Simple square marks, deliberately illustrative rather than specific metrics.
const records=[["A",[1,1,1],[1,1,1]],["B",[1,1,1],[1,1,0]],["A",[1,1,0],[1,1,0]],["B",[1,0,0],[1,1,0]]] as const;
function CellMarks({x,y,marks}:{x:number;y:number;marks:readonly number[]}){
 return <g>{marks.map((v,i)=><rect key={i} x={x-23+i*17} y={y-6} width="12" height="12" rx="2" fill={v?ink:tint} stroke={v?"none":line} opacity={v?.68:1}/>)}</g>;
}
function MatchMark({x,y,match}:{x:number;y:number;match:boolean}){
 return match
  ?<path d={`M${x-7} ${y}l5 5 10-12`} fill="none" stroke={green} strokeWidth="3.2"/>
  :<g fill="none" stroke={ink} strokeWidth="2.4"><path d={`M${x-12} ${y-4}h22l-5-5M${x+12} ${y+4}h-22l5 5`}/></g>;
}

export function SheetArtPolished({phase,lang="vi"}:ArtProps) {
  const l=copy[lang], t=phase/(2*Math.PI);
  const reset=1-ease(t,.93,1);
  const reconcile=ease(t,.14,.28)*reset;
  const report=ease(t,.48,.67)*reset;
  // Final pose (frame 207) displays matched fields and aggregate proportions.
  const cursorX=332+(236-332)*ease(t,.22,.38)+(357-236)*ease(t,.38,.51);
  const cursorY=100+(245-100)*ease(t,.22,.38)+(306-245)*ease(t,.38,.51);
  const cursorOpacity=ease(t,.02,.08)*(1-ease(t,.54,.61));
  return <>
    <g fill={paper} stroke={line} strokeWidth="1.6"><rect x="22" y="30" width="423" height="367" rx="11"/><rect x="462" y="54" width="276" height="343" rx="11"/></g>
    <g fill={text} stroke="none" fontFamily="inherit" fontSize="25" fontWeight="600">
      <Table2 x={43} y={45} size={30} color={ink}/>
      <text x="85" y="70">{l.rows}</text>
      <g opacity=".66"><text x="43" y="101" fontSize="20">{l.sample}</text></g>
      <Filter x={281} y={55} size={20} color={ink}/>
      <text x="307" y="73" fontSize="20" fill={ink}>{l.filter}</text>
      <rect x="43" y="123" width="381" height="44" rx="3" fill={tint}/>
      <g fontSize="23" textAnchor="middle">
        {[l.group,l.expected,l.actual,l.diff].map((v,i)=><text key={i} x={91+i*95} y="152" fill={ink}>{v}</text>)}
      </g>
      {records.map(([group,expected,actual],i)=>{
        const y=167+i*49, match=expected.every((v,j)=>v===actual[j]);
        return <g key={i}>
          {!match&&<rect x="329" y={y+3} width="92" height="43" rx="3" fill={tint} opacity={reconcile}/>}
          <text x="91" y={y+33} textAnchor="middle" fontSize="27">{group}</text>
          <CellMarks x={186} y={y+25} marks={expected}/>
          <CellMarks x={281} y={y+25} marks={actual}/>
          <g opacity={reconcile}><MatchMark x={376} y={y+25} match={match}/></g>
          <path d={`M43 ${y+49}H424`} stroke={line} strokeWidth="1.4"/>
        </g>;
      })}
      <g opacity={report}>
        <text x="485" y="92" fontSize="26">{l.pivot}</text>
        {["A","B",l.total].map((label,i)=><g key={label}>
          {i===2&&<rect x="484" y={111+i*39} width="232" height="36" fill={tint}/>}
          <path d={`M484 ${147+i*39}H716`} stroke={line} strokeWidth="1.4"/>
          <text x="498" y={137+i*39} fontSize="23">{label}</text>
          <CellMarks x={675} y={129+i*39} marks={i===1?[1,1,0]:[1,1,1]}/>
        </g>)}
        {["A","B"].map((label,i)=><g key={label}>
          <rect x="520" y={255+i*51} width="196" height="32" rx="3" fill={tint}/>
          <rect x="520" y={255+i*51} width={(i?125:166)*report} height="32" rx="3" fill={i===0?ink:green} opacity={i===0?.78:.9}/>
          <text x="502" y={279+i*51} fontSize="23" textAnchor="middle">{label}</text>
        </g>)}
      </g>
      <g opacity={1-report} fill={ink}><Table2 x={558} y={172} size={80}/></g>
      <g opacity={report}><Checked x={65} y={378}/><text x="88" y="386" fontSize="23">{l.check}</text></g>
    </g>
    <Cursor x={cursorX} y={cursorY} opacity={cursorOpacity}/>
  </>;
}

