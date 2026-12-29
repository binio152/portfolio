import type {Lang} from "../data/portfolioData";

type Props={phase:number;lang?:Lang};
const surface="var(--bg-surface)",ink="var(--text-primary)",muted="var(--text-secondary)",accent="var(--accent-signal)";
const edge="color-mix(in srgb,var(--accent-signal) 21%,var(--bg-surface))";
const frameFill="color-mix(in srgb,var(--accent-signal) 20%,var(--bg-surface))";
const pale="color-mix(in srgb,var(--accent-signal) 9%,var(--bg-surface))";
const mint="#6f9990";
const labels={
 vi:{sample:"Minh họa mẫu",editor:"Biên tập",slide:"Báo cáo",output:"Bản xuất",done:"Hoàn tất"},
 en:{sample:"Sample illustration",editor:"Editor",slide:"Report",output:"Export",done:"Complete"},
 ko:{sample:"작업 예시",editor:"편집",slide:"보고서",output:"내보내기",done:"완료"}
} as const;
function ease(t:number,a:number,b:number){const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
function mix(a:number,b:number,t:number){return a+(b-a)*t}

/** A real, modest office-media task: align one report slide, then produce
 * its finished layout. All illustration geometry is deterministic, silent,
 * and driven only by the existing Player's 240-frame phase. */
export function MediaIsometricArt({phase,lang="vi"}:Props){
 const c=labels[lang],t=phase/(2*Math.PI),ret=1-ease(t,.94,239/240);
 const aligned=ease(t,.10,.30)*ret,exported=ease(t,.46,.68)*ret;
 const cursor=ease(t,.04,.10)*(1-ease(t,.34,.43));
 const titleX=mix(59,35,aligned),titleY=mix(102,91,aligned);
 const metricX=mix(61,35,aligned),metricY=mix(121,113,aligned);
 const chartX=mix(251,246,aligned),chartY=mix(190,179,aligned);
 const play=57+315*exported;
 return <g stroke="none">
  <rect width="760" height="448" fill="color-mix(in srgb,var(--accent-signal) 3%,var(--bg-surface))"/>
  {/* Same grounded, slightly thicker matte desk as the refined Excel art. */}
  <path d="M26 343L658 330L735 367L104 380Z" fill={pale}/>
  <path d="M26 343L104 380L735 367" fill="none" stroke={edge} strokeWidth="2"/>
  <path d="M26 343L104 380V395L26 358Z" fill="color-mix(in srgb,var(--text-secondary) 15%,var(--bg-surface))" stroke={edge} strokeWidth="1.5"/>
  <path d="M104 380V395L735 382V367Z" fill="color-mix(in srgb,var(--accent-signal) 16%,var(--bg-surface))" stroke={edge} strokeWidth="1.5"/>
  <ellipse cx="280" cy="347" rx="124" ry="9" fill={accent} opacity=".055"/>
  <path d="M252 303H282V343H252Z" fill={frameFill} stroke={edge} strokeWidth="1.5"/>
  <rect x="211" y="341" width="113" height="10" rx="5" fill={frameFill} stroke={edge} strokeWidth="1.5"/>
  {/* Monitor, no floating palettes or redundant software chrome. */}
  <g transform="translate(49 43) skewY(-1.1)">
   <rect x="6" y="7" width="430" height="268" rx="14" fill={accent} opacity=".065"/>
   <rect width="430" height="268" rx="14" fill={frameFill} stroke={edge} strokeWidth="2"/>
   <rect x="9" y="9" width="412" height="245" rx="7" fill={surface}/>
   <path d="M9 16Q9 9 16 9H414Q421 9 421 16V48H9Z" fill={pale}/>
   <text x="26" y="36" fontSize="25" fontWeight="750" fill={ink}>{c.editor}</text>
   <g transform="translate(368 20)" stroke={accent} strokeWidth="2.4" fill="none"><path d="M0 0v16M7 2h22M7 8h13M7 14h17"/></g>
   <rect x="20" y="59" width="390" height="146" rx="5" fill={pale} stroke={edge} strokeWidth="1.4"/>
   <g opacity={Math.sin(Math.PI*aligned)*.8} stroke={accent} strokeWidth="1.6" strokeDasharray="5 5">
    <path d="M35 65V198 M242 65V198 M27 107H403 M27 183H403"/>
   </g>
   <text x={titleX} y={titleY} fill={ink} fontSize="27" fontWeight="750" transform={`rotate(${-2*(1-aligned)} ${titleX} ${titleY})`}>{c.slide}</text>
   <g transform={`translate(${metricX} ${metricY}) rotate(${2*(1-aligned)})`}>
    <rect width="188" height="68" rx="6" fill={surface} stroke={edge} strokeWidth="1.4"/>
    <text x="12" y="24" fill={muted} fontSize="22" fontWeight="600">{c.done}</text>
    <text x="12" y="53" fill={ink} fontSize="31" fontWeight="780">12 <tspan fontSize="23" fontWeight="500">/ 16</tspan></text>
    <circle cx="159" cy="43" r="14" fill="none" stroke={edge} strokeWidth="4"/>
    <circle cx="159" cy="43" r="14" fill="none" stroke={mint} strokeWidth="4" pathLength="100" strokeDasharray="75 100" transform="rotate(-90 159 43)"/>
   </g>
   <g transform={`translate(${chartX} ${chartY}) rotate(${-2*(1-aligned)})`}>
    <path d="M-3 5H145" stroke={edge} strokeWidth="1.5"/>
    {[39,63,49].map((h,i)=><rect key={i} x={i*49} y={-h} width="35" height={h} rx="4" fill={i===2?mint:accent} opacity={.60+.22*aligned}/>)}
   </g>
   {/* A single genuine editing track, playhead follows the final result. */}
   <rect x="20" y="215" width="390" height="30" rx="5" fill={pale}/>
   <text x="29" y="237" fill={muted} fontSize="22" fontWeight="700">V1</text>
   {[0,1,2].map(i=><g key={i}><rect x={65+i*110} y="220" width="106" height="20" rx="3" fill={i===2?mint:frameFill} opacity={i===2?.25+.75*exported:.8}/><path d={`M${77+i*110} 227h62m-62 6h43`} stroke={surface} strokeWidth="2" opacity=".75"/></g>)}
   <path d={`M${play} 214V248`} stroke={accent} strokeWidth="2.7"/>
   <path d={`M${play-6} 211h12v6l-6 5-6-5Z`} fill={accent}/>
   <g opacity={cursor} transform={`translate(${mix(104,48,aligned)} ${mix(105,94,aligned)})`}><path d="M0 0V25L8 17 14 29 19 26 13 15H23Z" fill={accent} stroke={surface} strokeWidth="2"/></g>
   <rect x="196" y="260" width="36" height="3" rx="1.5" fill={edge}/>
  </g>
  {/* Tangible exported slide on a sheet; appearance matches monitor. */}
  <g transform={`translate(${471+7*(1-exported)} 96) rotate(1.5 118 118)`}>
   <rect x="5" y="6" width="234" height="242" rx="9" fill={accent} opacity=".065"/>
   <rect width="234" height="242" rx="9" fill={surface} stroke={edge} strokeWidth="2"/>
   <rect x="17" y="19" width="8" height="24" rx="3" fill={accent}/>
   <text x="34" y="40" fill={ink} fontSize="26" fontWeight="750">{c.output}</text>
   <path d="M17 58H217" stroke={edge} strokeWidth="1.5"/>
   <g opacity={1-exported} fill={pale}><rect x="17" y="76" width="200" height="24" rx="5"/><rect x="17" y="114" width="161" height="24" rx="5"/><rect x="17" y="152" width="128" height="24" rx="5"/></g>
   <g opacity={exported}>
    <text x="17" y="91" fill={ink} fontSize="25" fontWeight="750">{c.slide}</text>
    <rect x="17" y="105" width="200" height="61" rx="6" fill={pale}/>
    <text x="30" y="129" fill={muted} fontSize="22" fontWeight="650">{c.done}</text>
    <text x="30" y="154" fill={ink} fontSize="29" fontWeight="780">12 <tspan fontSize="21" fontWeight="500">/ 16</tspan></text>
    <circle cx="189" cy="139" r="14" fill="none" stroke={edge} strokeWidth="4"/>
    <circle cx="189" cy="139" r="14" fill="none" stroke={mint} strokeWidth="4" pathLength="100" strokeDasharray="75 100" transform="rotate(-90 189 139)"/>
    <path d="M21 220H213" stroke={edge} strokeWidth="1.5"/>
    {[24,40,31].map((h,i)=><rect key={i} x={33+i*60} y={215-h} width="43" height={h} rx="4" fill={i===2?mint:accent} opacity=".8"/>)}
   </g>
  </g>
  {/* Same single keyboard prop as the other office scenes. */}
  <g transform="translate(113 350) skewX(24) rotate(-1)">
   <rect width="130" height="26" rx="4" fill={surface} stroke={edge} strokeWidth="1.5"/>
   {Array.from({length:16},(_,i)=><rect key={i} x={6+(i%8)*15} y={5+Math.floor(i/8)*10} width="12" height="7" rx="1.5" fill={edge}/>)}
  </g>
  <text x="380" y="420" textAnchor="middle" fontSize="22" fill={muted} fontWeight="500">{c.sample}</text>
 </g>;
}
