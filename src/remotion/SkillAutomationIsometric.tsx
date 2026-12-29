import type { Lang } from "../data/portfolioData";

type Props={phase:number;lang?:Lang};
const labels={
 vi:{sample:"Dữ liệu mẫu",main:"Quy trình AI",document:"Hồ sơ",extract:"Trích xuất",review:"Duyệt",code:"Mã",qty:"SL",result:"Cập nhật bảng",saved:"Đã cập nhật"},
 en:{sample:"Sample data",main:"AI workflow",document:"Document",extract:"Extract",review:"Review",code:"ID",qty:"Qty",result:"Update table",saved:"Updated"},
 ko:{sample:"예시 데이터",main:"AI 워크플로",document:"문서",extract:"추출",review:"검토",code:"번호",qty:"수량",result:"표 업데이트",saved:"반영 완료"}
} as const;
const surface="var(--bg-surface)",ink="var(--text-primary)",muted="var(--text-secondary)",accent="var(--accent-signal)";
const edge="color-mix(in srgb,var(--accent-signal) 21%,var(--bg-surface))";
const frameFill="color-mix(in srgb,var(--accent-signal) 20%,var(--bg-surface))";
const pale="color-mix(in srgb,var(--accent-signal) 9%,var(--bg-surface))";
const mint="#6f9990";
function ease(t:number,a:number,b:number){const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}

/** Illustrative, synthetic document workflow; no real AI service is invoked.
 *  The graphic shares the exact perspective, palette and desk geometry of Excel. */
