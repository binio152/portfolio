import { ChartColumn, Check, FileText, Mail, MousePointer2, Table2 } from "lucide-react";
import { useCurrentFrame } from "remotion";
import type { SkillGroup } from "../data/portfolioData";
import "./demos.css";

export const DURATION = 240;
const ink = "var(--accent-signal)";
const tint = "var(--tint)";
const line = "var(--art-line)";
const paper = "var(--bg-surface)";
const prism = "url(#skill-prism)";

function Orbit({radius, phase}: {radius:number; phase:number}) {
  return <g stroke="none" transform="rotate(-26)">
    <ellipse rx={radius} ry={radius*.38} stroke={ink} strokeWidth="2" opacity=".38"/>
    <g transform={`translate(${radius*Math.cos(phase)} ${radius*.38*Math.sin(phase)})`}>
      <circle r="15" fill={ink} opacity=".15"/>
      <circle r="7" fill={ink} stroke={paper} strokeWidth="2"/>
    </g>
  </g>;
}

// Normalized scene time, with short holds between gestures.
function ease(t: number, start: number, end: number) {
  const x = Math.max(0, Math.min(1, (t-start)/(end-start)));
  return x*x*(3-2*x);
}

function WindowDots({x,y}:{x:number;y:number}) {
  return <g fill={ink} stroke="none">
    {[0,1,2].map(i => <circle key={i} cx={x+15*i} cy={y} r="4" opacity={.35+i*.25}/>)}
  </g>;
}

function SheetArt({phase}: {phase:number}) {
  const t = phase / (2*Math.PI);
  const drag = ease(t,.08,.43) - ease(t,.82,.98);
  const handle = 171 + 138*drag;
  const click = Math.pow(Math.sin(phase*2), 6);
  const range = 1 + Math.round(3*drag);
  const bars = [52,82,66,108,130].map((h,i)=>h*(.54+.46*(ease(t,.14+i*.066,.32+i*.066)-ease(t,.8+i*.015,1))));
  const points = bars.map((h,i)=>[372+i*54,334-h]);
  return <>
    <g className="art-paper">
      <rect x="110" y="66" width="404" height="270" rx="22"/>
      <rect x="134" y="91" width="356" height="34" rx="7" fill={tint} stroke="none"/>
      <g fill={ink} stroke="none" fontSize="17" fontWeight="600" textAnchor="middle">
        {["A","B","C","D"].map((letter,i)=><text key={letter} x={[186,293,388,459][i]} y="114">{letter}</text>)}
      </g>
      <path d="M134 172H490 M134 218H490 M134 264H490 M238 125V310 M348 125V310 M428 125V310" stroke={line}/>
      {[149,195,241,287].map((y,i)=><path key={y} d={`M146 ${y}h${[51,65,41,60][i]} M257 ${y}h40`} strokeWidth="7" stroke={line}/>)}
      <rect x="134" y="125" width="104" height={handle-125} stroke={ink} fill={tint} rx="3"/>
      <rect x="233" y={handle-5} width="10" height="10" fill={ink} stroke="none"/>
      <circle cx="238" cy={handle} r={8+click*13} fill={ink} opacity={.18*(1-click)} stroke="none"/>
      <MousePointer2 x={235+9*(1-drag)} y={handle-4} size={30} fill={ink} color={paper} strokeWidth={1.5}/>
      <g transform="translate(70 37)">
        <rect width="176" height="47" rx="12"/>
        <text x="15" y="30" fontSize="19" fontStyle="italic" fill={ink} stroke="none">ƒx</text>
        <text x="48" y="30" fontSize="16" fill={ink} stroke="none" fontFamily="monospace">=SUM(A1:A{range})</text>
      </g>
    </g>
    <g className="art-paper">
      <rect x="316" y="195" width="330" height="188" rx="22"/>
      <WindowDots x={340} y={215}/>
      {[255,300].map(y=><path key={y} d={`M344 ${y}H617`} stroke={line} strokeDasharray="3 8"/>)}
      {bars.map((height,i)=><rect key={i} x={354+i*54} y={350-height} width="36" height={height}
        rx="7" fill={prism} opacity={.44+i*.14} stroke="none"/>)}
      <polyline points={points.map(p=>p.join(",")).join(" ")} stroke={ink} strokeWidth="3" fill="none"/>
      {points.map(([cx,cy])=>
        <circle key={cx} cx={cx} cy={cy} r="5" fill={paper} stroke={ink} strokeWidth="3"/>)}
      <path d="M344 350H617" stroke={line}/>
    </g>
  </>;
}

