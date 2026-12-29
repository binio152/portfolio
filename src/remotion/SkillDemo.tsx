import { useCurrentFrame } from "remotion";
import type { Lang, SkillGroup } from "../data/portfolioData";
import { SheetArt, AutomationArt } from "./SkillOfficeArt";
import { StudioArt, CodeArt } from "./SkillCreativeArt";
import "./demos.css";

export const DURATION = 240;
const ink = "var(--accent-signal)";

export function SkillDemo({id,lang}: {id:SkillGroup["id"];lang?:Lang}) {
  const frame=useCurrentFrame();
  const phase=frame/DURATION*2*Math.PI;
  const Art={sheets:SheetArt, automation:AutomationArt, creative:StudioArt, engineering:CodeArt}[id];
  return <svg data-skill-art={id} data-frame={frame} width="760" height="448" viewBox="0 0 760 448" fill="none" strokeLinecap="round" strokeLinejoin="round">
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
    <Art phase={phase} lang={lang}/>
  </svg>;
}
