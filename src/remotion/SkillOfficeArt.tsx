import {FileText, Mail, Filter, Check, MousePointer2, Table2, ClipboardCheck} from "lucide-react";
import type {Lang} from "../data/portfolioData";

type ArtProps = {phase:number;lang?:Lang};
const ink="var(--accent-signal)", paper="var(--bg-surface)", line="var(--art-line)", tint="var(--tint)", text="var(--text-primary)";
const green="#128568";
const copy={
  vi:{sample:"Dữ liệu mẫu",rows:"Số liệu",group:"Nhóm",expected:"Sổ",actual:"Thực",diff:"Lệch",pivot:"Tổng hợp",filter:"Đối soát",total:"Tổng",check:"Kiểm tra",doc:"Hồ sơ / Email",extract:"Trích dữ liệu",review:"Người duyệt",update:"Cập nhật bảng",code:"Mã",amount:"SL",approved:"Đã duyệt",saved:"Đã cập nhật"},
  en:{sample:"Sample data",rows:"Records",group:"Group",expected:"Book",actual:"Count",diff:"Diff",pivot:"Summary",filter:"Reconcile",total:"Total",check:"Checked",doc:"Docs / Email",extract:"Extract fields",review:"Human review",update:"Update table",code:"ID",amount:"Qty",approved:"Approved",saved:"Updated"},
  ko:{sample:"예시 데이터",rows:"기록",group:"그룹",expected:"장부",actual:"실사",diff:"차이",pivot:"집계",filter:"대조",total:"합계",check:"확인",doc:"문서 / 메일",extract:"정보 추출",review:"담당자 검토",update:"표 업데이트",code:"번호",amount:"수량",approved:"승인 완료",saved:"반영 완료"}
} as const;
function ease(t:number,a:number,b:number) {
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return x*x*(3-2*x);
}
function Cursor({x,y,opacity=1}:{x:number;y:number;opacity?:number}) {
  return <g opacity={opacity}><MousePointer2 x={x} y={y} size={30} fill={ink} color={paper} strokeWidth={1.5}/></g>;
}
function Checked({x,y,opacity=1}:{x:number;y:number;opacity?:number}) {
  return <g opacity={opacity}><circle cx={x} cy={y} r="16" fill={green}/><Check x={x-11} y={y-11} color="white" size={22} strokeWidth={3}/></g>;
}
function Flow({d,p}:{d:string;p:number}) {
  return <g fill="none" strokeWidth="4"><path d={d} stroke={line}/><path d={d} pathLength="1" stroke={ink} strokeDasharray="1" strokeDashoffset={1-p}/></g>;
}

const records=[["A",24,24],["B",18,17],["A",12,12],["B",8,9]] as const;
const totals=["A","B"].map(g=>[g, records.filter(r=>r[0]===g).reduce((s,r)=>s+r[2],0)] as const);
const count=records.reduce((s,r)=>s+r[2],0);

export function SheetArt({phase,lang="vi"}:ArtProps) {
  const l=copy[lang], t=phase/(2*Math.PI);
  const reset=1-ease(t,.93,1);
  const reconcile=ease(t,.14,.28)*reset;
  const report=ease(t,.48,.67)*reset;
  // Final pose (frame 207) includes the checked values and the actual group totals.
  const cursorX=332+(236-332)*ease(t,.22,.38)+(357-236)*ease(t,.38,.51);
  const cursorY=100+(245-100)*ease(t,.22,.38)+(306-245)*ease(t,.38,.51);
  const cursorOpacity=ease(t,.02,.08)*(1-ease(t,.54,.61));
  return <>
    <g className="art-paper"><rect x="22" y="30" width="423" height="367" rx="22"/><rect x="462" y="54" width="276" height="343" rx="22"/></g>
    <g fill={text} stroke="none" fontFamily="inherit" fontSize="25" fontWeight="600">
      <Table2 x={43} y={45} size={30} color={ink}/>
      <text x="85" y="70">{l.rows}</text>
      <g opacity=".66"><text x="43" y="101" fontSize="20">{l.sample}</text></g>
      <rect x="271" y="47" width="154" height="39" rx="10" fill={tint}/>
      <Filter x={281} y={56} size={20} color={ink}/>
      <text x="307" y="74" fontSize="20" fill={ink}>{l.filter}</text>
      <rect x="43" y="123" width="381" height="44" rx="7" fill={tint}/>
      <g fontSize="23" textAnchor="middle">
        {[l.group,l.expected,l.actual,l.diff].map((v,i)=><text key={i} x={91+i*95} y="152" fill={ink}>{v}</text>)}
      </g>
      {records.map(([group,expected,actual],i)=>{
        const y=167+i*49, difference=actual-expected;
        return <g key={i}>
          <rect x="43" y={y} width="381" height="49" fill={i%2===1?tint:paper} opacity=".44"/>
          {difference!==0&&<rect x="329" y={y+3} width="92" height="43" rx="5" fill={tint} opacity={reconcile}/>}
          <g textAnchor="middle" fontSize="27">
            <text x="91" y={y+33}>{group}</text>
            <text x="186" y={y+33}>{expected}</text>
            <text x="281" y={y+33}>{actual}</text>
            <text x="376" y={y+33} fill={difference!==0?"var(--accent-signal)":text} opacity={reconcile}>{difference>0?"+":""}{difference}</text>
          </g>
          <path d={`M43 ${y+49}H424`} stroke={line} strokeWidth="1.4"/>
        </g>;
      })}
      <g opacity={report}>
        <text x="485" y="92" fontSize="26">{l.pivot}</text>
        {[...totals,[l.total,count] as const].map(([label,value],i)=><g key={label}>
          <rect x="484" y={111+i*39} width="232" height="36" rx="5" fill={i===2?tint:paper} stroke={line}/>
          <text x="498" y={137+i*39} fontSize="23">{label}</text><text x="701" y={137+i*39} fontSize="24" textAnchor="end">{value}</text>
        </g>)}
        {totals.map(([label,value],i)=><g key={label}>
          <rect x="520" y={255+i*51} width={185*value/40*report} height="32" rx="5" fill={i===0?ink:"var(--art-highlight)"} opacity={i===0?.88:.9}/>
          <text x="502" y={279+i*51} fontSize="23" textAnchor="middle">{label}</text>
          <text x="716" y={279+i*51} fontSize="22" textAnchor="end">{value}</text>
        </g>)}
      </g>
      <g opacity={1-report} fill={ink}><Table2 x={558} y={172} size={80}/></g>
      <g opacity={report}><Checked x={65} y={378}/><text x="88" y="386" fontSize="23">{l.check}</text></g>
    </g>
    <Cursor x={cursorX} y={cursorY} opacity={cursorOpacity}/>
  </>;
}