function Signal({route, progress, fade}: {route:string; progress:number; fade:number}) {
  return <g strokeWidth="3">
    <path d={route} stroke={line}/>
    <g opacity={fade} stroke={ink}>
      <path d={route} pathLength="1" strokeDasharray="1" strokeDashoffset={1-progress}/>
      {progress>0 && progress<1 && [22,9].map(size=>
        <path key={size} d={route} pathLength="1" strokeDasharray=".001 2"
          strokeDashoffset={-progress} strokeWidth={size} opacity={size===22 ? .15 : 1}/>)}
    </g>
  </g>;
}

function AutomationArt({phase}: {phase:number}) {
  const t=phase/(2*Math.PI);
  const scan=ease(t,0,.22);
  const reset=ease(t,.91,1);
  const process=ease(t,.19,.36)-ease(t,.74,.9);
  return <>
    <Signal route="M190 224H310" progress={ease(t,.14,.27)} fade={1-reset}/>
    <g className="art-paper" transform="translate(42 130)">
      <rect width="148" height="188" rx="16"/>
      <FileText x={19} y={16} size={36} color={ink}/>
      <path d="M68 29h57M68 43h34" stroke={line} strokeWidth="6"/>
      {[108,75,96,82,54].map((w,i)=>
        <path key={w} d={`M20 ${75+i*21}h${w}`} stroke={line} strokeWidth="7"/>)}
      <g opacity={Math.sin(scan*Math.PI)}>
        <rect width="148" height={scan*175} fill={tint} stroke="none"/>
        <path d={`M-5 ${scan*175}h158`} stroke={ink} strokeWidth="4"/>
      </g>
    </g>
    {[94,224,354].map((y,i)=>{
      const route=`M343 224H408 C460 224 436 ${y} 486 ${y}H510`;
      const start=.29+i*.145;
      const done=ease(t,start+.12,start+.24)*(1-reset);
      const Output=[Mail,Table2,ChartColumn][i];
      return <g key={y}>
        <Signal route={route} progress={ease(t,start,start+.12)} fade={1-reset}/>
        <g className="art-paper" transform={`translate(510 ${y-52})`}>
          <rect width="176" height="104" rx="16"/>
          <Output x={16} y={12} size={32} color={ink}/>
          {i===0 && [132,95].map((w,j)=>
            <path key={w} d={`M21 ${61+19*j}h${w}`} stroke={ink} opacity=".6" strokeWidth="6"
              pathLength="1" strokeDasharray="1" strokeDashoffset={.85*(1-done)}/>)}
          {i===1 && <g stroke={line}>
            <rect x="19" y="52" width="139" height="36" rx="4" fill={tint}/>
            <rect x="20" y="53" width={137*done} height="16" fill={prism} stroke="none"/>
            <path d="M65 52v36m46-36v36M19 70h139"/>
          </g>}
          {i===2 && [16,29,22,42,35,52].map((h,j)=>{
            const height=7+done*h;
            return <rect key={j} x={20+j*24} y={87-height} width="16" height={height}
              fill={prism} rx="3" stroke="none"/>;
          })}
          <circle cx="145" cy="27" r="13" fill={tint}/>
          <g opacity={done}>
            <circle cx="145" cy="27" r="14" fill="#128568" stroke="none"/>
            <Check x={135} y={17} color="white" size={20} strokeWidth={3}/>
          </g>
        </g>
      </g>;
    })}
    <g transform="translate(320 224)">
      <circle r={92+process*6} fill={ink} opacity=".07"/>
      <circle r="88" stroke={ink} opacity=".55" strokeWidth="3"
        strokeDasharray="1 12" transform={`rotate(${phase*180/Math.PI})`}/>
      <circle r="70" fill={paper} stroke={line} strokeWidth="2"/>
      <path transform={`scale(${1+.12*process})`} fill={prism}
        d="M-6 -44Q-1 -5 36 0Q0 5 -6 44Q-11 5 -48 0Q-11 -5 -6 -44M29 -50Q31 -33 46 -32Q31 -30 29 -14Q27 -30 12 -32Q27 -33 29 -50"/>
    </g>
  </>;
}

