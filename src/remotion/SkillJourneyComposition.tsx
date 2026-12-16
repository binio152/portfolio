import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
export const CHAPTERS = [
  {
    id: "seoul-study",
    tag: { vi: "2021 – 2026 · SEOUL, HÀN QUỐC", en: "2021 – 2026 · SEOUL, KOREA", ko: "2021 – 2026 · 서울, 한국" },
    title: { vi: "Du học Cử nhân Kỹ thuật Máy tính", en: "B.S. in Computer Engineering", ko: "컴퓨터공학 학사 유학" },
    subtitle: { vi: "Kwangwoon University · Tư duy hệ thống · Tiếng Hàn TOPIK 5", en: "Kwangwoon University · Systems Thinking · Korean TOPIK 5", ko: "Kwangwoon University · 시스템 사고 · 한국어 TOPIK 5" },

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


export const CHAPTER_FRAMES = 150;

// Top edges within the 1254px artwork, with a small gutter at each seam.
const sceneTop = [6, 426, 844];

export function SkillJourneyComposition({ scene: index }: { scene: number }) {
  const time = useCurrentFrame();
  const phase = time / CHAPTER_FRAMES * 2 * Math.PI;
  return (
    <AbsoluteFill className="journey-ink" style={{overflow:"hidden"}}>
      <Img alt="" src={staticFile("images/journey-ink.png")}
        style={{position:"absolute", width:"100%", height:1254 / 408 * 100 + "%", top: -sceneTop[index] / 408 * 100 + "%"}} />
      <svg viewBox="15 0 1224 408" style={{position:"absolute",inset:0}}
        fill="none" stroke="#37399a" strokeLinecap="round" strokeWidth="2.5">
        {index === 0 && [0,1].map(i => {
          const y = 4*Math.sin(phase*3+i)-5;
          return <path key={i} transform={`translate(${875+time*.75+i*36} ${126+14*i+6*Math.sin(phase)})`}
            d={`M-10 ${y} Q-4 -5 0 0 Q4 -5 10 ${y}`}/>;
        })}
        {index === 1 && [0,1,2].map(i => {
          const rise = (time / 75 + i / 3) % 1;
          return <path key={i} opacity={.5*Math.sin(rise*Math.PI)}
            transform={`translate(${687+i*12} ${315-rise*36})`}
            d="M0 0 q-7 -8 0 -16 t0 -16"/>;
        })}
        {index === 2 && [0,1,2,3,4,5,6,7].map(i => (
          <path key={i} strokeWidth="2" opacity={.35+.28*Math.sin(phase*2+i)}
            d={`M${80+i*148+15*Math.sin(phase+i)} ${345+(i*17)%47}h42m12 0h9`}/>
        ))}
      </svg>
    </AbsoluteFill>
  );
}
