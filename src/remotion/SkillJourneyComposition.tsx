import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Lang, t } from "../data/portfolioData";

export interface SkillJourneyProps {
  lang: Lang;
  theme?: "dark" | "light";
}

const CHAPTERS = [
  {
    id: "seoul-study",
    tag: { vi: "2021 – 2026 · SEOUL, HÀN QUỐC", en: "2021 – 2026 · SEOUL, KOREA", ko: "2021 – 2026 · 서울, 한국" },
    title: { vi: "Du học Cử nhân Kỹ thuật Máy tính", en: "B.S. in Computer Engineering", ko: "컴퓨터공학 학사 유학" },
    subtitle: { vi: "Kwangwoon University · Tư duy hệ thống · Tiếng Hàn TOPIK 5", en: "Kwangwoon University · Systems Thinking · Korean TOPIK 5", ko: "Kwangwoon University · 시스템 사고 · 한국어 TOPIK 5" },
    accent: "#38BDF8",
    cards: [
      { label: { vi: "Kwangwoon Univ", en: "Kwangwoon Univ", ko: "광운대학교" }, detail: { vi: "Chuyên ngành Kỹ thuật Máy tính", en: "Computer Engineering degree", ko: "컴퓨터공학 전공" } },
      { label: { vi: "TOPIK 5 · EN B1", en: "TOPIK 5 · EN B1", ko: "TOPIK 5 · EN B1" }, detail: { vi: "Giao tiếp đa ngôn ngữ", en: "Bilingual communication readiness", ko: "한국어와 영어 활용 역량" } },
      { label: { vi: "Data & Logic", en: "Data & Logic", ko: "데이터 및 논리" }, detail: { vi: "Tư duy xử lý dữ liệu bài bản", en: "Structured analytical mindset", ko: "체계적인 데이터 분석 사고" } },
    ],
  },
  {
    id: "seoul-fullstack",
    period: "03/2025 – 03/2026",
    tag: { vi: "03/2025 – 03/2026 · SEOUL, HÀN QUỐC", en: "03/2025 – 03/2026 · SEOUL, KOREA", ko: "2025.03 – 2026.03 · 서울, 한국" },
    title: { vi: "Lập trình viên Full-stack", en: "Full-stack Developer", ko: "풀스택 개발자" },
    subtitle: { vi: "Full-stack · Giao diện Web · SQL · REST API", en: "Full-stack · Web UI · SQL · REST API", ko: "풀스택 · 웹 UI · SQL · REST API" },
    accent: "#7C93FF",
    cards: [
      { label: { vi: "Web UI", en: "Web UI", ko: "웹 UI" }, detail: { vi: "Xây giao diện & chức năng web", en: "Built web interfaces and features", ko: "웹 인터페이스와 기능 구현" } },
      { label: { vi: "SQL & API", en: "SQL & API", ko: "SQL 및 API" }, detail: { vi: "Kết nối dữ liệu & tích hợp API", en: "Connected databases and integrated APIs", ko: "데이터베이스 연동 및 API 통합" } },
      { label: { vi: "n8n × Excel", en: "n8n × Excel", ko: "n8n × Excel" }, detail: { vi: "Tự động hóa tác vụ lặp lại", en: "Automated repeated workflows", ko: "반복 업무 자동화" } },
    ],
  },
  {
    id: "ciic-admin",
    tag: { vi: "08/2026 – 11/2026 · TP. HỒ CHÍ MINH", en: "08/2026 – 11/2026 · HO CHI MINH CITY", ko: "2026.08 – 2026.11 · 호치민시" },
    title: { vi: "Hành chính – Văn phòng (CIIC)", en: "Administrative & Office Operations (CIIC)", ko: "행정·사무 업무 (CIIC)" },
    subtitle: { vi: "Google Workspace · Gemini · Claude · n8n · Canva · CapCut", en: "Google Workspace · Gemini · Claude · n8n · Canva · CapCut", ko: "Google Workspace · Gemini · Claude · n8n · Canva · CapCut" },
    accent: "#34D399",
    cards: [
      { label: { vi: "Hồ sơ & Hóa đơn", en: "Records & Invoices", ko: "서류 및 청구서" }, detail: { vi: "Quản lý dữ liệu trên Workspace", en: "Records and invoices in Workspace", ko: "Workspace 기반 서류 및 데이터 관리" } },
      { label: { vi: "n8n & AI Agent", en: "n8n & AI Agent", ko: "n8n 및 AI 에이전트" }, detail: { vi: "Tự động tổng hợp báo cáo nhanh", en: "Automated reporting with AI", ko: "AI 기반 보고서 자동화" } },
      { label: { vi: "Canva & Video", en: "Canva & Video", ko: "Canva 및 영상" }, detail: { vi: "Ấn phẩm văn phòng & chỉnh sửa bằng CapCut", en: "Office collateral and basic CapCut edits", ko: "사무 문서 및 CapCut 영상 편집" } },
    ],
  },
];

