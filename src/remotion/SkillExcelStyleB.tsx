import type {Lang} from "../data/portfolioData";
type ArtProps = {phase:number;lang?:Lang};
const rows=[["A",24,24],["B",18,17],["A",12,12],["B",8,9]] as const;
const copy={
 vi:{sample:"Dữ liệu mẫu",data:"Số liệu",book:"Sổ",actual:"Thực",diff:"Lệch",sum:"TỔNG HỢP",total:"Tổng",reconcile:"Đối soát",done:"KHỚP TỔNG"},
 en:{sample:"Sample data",data:"Records",book:"Book",actual:"Count",diff:"Diff",sum:"SUMMARY",total:"Total",reconcile:"Reconcile",done:"TOTAL MATCH"},
 ko:{sample:"예시 데이터",data:"기록",book:"장부",actual:"실사",diff:"차이",sum:"집계",total:"합계",reconcile:"대조",done:"합계 일치"}
} as const;
function ease(t:number,a:number,b:number){const p=Math.max(0,Math.min(1,(t-a)/(b-a)));return p*p*(3-2*p)}
function times(phase:number){
 const t=phase/(2*Math.PI), reset=1-ease(t,.94,1);
 return {t,select:ease(t,.10,.28)*reset,report:ease(t,.45,.68)*reset,reset};
}
const darkInk="#35444b",metal="#7b8584",cream="#fffaf0",teal="#4f817b",purple="#81739d";
function Check({x,y,stroke="#fff"}:{x:number;y:number;stroke?:string}){
 return <path d={`M${x-7} ${y}l5 5 10-12`} fill="none" stroke={stroke} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round"/>;
}

