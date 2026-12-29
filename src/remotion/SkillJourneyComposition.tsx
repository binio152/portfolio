import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
export const CHAPTERS = [
  {
    id: "seoul-study",
    tag: { vi: "2021 – 2026 · SEOUL, HÀN QUỐC", en: "2021 – 2026 · SEOUL, KOREA", ko: "2021 – 2026 · 서울, 한국" },
    title: { vi: "Du học Cử nhân Kỹ thuật Máy tính", en: "B.S. in Computer Engineering", ko: "컴퓨터공학 학사 유학" },
    subtitle: { vi: "Nền tảng kỹ thuật · Tư duy dữ liệu · Ngoại ngữ", en: "Technical Foundation · Data Literacy · Languages", ko: "기술 기반 · 데이터 이해 · 외국어" },

    cards: [
      { label: { vi: "Nền tảng kỹ thuật", en: "Technical Foundation", ko: "기술 기반" }, detail: { vi: "Kỹ thuật Máy tính và lập trình", en: "Computer Engineering and programming", ko: "컴퓨터공학 및 프로그래밍" } },
      { label: { vi: "Tư duy dữ liệu", en: "Data Literacy", ko: "데이터 이해" }, detail: { vi: "Phân tích và xử lý thông tin", en: "Information analysis and processing", ko: "정보 분석 및 처리" } },
      { label: { vi: "Ngoại ngữ", en: "Languages", ko: "외국어" }, detail: { vi: "TOPIK 5 · Tiếng Anh B1", en: "TOPIK 5 · English B1", ko: "TOPIK 5 · 영어 B1" } },
    ],
  },
  {
    id: "seoul-fullstack",
    period: "03/2025 – 03/2026",
    tag: { vi: "03/2025 – 03/2026 · SEOUL, HÀN QUỐC", en: "03/2025 – 03/2026 · SEOUL, KOREA", ko: "2025.03 – 2026.03 · 서울, 한국" },
    title: { vi: "Lập trình viên Full-stack", en: "Full-stack Developer", ko: "풀스택 개발자" },
    subtitle: { vi: "Frontend · Backend · Làm việc nhóm", en: "Frontend · Backend · Teamwork", ko: "프론트엔드 · 백엔드 · 팀워크" },
    accent: "#7C93FF",
    cards: [
      { label: { vi: "Frontend", en: "Frontend", ko: "프론트엔드" }, detail: { vi: "React, giao diện web", en: "React and web interfaces", ko: "React 및 웹 인터페이스" } },
      { label: { vi: "Backend", en: "Backend", ko: "백엔드" }, detail: { vi: "Express.js & API", en: "Express.js & APIs", ko: "Express.js 및 API" } },
      { label: { vi: "Làm việc nhóm", en: "Teamwork", ko: "팀워크" }, detail: { vi: "Phối hợp nhóm, hỗ trợ kiểm thử", en: "Team collaboration and testing support", ko: "팀 협업 및 테스트 지원" } },
    ],
  },
  {
    id: "ciic-admin",
    tag: { vi: "08/2026 – 11/2026 · TP. HỒ CHÍ MINH", en: "08/2026 – 11/2026 · HO CHI MINH CITY", ko: "2026.08 – 2026.11 · 호치민시" },
    title: { vi: "Hành chính – Văn phòng (CIIC)", en: "Administrative & Office Operations (CIIC)", ko: "행정·사무 업무 (CIIC)" },
    subtitle: { vi: "Hồ sơ & chứng từ · Thống kê & báo cáo · Tài liệu & truyền thông", en: "Records & Documents · Statistics & Reporting · Documents & Media", ko: "문서 및 증빙 · 통계 및 보고 · 문서 및 미디어" },
    accent: "#34D399",
    cards: [
      { label: { vi: "Hồ sơ & chứng từ", en: "Records & Documents", ko: "문서 및 증빙" }, detail: { vi: "Quản lý và cập nhật hồ sơ", en: "Managed and updated records", ko: "문서 관리 및 업데이트" } },
      { label: { vi: "Thống kê & báo cáo", en: "Statistics & Reporting", ko: "통계 및 보고" }, detail: { vi: "Tổng hợp, đối soát số liệu", en: "Compiled and reconciled data", ko: "데이터 집계 및 대조" } },
      { label: { vi: "Tài liệu & truyền thông", en: "Documents & Media", ko: "문서 및 미디어" }, detail: { vi: "Soạn thảo, hỗ trợ ấn phẩm/video", en: "Drafted documents and supported media content", ko: "문서 작성 및 콘텐츠 제작 지원" } },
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