function StageScene({
  chapter,
  lang,
  theme,
  index,
}: {
  chapter: (typeof CHAPTERS)[number];
  lang: Lang;
  theme: "dark" | "light";
  index: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isLight = theme === "light";
  const canvas = isLight ? "#F7F8FB" : "#090B0F";
  const surface = isLight ? "#FFFFFF" : "#10141C";
  const surfaceAlt = isLight ? "#EEF2F8" : "#161C27";
  const border = isLight ? "#D9DEEA" : "#222938";
  const textPrimary = isLight ? "#151A24" : "#EEF1F6";
  const textSecondary = isLight ? "#5F697A" : "#98A2B3";

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const headerY = interpolate(headerEnter, [0, 1], [24, 0]);
  const headerOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: "clamp",
  });

  const sceneOut = interpolate(frame, [132, 150], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: canvas,
        padding: "42px 46px",
        fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
        color: textPrimary,
        opacity: sceneOut,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 80% 20%, ${chapter.accent}1F, transparent 58%)`,
        }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${border}`,
          paddingBottom: 16,
          position: "relative",
        }}
      >
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 15,
            letterSpacing: "0.04em",
            color: chapter.accent,
          }}
        >
          {t(chapter.tag, lang)}
        </span>
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 14,
            color: textSecondary,
          }}
        >
          0{index + 1} / 03
        </span>
      </div>

      <div
        style={{
          marginTop: 28,
          transform: `translateY(${headerY}px)`,
          opacity: headerOpacity,
          position: "relative",
        }}
      >
        <h2
          style={{
            fontFamily: "'Space Grotesk', 'Be Vietnam Pro', sans-serif",
            fontSize: 40,
            fontWeight: 700,
            lineHeight: 1.18,
            margin: 0,
            height: 48,
            overflow: "hidden",
            color: textPrimary,
          }}
        >
          {t(chapter.title, lang)}
        </h2>
        <p
          style={{
            marginTop: 12,
            fontSize: 16,
            height: 52,
            overflow: "hidden",
            lineHeight: 1.35,
            color: textSecondary,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          {t(chapter.subtitle, lang)}
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 18,
          marginTop: 40,
          position: "relative",
        }}
      >
        {chapter.cards.map((card, i) => {
          const cardProgress = spring({
            frame: Math.max(0, frame - (16 + i * 10)),
            fps,
            config: { damping: 15, stiffness: 130 },
          });
          const cardY = interpolate(cardProgress, [0, 1], [28, 0]);
          const cardOpacity = interpolate(cardProgress, [0, 1], [0, 1]);

          return (
            <div
              key={t(card.label, lang)}
              style={{
                backgroundColor: surface,
                border: `1px solid ${i === 1 ? chapter.accent : border}`,
                borderRadius: 14,
                padding: "22px 20px",
                transform: `translateY(${cardY}px)`,
                opacity: cardOpacity,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                minHeight: 164,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 13,
                    color: chapter.accent,
                  }}
                >
                  0{i + 1}
                </span>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: chapter.accent,
                  }}
                />
              </div>

              <div>
                <div
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 19,
                    fontWeight: 600,
                    color: textPrimary,
                    height: 30,
                    marginBottom: 6,
                    lineHeight: 1.25,
                  }}
                >
                  {t(card.label, lang)}
                </div>
                <div
                  style={{
                    fontSize: 15,
                    height: 58,
                    lineHeight: 1.38,
                    overflow: "hidden",
                    color: textSecondary,
                  }}
                >
                  {t(card.detail, lang)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          left: 46,
          right: 46,
          bottom: 34,
          height: 4,
          backgroundColor: surfaceAlt,
          borderRadius: 999,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${interpolate(frame, [0, 150], [0, 100], {
              extrapolateRight: "clamp",
            })}%`,
            backgroundColor: chapter.accent,
          }}
        />
      </div>
    </AbsoluteFill>
  );
}

export const SkillJourneyComposition: React.FC<SkillJourneyProps> = ({ lang, theme = "dark" }) => {
  const canvas = theme === "light" ? "#F7F8FB" : "#090B0F";
  return (
    <AbsoluteFill style={{ backgroundColor: canvas }}>
      {CHAPTERS.map((chapter, idx) => (
        <Sequence key={chapter.id} from={idx * 150} durationInFrames={150}>
          <StageScene chapter={chapter} lang={lang} theme={theme} index={idx} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