/** A miniature desk, viewed slightly from above. The sheet remains legible. */
export function ExcelIsometricArt({phase,lang="vi"}:ArtProps){
 const {t,select,report}=times(phase),c=copy[lang];
 const cursor=1-ease(t,.39,.48);
 return <g stroke="none">
  <rect width="760" height="448" fill="color-mix(in srgb,var(--bg-surface) 78%,#d4d0c5)"/>
  {/* Actual desk slab, base and monitor stand create layered depth. */}
  <path d="M22 349L532 312L738 366L227 419Z" fill="#111922" opacity=".18"/>
  <path d="M18 327L530 286L742 336L230 400Z" fill="#b4a695"/>
  <path d="M18 327L230 400V418L18 345Z" fill="#82786b"/>
  <path d="M230 400L742 336V354L230 418Z" fill="#9c8e7a"/>
  <path d="M238 331L347 317L399 333L291 350Z" fill="#596469"/>
  <path d="M238 331L291 350V358L238 339Z" fill="#35444b"/>
  <path d="M291 350L399 333V341L291 358Z" fill="#47575b"/>
  <path d="M286 286L324 282L324 331L286 336Z" fill={metal}/>
  <path d="M324 282L336 286V330L324 331Z" fill="#35444b"/>
  {/* Screen angle: tiny skew yields depth without shrinking text or data. */}
  <g transform="translate(48 30) skewY(-3)">
   <path d="M10 0H457L473 10V275L455 288H0V17Z" fill="#35444b"/>
   <rect width="457" height="275" rx="13" fill="#56646a" stroke="#35444b" strokeWidth="3"/>
   <rect x="12" y="12" width="433" height="245" rx="6" fill={cream}/>
   <path d="M12 17Q12 12 17 12H440Q445 12 445 17V48H12Z" fill={teal}/>
   <text x="27" y="38" fontSize="24" fontWeight="750" fill={cream}>{c.data}</text>
   <text x="425" y="38" textAnchor="end" fontSize="20" fontWeight="600" fill={cream}>{c.reconcile}</text>
   <rect x="24" y="60" width="408" height="34" fill="#e0e7de"/>
   <g fontSize="21" fontWeight="700" textAnchor="middle" fill={darkInk}>
    {["",c.book,c.actual,c.diff].map((s,i)=><text key={i} x={75+102*i} y="83">{s}</text>)}
   </g>
   {rows.map(([g,b,a],i)=><g key={i}>
    <rect x="24" y={94+i*39} width="408" height="39" fill={i%2?"#f1eee5":cream}/>
    <rect x="330" y={96+i*39} width="100" height="35" fill={i===1||i===3?"#e2d6ce":"#e0e7de"} opacity={select}/>
    <path d={`M24 ${133+i*39}H432`} stroke="#d4cec2"/>
    <g fontSize="24" fontWeight="650" textAnchor="middle" fill={darkInk}>
     <text x="75" y={121+i*39}>{g}</text><text x="177" y={121+i*39}>{b}</text><text x="279" y={121+i*39}>{a}</text><text x="381" y={121+i*39} opacity={select}>{a-b>0?"+":""}{a-b}</text>
    </g>
   </g>)}
   <g opacity={cursor*ease(t,.02,.07)} transform={`translate(${280+63*select} ${91+119*select})`}>
    <path d="M0 0L0 28L9 20L15 32L21 29L15 17L26 17Z" fill="#35444b" stroke={cream} strokeWidth="2"/>
   </g>
   <circle cx="228" cy="265" r="3" fill="#c2ded3"/>
  </g>
  {/* Single paper report lies on the right-hand desk, not a dashboard floating off screen. */}
  <g transform={`translate(${464+10*(1-report)} 94) rotate(4 125 114)`}>
   <rect x="8" y="10" width="249" height="251" rx="5" fill="#26343a" opacity=".19"/>
   <rect width="249" height="251" rx="5" fill="#ece6d9" stroke="#bfbaa9" strokeWidth="2"/>
   <rect x="5" y="5" width="239" height="241" rx="3" fill={cream}/>
   <path d="M18 50H231" stroke="#bfc4bd" strokeWidth="2"/>
   <text x="19" y="36" fill={darkInk} fontSize="25" fontWeight="800">{c.sum}</text>
   <g fill={darkInk} opacity={report} fontWeight="700" fontSize="24">
    {[["A",36],["B",26]].map(([g,v],i)=><g key={i}>
     <text x="18" y={91+i*48}>{g}</text>
     <rect x="44" y={65+i*48} width={145*Number(v)/36*report} height="30" rx="3" fill={i===0?teal:purple}/>
     <text x="230" y={91+i*48} textAnchor="end">{v}</text>
    </g>)}
    <path d="M18 165H231" stroke="#bfc4bd"/>
    <text x="19" y="205">{c.total}</text><text x="231" y="205" textAnchor="end" fontSize="37">62</text>
    <circle cx="30" cy="227" r="12" fill={teal}/><Check x={30} y={227}/>
    <text x="49" y="234" fontSize="17">{c.done}</text>
   </g>
   <path opacity={1-report} d="M19 93H229M19 137H229M19 181H229" stroke="#c3beb1" strokeWidth="2"/>
  </g>
  <g transform="translate(124 350) skewX(33) rotate(-4)">
   <rect width="180" height="38" rx="4" fill="#d4d5cb" stroke="#7b8584" strokeWidth="2"/>
   {Array.from({length:24},(_,i)=><rect key={i} x={7+(i%12)*14} y={6+Math.floor(i/12)*14} width="11" height="10" rx="1" fill="#7b8584"/>)}
  </g>
  <text x="378" y="437" fontSize="19" textAnchor="middle" fill="var(--text-primary)" fontWeight="500">{c.sample}</text>
 </g>;
}

