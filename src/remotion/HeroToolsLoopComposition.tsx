import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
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
];

const OUTPUT_PILLS = [
  { vi: "Thống kê số liệu", en: "Data Reporting", ko: "데이터 보고" },
  { vi: "Quản lý hồ sơ", en: "Record Keeping", ko: "서류 관리" },
  { vi: "Báo cáo tự động", en: "Auto Summaries", ko: "자동 보고서" },
  { vi: "Ấn phẩm & Video", en: "Slides & Clips", ko: "문서 및 영상" },
];

export const HeroToolsLoopComposition: React.FC<HeroToolsLoopProps> = ({
  lang,
  theme = "dark",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Continuous smooth loop cycle (0 -> 1 -> 0)
  const pulse = Math.sin((frame / durationInFrames) * Math.PI * 2);
  const activeIdx = Math.floor((frame / 30) % TOOL_ITEMS.length);
  const activeOutputIdx = Math.floor((frame / 60) % OUTPUT_PILLS.length);
  const isLight = theme === "light";
  const canvas = isLight ? "#F7F8FB" : "#090B0F";
  const surface = isLight ? "#FFFFFF" : "#10141C";
  const surfaceAlt = isLight ? "#EEF2F8" : "#161C27";
  const border = isLight ? "#D9DEEA" : "#222938";
  const textPrimary = isLight ? "#151A24" : "#EEF1F6";
  const textSecondary = isLight ? "#5F697A" : "#98A2B3";
  const textMuted = isLight ? "#7A8496" : "#667085";
  const accent = isLight ? "#566FE8" : "#7C93FF";

  // Subtle vertical scan bar across workflow
  const scanProgress = interpolate(frame, [0, durationInFrames], [0, 100]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: canvas,
        padding: 28,
        fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
        color: textPrimary,
      }}
    >
      {/* Subtle Dot Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(152, 162, 179, 0.16) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Ambient Moving Glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at ${50 + pulse * 18}% 32%, rgba(124, 147, 255, 0.16), transparent 58%)`,
        }}
      />

      {/* Top Header Strip */}
      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${border}`,
          paddingBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 999,
              backgroundColor: "#34D399",
              boxShadow: "0 0 12px #34D399",
            }}
          />
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: lang === "vi" ? 13 : 15,
              color: textPrimary,
              letterSpacing: "0.03em",
            }}
          >
            {lang === "ko"
              ? "사무용 AI 도구 생태계"
              : lang === "vi"
                ? "HỆ SINH THÁI CÔNG CỤ & AI VĂN PHÒNG"
                : "OFFICE AI & PRODUCTIVITY TOOLKIT"}
          </span>
        </div>
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 13,
            color: accent,
          }}
        >
          {lang === "ko" ? "8개 도구 · 동기화" : lang === "vi" ? "8 CÔNG CỤ · ĐỒNG BỘ" : "8 TOOLS · SYNCED"}
        </span>
      </div>

      {/* 8 Tool Cards Grid (4 x 2) */}
      <div
        style={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 14,
          marginTop: 22,
        }}
      >
        {TOOL_ITEMS.map((tool, i) => {
          const isHighlighted = i === activeIdx;
          const enter = spring({
            frame: Math.max(0, frame - i * 3),
            fps,
            config: { damping: 16, stiffness: 130 },
          });
          const scale = isHighlighted ? 1.03 : 1;
          const y = interpolate(enter, [0, 1], [14, 0]);

          return (
            <div
              key={tool.name}
              style={{
                position: "relative",
                backgroundColor: isHighlighted ? surfaceAlt : surface,
                border: `1px solid ${isHighlighted ? tool.color : border}`,
                borderRadius: 12,
                padding: "20px 14px",
                transform: `translateY(${y}px) scale(${scale})`,
                boxShadow: isHighlighted ? `0 0 26px ${tool.color}28` : "none",
                display: "flex",
                alignItems: "center",
                minHeight: 132,
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: 10,
                  right: 12,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                  color: isHighlighted ? tool.color : textMuted,
                }}
              >
                0{i + 1}
              </span>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: tool.name === "Workspace" ? 8 : 12,
                  width: "100%",
                  paddingRight: 8,
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: 68,
                    height: 68,
                    flex: "0 0 68px",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    borderRadius: 12,
                    backgroundColor: isLight ? "#FFFFFF" : "#EEF1F6",
                  }}
                >
                  <Img
                    src={staticFile(tool.icon)}
                    alt=""
                    style={{
                      width: tool.name === "n8n" || tool.name === "Canva" ? 62 : 54,
                    height: tool.name === "n8n" || tool.name === "Canva" ? 62 : 54,
                      objectFit: "contain",
                    }}
                  />
                </div>
                <div style={{ minWidth: 0, paddingTop: 2 }}>
                  <div
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: tool.name === "Workspace" ? 15 : 18,
                      fontWeight: 700,
                      color: textPrimary,
                      lineHeight: 1.12,
                    }}
                  >
                    {tool.name}
                  </div>
                  <div
                    style={{
                      marginTop: 5,
                      fontSize: tool.name === "Workspace" ? 10 : 12,
                      color: textSecondary,
                      lineHeight: 1.25,
                    }}
                  >
                    {t(tool.role, lang)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Connecting Bridge Bar */}
      <div
        style={{
          position: "relative",
          marginTop: 16,
          height: 3,
          backgroundColor: surfaceAlt,
          borderRadius: 999,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: `${scanProgress - 28}%`,
            width: "28%",
            height: "100%",
            background:
              "linear-gradient(90deg, transparent, #38BDF8, #7C93FF, transparent)",
          }}
        />
      </div>

      {/* Bottom Output Row */}
      <div
        style={{
          position: "relative",
          marginTop: 14,
          backgroundColor: surface,
          border: `1px solid ${border}`,
          borderRadius: 12,
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: "#34D399",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {lang === "ko"
              ? "일일 업무 결과"
              : lang === "vi"
                ? "Đầu ra công việc hằng ngày"
                : "Daily Office Outcomes"}
          </div>
          <div
            style={{
              marginTop: 4,
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 21,
              fontWeight: 600,
              color: textPrimary,
            }}
          >
            {t(OUTPUT_PILLS[activeOutputIdx], lang)}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "flex-end",
            gap: 8,
          }}
        >
          {OUTPUT_PILLS.map((pill, idx) => {
            const active = idx === activeOutputIdx;
            return (
              <div
                key={pill.en}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: `1px solid ${active ? accent : border}`,
                  backgroundColor: active ? surfaceAlt : canvas,
                  fontSize: 12,
                  color: active ? textPrimary : textSecondary,
                }}
              >
                {t(pill, lang)}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