// Reuse the preview artwork for the three clips on the editing timeline.
function Landscape({progress}: {progress:number}) {
  return <svg width="360" height="180" viewBox="0 0 360 180" overflow="hidden">
    <rect width="360" height="180" fill={tint}/>
    <circle cx={74+212*progress} cy={78-42*Math.sin(progress*Math.PI)}
      r="25" fill="#ffb663"/>
    <path d="M-40 144L40 77L76 98L155 36L220 99L260 65L390 148V180H-40Z"
      transform={`translate(${20-40*progress} 0)`} fill={prism} opacity=".72"/>
    <path d="M-80 175L32 107L90 133L184 80L238 118L320 59L440 150V180H-80Z"
      transform={`translate(${48-96*progress} 0)`} fill={ink} opacity=".64"/>
    <path d="M-90 122Q0 90 100 144T310 134T480 123V185H-90Z"
      transform={`translate(${80-160*progress} 0)`} fill="#37348e"/>
    {[0,1,2].map(i=><path key={i} d="M-8 -3Q-2 -3 0 1Q3 -4 8 -3"
      transform={`translate(${250-122*progress+20*i} ${34+(i%2)*12})`}
      stroke={ink} strokeWidth="2.5"/>)}
  </svg>;
}

function StudioArt({phase}: {phase:number}) {
  const t=phase/(2*Math.PI);
  const progress=ease(t,.03,.87)-ease(t,.93,1);
  const x=165+430*progress;
  const palette=["#99b8ff","#8c94fc","#6358e7","#37348e","#ffb663"];
  return <>
    <g className="art-paper">
      <rect x="147" y="38" width="466" height="249" rx="19"/>
      <path d="M147 78H613" stroke={line}/>
      <WindowDots x={170} y={58}/>
      <path d="M345 58h72" stroke={line} strokeWidth="5"/>
    </g>
    <g transform="translate(200 91)">
      <Landscape progress={progress}/>
      <rect width="360" height="180" stroke={ink} strokeWidth="2"/>
      {[[0,0],[360,0],[0,180],[360,180]].map(([a,b])=>
        <rect key={a+b} x={a-5} y={b-5} width="10" height="10" fill={paper} stroke={ink} strokeWidth="2"/>)}
    </g>
    <g className="art-paper" transform="translate(101 99)">
      <rect width="64" height="158" rx="15"/>
      <rect x="11" y="12" width="42" height="42" rx="9" fill={tint} stroke="none"/>
      <MousePointer2 x={17} y={18} size={30} fill={ink} color={ink}/>
      <path d="M21 92V70h22v22zM20 117h24m-12 0v24m-7 0h14" stroke={ink} strokeWidth="3" fill="none"/>
    </g>
    <g className="art-paper" transform="translate(586 73)">
      <rect width="55" height="197" rx="13"/>
      {palette.map((fill,i)=>
        <rect key={fill} x="14" y={13+i*36} width="27" height="27" rx="6" stroke="none" fill={fill}/>)}
    </g>
    <g className="art-paper">
      <rect x="120" y="305" width="520" height="99" rx="16"/>
    </g>
    {[0,1,2].map(i=><g key={i} transform={`translate(${165+i*145} 322)`}>
      {[0,1].map(j=><g key={j} transform={`translate(${j*70} 0) scale(.1944)`}>
        <Landscape progress={(2*i+j)/5}/>
      </g>)}
      <rect width="140" height="35" stroke={i===Math.min(2,Math.floor(progress*3))?ink:line} strokeWidth="2"/>
    </g>)}
    {Array.from({length:62},(_,i)=>{
      const height=2+9*Math.abs(Math.sin(i*.71)*Math.cos(i*.21));
      const pos=166+i*7;
      return <path key={i} d={`M${pos} ${378-height}v${height*2}`} stroke={pos<x?ink:line} strokeWidth="3"/>;
    })}
    <path d={`M${x} 317v74`} stroke={ink} strokeWidth="3"/>
    <path d={`M${x-8} 312h16v8l-8 8-8-8Z`} fill={ink}/>
  </>;
}