export function AutomationArt({phase,lang="vi"}:ArtProps) {
  const l=copy[lang],t=phase/(2*Math.PI),reset=1-ease(t,.94,1);
  const a=ease(t,.09,.23)*reset,b=ease(t,.30,.48)*reset,c=ease(t,.55,.75)*reset;
  const cursorOpacity=ease(t,.35,.40)*(1-ease(t,.54,.61));
  const cursorY=286+32*ease(t,.40,.48);
  return <>
    <Flow d="M340 120H420" p={a}/>
    <Flow d="M584 193V221H176V249" p={b}/>
    <Flow d="M340 321H420" p={c}/>
    <g className="art-paper">
      <rect x="22" y="25" width="318" height="168" rx="20"/>
      <rect x="420" y="25" width="318" height="168" rx="20"/>
      <rect x="22" y="249" width="318" height="159" rx="20"/>
      <rect x="420" y="249" width="318" height="159" rx="20"/>
    </g>
    <g fill={text} stroke="none" fontFamily="inherit" fontSize="26" fontWeight="600">
      {[ [l.doc,42,58], [l.extract,440,58], [l.review,42,282], [l.update,440,282] ].map(([v,x,y],i)=><text key={i} x={x} y={y}>{v}</text>)}
      <FileText x={44} y={84} size={72} color={ink} strokeWidth={1.7}/>
      <Mail x={106} y={110} size={55} color={ink} strokeWidth={1.7}/>
      <text x="181" y="113" fontSize="22" opacity=".68">{l.code}</text><text x="181" y="143" fontSize="29">A-04</text>
      <text x="285" y="113" fontSize="22" opacity=".68">{l.amount}</text><text x="285" y="143" fontSize="29">12</text>
      <g opacity={a}>
        <rect x="441" y="79" width="276" height="44" rx="7" fill={tint}/>
        <text x="455" y="108" fontSize="23">{l.code}</text><text x="701" y="109" fontSize="27" textAnchor="end">A-04</text>
        <rect x="441" y="132" width="276" height="44" rx="7" fill={tint}/>
        <text x="455" y="161" fontSize="23">{l.amount}</text><text x="701" y="162" fontSize="27" textAnchor="end">12</text>
      </g>
      <g opacity={1-a} color={ink}><ClipboardCheck x={549} y={85} size={64} strokeWidth={1.5}/></g>
      <rect x="43" y="301" width="276" height="51" rx="9" fill={tint} stroke={line}/>
      <text x="60" y="335" fontSize="25">A-04</text><text x="301" y="335" fontSize="26" textAnchor="end">12</text>
      <g opacity={b}><Checked x={58} y={384}/><text x="85" y="392" fontSize="23">{l.approved}</text></g>
      <g stroke={line} strokeWidth="1.5">
        <rect x="440" y="298" width="277" height="83" rx="6" fill={paper}/>
        <rect x="440" y="298" width="277" height="38" rx="6" fill={tint}/>
        <path d="M575 298V381M440 336H717"/>
      </g>
      <g fontSize="22" fill={ink}><text x="457" y="324">{l.code}</text><text x="592" y="324">{l.amount}</text></g>
      <g opacity={c}><text x="457" y="364" fontSize="25">A-04</text><text x="592" y="364" fontSize="25">12</text><Checked x={456} y={393}/><text x="482" y="401" fontSize="22">{l.saved}</text></g>
      <rect x="296" y="207" width="168" height="28" rx="8" fill={paper}/><text x="380" y="229" fontSize="21" textAnchor="middle" fill={ink}>{l.sample}</text>
    </g>
    <Cursor x={274} y={cursorY} opacity={cursorOpacity}/>
  </>;
}