export function AutomationIsometric({phase,lang="vi"}:Props){
 const c=labels[lang], t=phase/(2*Math.PI),ret=1-ease(t,.94,1);
 const intake=ease(t,.10,.25)*ret,extract=ease(t,.22,.37)*ret,review=ease(t,.37,.46)*ret;
 const report=ease(t,.46,.68)*ret;
 const cursor=ease(t,.04,.10)*(1-ease(t,.46,.54));
 const cursorX=73+254*ease(t,.10,.39),cursorY=163-14*ease(t,.27,.39);
 return <g data-automation-isometric stroke="none">
  <rect width="760" height="448" fill="color-mix(in srgb,var(--accent-signal) 3%,var(--bg-surface))"/>
  {/* The same 15px physical desk extrusion as the selected company-wide style. */}
  <path d="M26 343L658 330L735 367L104 380Z" fill={pale}/>
  <path d="M26 343L104 380V395L26 358Z" fill="color-mix(in srgb,var(--text-secondary) 15%,var(--bg-surface))" stroke={edge} strokeWidth="1.5"/>
  <path d="M104 380V395L735 382V367Z" fill="color-mix(in srgb,var(--accent-signal) 16%,var(--bg-surface))" stroke={edge} strokeWidth="1.5"/>
  <path d="M26 343L104 380L735 367" fill="none" stroke={edge} strokeWidth="2"/>
  <ellipse cx="280" cy="347" rx="124" ry="9" fill={accent} opacity=".055"/>
  <path d="M252 303H282V343H252Z" fill={frameFill} stroke={edge} strokeWidth="1.5"/>
  <rect x="211" y="341" width="113" height="10" rx="5" fill={frameFill} stroke={edge} strokeWidth="1.5"/>
  <g transform="translate(49 43) skewY(-1.1)">
   <rect x="6" y="7" width="430" height="268" rx="14" fill={accent} opacity=".065"/>
   <rect width="430" height="268" rx="14" fill={frameFill} stroke={edge} strokeWidth="2"/>
   <rect x="9" y="9" width="412" height="245" rx="7" fill={surface}/>
   <path d="M9 16Q9 9 16 9H414Q421 9 421 16V48H9Z" fill={pale}/>
   <text x="26" y="36" fontSize="25" fontWeight="750" fill={ink}>{c.main}</text>
   <rect x="372" y="20" width="30" height="17" rx="8.5" fill={surface} stroke={edge}/>
   <circle cx={382+11*intake} cy="28.5" r="5.5" fill={accent} opacity={.7+.25*intake}/>
   {/* Realistic workflow laid out inside the single monitor, not extra floating cards. */}
   <g fill="none" strokeWidth="2.1">
    <path d="M117 108H165M258 108H306" stroke={edge}/>
    <path d="M117 108H165" pathLength="1" stroke={accent} strokeDasharray="1" strokeDashoffset={1-intake}/>
    <path d="M258 108H306" pathLength="1" stroke={accent} strokeDasharray="1" strokeDashoffset={1-review}/>
    <path d="M159 102l6 6-6 6M300 102l6 6-6 6" stroke={edge}/>
   </g>
   <g transform="translate(23 62)">
    <rect width="94" height="92" rx="9" fill={pale} stroke={edge} strokeWidth="1.5"/>
    <path d="M28 15h30l12 12v46H28Z" fill={surface} stroke={accent} strokeWidth="2.1"/>
    <path d="M58 15v12h12M36 40h25M36 48h25M36 56h16" stroke={accent} fill="none" strokeWidth="2"/>
    <path d="M36 68h22" opacity={intake} stroke={mint} strokeWidth="2.5"/>
    <text x="47" y="120" textAnchor="middle" fontSize="22" fontWeight="650" fill={ink}>{c.document}</text>
   </g>
   <g transform="translate(165 62)">
    <rect width="93" height="92" rx="9" fill={pale} stroke={edge} strokeWidth="1.5"/>
    {/* Extraction is a document-to-fields gesture, not a magic icon. */}
    <path d="M16 26h15v39H16M77 26H62v39h15" stroke={accent} strokeWidth="2.2" fill="none"/>
    <rect x="35" y="32" width="26" height="10" rx="2" fill={edge}/>
    <rect x="35" y="49" width="26" height="10" rx="2" fill={edge}/>
    <rect x="35" y="32" width={26*extract} height="10" rx="2" fill={accent} opacity=".7"/>
    <rect x="35" y="49" width={26*extract} height="10" rx="2" fill={mint} opacity=".9"/>
    <text x="46.5" y="120" textAnchor="middle" fontSize="22" fontWeight="650" fill={ink}>{c.extract}</text>
   </g>
   <g transform="translate(306 62)">
    <rect width="101" height="92" rx="9" fill={pale} stroke={edge} strokeWidth="1.5"/>
    <path d="M31 22H70V73H31Z" fill={surface} stroke={accent} strokeWidth="2"/>
    <rect x="40" y="16" width="21" height="12" rx="3" fill={surface} stroke={accent} strokeWidth="2"/>
    <path d="M40 41h21M40 51h20M40 61h13" stroke={edge} strokeWidth="2"/>
    <g opacity={review}>
     <circle cx="72" cy="67" r="13" fill={surface} stroke={mint} strokeWidth="2"/>
     <path d="M66 67l4 4 8-9" stroke={mint} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    </g>
    <text x="50.5" y="120" textAnchor="middle" fontSize="22" fontWeight="650" fill={ink}>{c.review}</text>
   </g>
   {/* Extracted data, visibly identical to the row written only after approval. */}
   <rect x="23" y="203" width="384" height="36" rx="5" fill={pale} stroke={edge}/>
   <g fill={muted} fontSize="22" fontWeight="650"><text x="38" y="229">{c.code}</text><text x="265" y="229">{c.qty}</text></g>
   <g fill={ink} fontSize="24" fontWeight="750" opacity={extract}><text x="85" y="229">A-024</text><text x="351" y="229" textAnchor="end">18</text></g>
   <g opacity={cursor} transform={`translate(${cursorX} ${cursorY})`}><path d="M0 0V25L8 17 14 29 19 26 13 15H23Z" fill={accent} stroke={surface} strokeWidth="2"/></g>
   <rect x="196" y="260" width="36" height="3" rx="1.5" fill={edge}/>
  </g>
  {/* The tangible output is a physical ledger sheet beside the monitor. */}
  <g transform={`translate(${471+7*(1-report)} 96) rotate(1.5 118 118)`}>
   <rect x="5" y="6" width="234" height="242" rx="9" fill={accent} opacity=".065"/>
   <rect width="234" height="242" rx="9" fill={surface} stroke={edge} strokeWidth="2"/>
   <rect x="17" y="19" width="8" height="24" rx="3" fill={accent}/>
   <text x="34" y="39" fill={ink} fontSize="25" fontWeight="750">{c.result}</text>
   <path d="M17 57H217" stroke={edge} strokeWidth="1.5"/>
   <rect x="17" y="68" width="200" height="36" rx="5" fill={pale}/>
   <g fill={muted} fontSize="22" fontWeight="700"><text x="27" y="94">{c.code}</text><text x="207" y="94" textAnchor="end">{c.qty}</text></g>
   <path d="M17 143H217M17 185H217" stroke={edge} strokeWidth="1.4"/>
   <g fill={ink} fontSize="24" fontWeight="650"><text x="27" y="132">A-023</text><text x="207" y="132" textAnchor="end">12</text></g>
   <rect x="17" y="145" width="200" height="37" rx="4" fill={pale} opacity={report}/>
   <g fill={ink} opacity={report} fontSize="25" fontWeight="750"><text x="27" y="172">A-024</text><text x="207" y="172" textAnchor="end">18</text></g>
   <g opacity={report} transform="translate(19 201)">
    <circle cx="10" cy="11" r="9" fill="none" stroke={mint} strokeWidth="2"/>
    <path d="M6 11l3 3 6-7" stroke={mint} strokeWidth="2" fill="none"/>
    <text x="28" y="19" fontSize="22" fontWeight="650" fill={muted}>{c.saved}</text>
   </g>
  </g>
  <g transform="translate(113 350) skewX(24) rotate(-1)">
   <rect width="130" height="26" rx="4" fill={surface} stroke={edge} strokeWidth="1.5"/>
   {Array.from({length:16},(_,i)=><rect key={i} x={6+(i%8)*15} y={5+Math.floor(i/8)*10} width="12" height="7" rx="1.5" fill={edge}/>)}
  </g>
  <text x="380" y="420" textAnchor="middle" fontSize="22" fill={muted} fontWeight="500">{c.sample}</text>
 </g>;
}
