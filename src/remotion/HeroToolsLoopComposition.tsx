import {
  AbsoluteFill,
  Img,
  interpolate,

  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Lang, t } from "../data/portfolioData";

export interface HeroToolsLoopProps {
  lang: Lang;
  theme?: "dark" | "light";
}

const TOOL_ITEMS = [
  {
    name: "Excel",
    role: {
      vi: "Pivot, Hàm Excel & Charts",
      en: "Pivot, Excel formulas & Charts",
      ko: "피벗, 엑셀 수식 및 차트",
    },
    color: "#34D399",
    icon: "images/hero/excel.png",
  },
  {
    name: "Workspace",
    role: {
      vi: "Sheets, Docs & Forms",
      en: "Sheets, Docs & Forms",
      ko: "Sheets, Docs 및 Forms",
    },
    color: "#38BDF8",
    icon: "images/hero/google-workspace.png",
  },
  {
    name: "Canva",
    role: {
      vi: "Tài liệu & Slide",
      en: "Decks & Collateral",
      ko: "문서 및 슬라이드",
    },
    color: "#F472B6",
    icon: "images/hero/canva.png",
    iconSize: 62,
  },
  {
    name: "CapCut",
    role: { vi: "Video nội bộ", en: "Internal Video", ko: "내부 영상" },
    color: "#7C93FF",
    icon: "images/hero/capcut-new.png",
  },
  {
    name: "ChatGPT",
    role: {
      vi: "Tổng hợp & Prompting",
      en: "Synthesis & Prompts",
      ko: "요약 및 프롬프트",
    },
    color: "#34D399",
    icon: "images/hero/chatgpt-new.png",
  },
  {
    name: "Claude",
    role: {
      vi: "Soạn thảo & Biên tập",
      en: "Drafting & Editing",
      ko: "문서 작성 및 편집",
    },
    color: "#A78BFA",
    icon: "images/hero/claude.png",
  },
  {
    name: "Gemini",
    role: {
      vi: "Google Workspace AI",
      en: "Workspace AI",
      ko: "Google Workspace AI",
    },
    color: "#38BDF8",
    icon: "images/hero/gemini.png",
  },
  {
    name: "n8n",
    role: {
      vi: "Tự động hóa quy trình",
      en: "Workflow Automation",
      ko: "업무 자동화",
    },
    color: "#7C93FF",
    icon: "images/hero/n8n.png",
    iconSize: 62,
  },
];

const OUTPUT_PILLS = [
  { vi: "Thống kê số liệu", en: "Data Reporting", ko: "데이터 보고" },
  { vi: "Quản lý hồ sơ", en: "Record Keeping", ko: "서류 관리" },
  { vi: "Báo cáo tự động", en: "Auto Summaries", ko: "자동 보고서" },
  { vi: "Ấn phẩm & Video", en: "Slides & Clips", ko: "문서 및 영상" },
];

export const HeroToolsLoopComposition: React.FC<HeroToolsLoopProps> = ({lang}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const active = Math.floor(frame / 30) % TOOL_ITEMS.length;
  const progress = interpolate(frame, [0, durationInFrames], [0, 100]);
  return (
    <AbsoluteFill className="tool-stage">
      <div className="tool-grid">
        {TOOL_ITEMS.map(({name, icon, role}, i) => {
          const lift = active === i ? Math.sin(Math.PI * (frame % 30) / 30) : 0;
          return (
            <div key={name} className="tool-tile" title={t(role,lang)}
              style={{transform: "translateY(" + (-4.5 * lift) + "px)"}}>
              <Img src={staticFile(icon)} alt="" />
              {name}
            </div>
          );
        })}
      </div>
      <div className="tool-status">
        <span>{t(OUTPUT_PILLS[Math.floor(frame / 60)],lang)}</span>
        <div><div style={{width: progress + "%"}} /></div>
      </div>
    </AbsoluteFill>
  );
};
