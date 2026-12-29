import type {Lang} from "../data/portfolioData";

type Props={phase:number;lang?:Lang};
const rows=[["A",24,24],["B",18,17],["A",12,12],["B",8,9]] as const;
const labels={
 vi:{sample:"Dữ liệu mẫu",main:"Đối soát",book:"Sổ",actual:"Thực",diff:"Lệch",summary:"Tổng hợp",total:"Tổng"},
 en:{sample:"Sample data",main:"Reconcile",book:"Book",actual:"Count",diff:"Diff",summary:"Summary",total:"Total"},
 ko:{sample:"예시 데이터",main:"대조",book:"장부",actual:"실사",diff:"차이",summary:"집계",total:"합계"}
} as const;
const surface="var(--bg-surface)",ink="var(--text-primary)",muted="var(--text-secondary)",accent="var(--accent-signal)";
const edge="color-mix(in srgb,var(--accent-signal) 21%,var(--bg-surface))";
const frameFill="color-mix(in srgb,var(--accent-signal) 20%,var(--bg-surface))";
const pale="color-mix(in srgb,var(--accent-signal) 9%,var(--bg-surface))";
const mint="#6f9990";
function ease(t:number,a:number,b:number){const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}

/** Traditional-web editorial variant: subtle paper-layer depth, no bulky 3D slab. */
export function ExcelIsometricRefined({phase,lang="vi"}:Props){
 const c=labels[lang],t=phase/(2*Math.PI),ret=1-ease(t,.94,1);
 const selected=ease(t,.10,.30)*ret, report=ease(t,.46,.68)*ret;
 const cursor=ease(t,.04,.10)*(1-ease(t,.34,.43));
 const cx=311+61*selected,cy=132+100*selected;
 return <g stroke="none">
  <rect width="760" height="448" fill="color-mix(in srgb,var(--accent-signal) 3%,var(--bg-surface))"/>
  {/* A modest matte desktop edge anchors the objects. */}
  <path d="M26 343L658 330L735 367L104 380Z" fill={pale}/>
  <path d="M26 343L104 380L735 367" fill="none" stroke={edge} strokeWidth="2"/>
  <path d="M26 343L104 380V395L26 358Z" fill="color-mix(in srgb,var(--text-secondary) 15%,var(--bg-surface))" stroke={edge} strokeWidth="1.5"/>
  <path d="M104 380V395L735 382V367Z" fill="color-mix(in srgb,var(--accent-signal) 16%,var(--bg-surface))" stroke={edge} strokeWidth="1.5"/>
  <ellipse cx="280" cy="347" rx="124" ry="9" fill={accent} opacity=".055"/>
  <path d="M252 303H282V343H252Z" fill={frameFill} stroke={edge} strokeWidth="1.5"/>
  <rect x="211" y="341" width="113" height="10" rx="5" fill={frameFill} stroke={edge} strokeWidth="1.5"/>
  <g transform="translate(49 43) skewY(-1.1)">
   <rect x="6" y="7" width="430" height="268" rx="14" fill={accent} opacity=".065"/>
   <rect width="430" height="268" rx="14" fill={frameFill} stroke={edge} strokeWidth="2"/>
   <rect x="9" y="9" width="412" height="245" rx="7" fill={surface}/>
   <path d="M9 16Q9 9 16 9H414Q421 9 421 16V48H9Z" fill={pale}/>
   <text x="26" y="36" fontSize="25" fontWeight="750" fill={ink}>{c.main}</text>
   <path d="M365 25H382M379 25L373 33 369 33 369 38" stroke={accent} strokeWidth="2.3" fill="none"/>
   <rect x="20" y="62" width="390" height="34" rx="5" fill={pale}/>
   <g fill={muted} fontSize="22" fontWeight="700" textAnchor="middle">
    {["",c.book,c.actual,c.diff].map((v,i)=><text key={i} x={69+97*i} y="85">{v}</text>)}
   </g>
   {rows.map(([g,b,a],i)=><g key={i}>
    <path d={`M20 ${136+i*38}H410`} stroke={edge} strokeWidth="1.4"/>
    {a!==b&&<rect x="313" y={99+i*38} width="96" height="34" rx="5" fill={pale} stroke={edge} opacity={selected}/>}
    <g fill={ink} fontWeight="650" fontSize="25" textAnchor="middle">
     <text x="69" y={124+i*38}>{g}</text><text x="166" y={124+i*38}>{b}</text><text x="263" y={124+i*38}>{a}</text><text x="360" y={124+i*38} fill={a!==b?accent:ink} opacity={selected}>{a-b>0?"+":""}{a-b}</text>
    </g>
   </g>)}
   <rect x="196" y="260" width="36" height="3" rx="1.5" fill={edge}/>
   <g opacity={cursor} transform={`translate(${cx} ${cy})`}><path d="M0 0V25L8 17 14 29 19 26 13 15H23Z" fill={accent} stroke={surface} strokeWidth="2"/></g>
  </g>
  {/* The report reads as a real sheet, with just a few pixels of paper offset. */}
  <g transform={`translate(${471+7*(1-report)} 96) rotate(1.5 118 118)`}>
   <rect x="5" y="6" width="234" height="242" rx="9" fill={accent} opacity=".065"/>
   <rect width="234" height="242" rx="9" fill={surface} stroke={edge} strokeWidth="2"/>
   <rect x="17" y="19" width="8" height="24" rx="3" fill={accent}/>
   <text x="34" y="40" fill={ink} fontSize="27" fontWeight="750">{c.summary}</text>
   <path d="M17 58H217" stroke={edge} strokeWidth="1.5"/>
   <g opacity={report} fill={ink} fontSize="24" fontWeight="650">
    {[["A",36],["B",26]].map(([v,n],i)=><g key={i}>
      <text x="18" y={92+i*49}>{v}</text>
      <rect x="48" y={72+i*49} width="125" height="24" rx="5" fill={pale}/>
      <rect x="48" y={72+i*49} width={125*Number(n)/36*report} height="24" rx="5" fill={i?mint:accent} opacity={i?.86:.75}/>
      <text x="216" y={92+i*49} textAnchor="end">{n}</text>
    </g>)}
    <path d="M17 165H217" stroke={edge} strokeWidth="1.5"/>
    <text x="18" y="210" fontSize="25">{c.total}</text>
    <text x="215" y="214" fontSize="39" textAnchor="end" fill={accent} fontWeight="800">62</text>
   </g>
   <g opacity={1-report} fill={pale}><rect x="17" y="76" width="200" height="24" rx="5"/><rect x="17" y="125" width="161" height="24" rx="5"/></g>
  </g>
  {/* Keyboard is a quiet prop, no extra panel or decorative UI. */}
  <g transform="translate(113 350) skewX(24) rotate(-1)">
   <rect width="130" height="26" rx="4" fill={surface} stroke={edge} strokeWidth="1.5"/>
   {Array.from({length:16},(_,i)=><rect key={i} x={6+(i%8)*15} y={5+Math.floor(i/8)*10} width="12" height="7" rx="1.5" fill={edge}/>)}
  </g>
  <text x="380" y="420" textAnchor="middle" fontSize="22" fill={muted} fontWeight="500">{c.sample}</text>
 </g>;
}