/** Original retro pixel terminal. Crisp geometry, modern legible font, no licensed arcade art. */
export function ExcelPixelArt({phase,lang="vi"}:ArtProps){
 const {t,select,report}=times(phase),c=copy[lang];
 const panel="#26373c",pale="#e5ecd5",grid="#b9c4a8",lime="#78a682",orange="#d8935c";
 const cursorX=314+100*select,cursorY=143+120*select;
 return <g stroke="none">
  <rect width="760" height="448" fill="color-mix(in srgb,var(--bg-surface) 75%,#697b71)"/>
  <g shapeRendering="crispEdges">
   <path d="M43 47H56V34H704V47H717V397H704V410H56V397H43Z" fill="#182426" opacity=".26" transform="translate(10 11)"/>
   <path d="M43 47H56V34H704V47H717V397H704V410H56V397H43Z" fill="#647c74"/>
   <path d="M56 58H72V47H688V58H704V385H688V398H72V385H56Z" fill={panel}/>
   <rect x="72" y="66" width="616" height="296" fill={pale}/>
   <rect x="72" y="66" width="616" height="36" fill="#447360"/>
   <rect x="86" y="77" width="14" height="14" fill="#d9eec1"/>
   <text x="113" y="92" fill="#fff" fontSize="25" fontWeight="800">{c.data}</text>
   <text x="675" y="92" fill="#fff" fontSize="19" fontWeight="650" textAnchor="end">{c.sample}</text>
   <rect x="86" y="116" width="342" height="41" fill="#c6d5bb"/>
   <g fill={panel} fontSize="21" textAnchor="middle" fontWeight="800">
    {["",c.book,c.actual,c.diff].map((s,i)=><text key={i} x={128+85*i} y="143">{s}</text>)}
   </g>
   {rows.map(([g,b,a],i)=><g key={i}>
    <rect x="86" y={158+i*42} width="342" height="41" fill={i%2?"#dbe5cc":pale}/>
    <rect x="344" y={158+i*42} width="84" height="41" fill={i===1||i===3?"#e6c9a9":"#bed7b8"} opacity={select}/>
    <path d={`M86 ${199+i*42}H428`} stroke={grid} strokeWidth="2"/>
    <g textAnchor="middle" fontSize="25" fontWeight="750" fill={panel}>
     <text x="128" y={186+i*42}>{g}</text><text x="213" y={186+i*42}>{b}</text><text x="298" y={186+i*42}>{a}</text><text x="383" y={186+i*42} opacity={select}>{a-b>0?"+":""}{a-b}</text>
    </g>
   </g>)}
   <path d="M446 117V343" stroke={grid} strokeWidth="3"/>
   <text x="463" y="143" fontSize="23" fontWeight="800" fill={panel}>{c.sum}</text>
   <g fill={panel} opacity={report} fontWeight="800">
    {[["A",36],["B",26]].map(([g,v],i)=><g key={i}>
     <text x="463" y={183+i*56} fontSize="23">{g}</text>
     {Array.from({length:10},(_,j)=><rect key={j} x={490+j*15} y={161+i*56} width="12" height="25" fill={j<Math.round(Number(v)/36*10*report)?(i===0?"#447360":"#8374a3"):grid}/>)}
     <text x="674" y={183+i*56} fontSize="23" textAnchor="end">{v}</text>
    </g>)}
    <path d="M463 263H674" stroke={grid} strokeWidth="2"/>
    <text x="463" y="307" fontSize="23">{c.total}</text><text x="674" y="308" fontSize="42" textAnchor="end">62</text>
   </g>
   <g opacity={select} stroke="#447360" strokeWidth="3" fill="none"><rect x="342" y="157" width="86" height="169"/></g>
   <g opacity={ease(t,.04,.10)*(1-ease(t,.42,.5))} transform={`translate(${cursorX} ${cursorY})`}>
    <path d="M0 0H5V5H10V10H15V15H20V20H10V30H5V25H0Z" fill={panel} stroke={pale} strokeWidth="2"/>
   </g>
   {/* Restrained old-device indicator row: no flashy reward animations. */}
   <rect x="83" y="373" width="14" height="14" fill={lime}/>
   <rect x="105" y="373" width="14" height="14" fill={report>.9?lime:orange}/>
   <text x="133" y="387" fontSize="20" fill="#d6e4ca" fontWeight="700">{c.reconcile}</text>
   <g opacity={report}>
    <path d="M458 371H674V392H458Z" fill="#447360"/>
    <text x="566" y="388" fontSize="17" fill="#fff" fontWeight="700" textAnchor="middle">{c.done}</text>
   </g>
  </g>
 </g>;
}