function CodeArt({phase}: {phase:number}) {
  const t=phase/(2*Math.PI);
  const greeting=["Xin chào","안녕하세요","Hello"];
  const step=t*greeting.length;
  const index=Math.floor(step);
  const word=greeting[index];
  const time=step-index;
  const typed=word.slice(0,Math.round(word.length*ease(time,.04,.47)));
  const reveal=ease(time,.43,.56)-ease(time,.91,1);
  const languages=["vi","ko","en"];
  return <>
    <g className="art-paper">
      <rect x="68" y="74" width="401" height="287" rx="20"/>
      <path d="M68 122H469M122 122V361" stroke={line}/>
      <WindowDots x={93} y={98}/>
      <path d="M199 90l-9 8 9 8m24-16 9 8-9 8m-9-19-6 22" fill="none" stroke={ink} strokeWidth="3"/>
      <text x="244" y="104" fill={ink} stroke="none" fontFamily="monospace" fontSize="19">index.html</text>
      <rect x="123" y="211" width="345" height="43" fill={tint} stroke="none"/>
    </g>
    <g fontFamily="monospace" fontSize="20" fill={ink}>
      {[`<html lang="${languages[index]}">`,"  <h1>", "    "+typed,"  </h1>","</html>"].map((value,i)=>
        <g key={i} transform={`translate(0 ${158+i*39})`}>
          <text x="88" opacity=".55">{i+1}</text>
          <text x="140" xmlSpace="preserve" fill={i===2?"var(--text-primary)":ink}>{value}
            {i===2 && <tspan fill={ink} opacity={.6+.4*Math.cos(phase*9)}>▏</tspan>}
          </text>
        </g>)}
    </g>
    <g transform="translate(534 263)">
      <circle r="101" fill={paper} stroke={line} strokeWidth="2"/>
      <g stroke={ink} strokeWidth="3.5">
        <circle r="78"/>
        <ellipse rx={35+13*Math.sin(phase)} ry="78"/>
        <path d="M-78 0H78 M-67 -40Q0 -18 67 -40 M-67 40Q0 18 67 40"/>
        <Orbit radius={148} phase={phase}/>
      </g>
    </g>
    <g className="art-paper" transform="translate(481 61)">
      <path d="M17 0H177Q194 0 194 17V61Q194 78 177 78H64L41 99V78H17Q0 78 0 61V17Q0 0 17 0Z"/>
      <g fill={ink} stroke="none" textAnchor="middle" fontWeight="600" fontSize="26">
        <g opacity={1-reveal}>
          {[0,1,2].map(i=><circle key={i} cx={79+i*18} cy={40-4*Math.sin(phase*9-i)} r="5"/>)}
        </g>
        <text x="97" y={58-10*reveal} opacity={reveal}>{word}</text>
      </g>
    </g>
    <g className="art-paper" transform="translate(164 337)">
      <rect width="208" height="57" rx="15"/>
      {languages.map((language,i)=><g key={language} transform={`translate(${12+63*i} 10)`}>
        <rect width="58" height="37" rx="9" stroke="none" fill={index===i?ink:tint}/>
        <text x="29" y="25" fill={index===i?paper:ink} stroke="none" fontSize="18"
          fontWeight="600" textAnchor="middle">{language.toUpperCase()}</text>
      </g>)}
    </g>
  </>;
}

export function SkillDemo({id}: {id:SkillGroup["id"]}) {
  const phase=useCurrentFrame()/DURATION*2*Math.PI;
  const Art={sheets:SheetArt, automation:AutomationArt, creative:StudioArt, engineering:CodeArt}[id];
  return <svg width="760" height="448" viewBox="0 0 760 448" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id="skill-prism" x1="0" y1="0" x2=".55" y2="1">
        <stop stopColor="var(--art-highlight)"/>
        <stop offset="1" stopColor={ink}/>
      </linearGradient>
      <pattern id="skill-grid" width="28" height="28" patternUnits="userSpaceOnUse">
        <circle cx="14" cy="14" r="1.45" fill={ink} opacity=".15"/>
      </pattern>
    </defs>
    <rect width="760" height="448" fill="url(#skill-grid)"/>
    <Art phase={phase}/>
  </svg>;
}
