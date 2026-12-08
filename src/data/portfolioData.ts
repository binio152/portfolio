export type Lang = "vi" | "en" | "ko";

export interface LocalizedText { vi: string; en: string; ko?: string }

export function t(text: LocalizedText, lang: Lang): string {
  if (lang === "ko") return text.ko ?? text.en;
  if (lang === "en") return text.en;
  return text.vi;
}
export interface ExperienceStage { id: string; period: string; location: LocalizedText; role: LocalizedText; organization: LocalizedText; chapterFrame: number }
export interface SkillGroup { id: "sheets" | "automation" | "creative" | "engineering"; title: LocalizedText; subtitle: LocalizedText; description: LocalizedText; imageUrl: string; imageAlt: LocalizedText; items: string[]; itemLabels?: LocalizedText[] }
export interface CertificateItem { id: string; title: string; issuer: string; date: string; category: LocalizedText; summary: LocalizedText; verifyUrl: string; imageUrl: string; accentColor: string; code: string }

export const PROFILE = {
  brandName: "Trần Xuân Bình",
  brandMark: "TXB",
  fullName: { vi: "Trần Xuân Bình", en: "Tran Xuan Binh", ko: "쩐 쑤안 빈" },
  birthYear: "2001",
  phone: "0908517670",
  email: "binhtran.connect@gmail.com",
  location: { vi: "TP. Hồ Chí Minh, Việt Nam", en: "Ho Chi Minh City, Vietnam", ko: "베트남 호치민시" },
  availability: { vi: "Sẵn sàng cho vị trí Văn phòng, Thống kê & Hỗ trợ AI", en: "Open to Office, Reporting & AI Support Roles", ko: "사무, 데이터 보고 및 AI 지원 분야 포지션 지원 가능" },
  cvUrl: "https://flowcv.com/resume/n41pu9s4rvg6",
  linkedinUrl: "https://linkedin.com",
  githubUrl: "https://github.com",
  languages: [
    { name: { vi: "Tiếng Hàn", en: "Korean" }, level: "TOPIK 5" },
    { name: { vi: "Tiếng Anh", en: "English" }, level: "B1" },
    { name: { vi: "Tiếng Việt", en: "Vietnamese" }, level: "Bản ngữ" },
  ],
  education: {
    school: "Kwangwoon University",
    degree: { vi: "Cử nhân Kỹ thuật Máy tính", en: "Bachelor of Science in Computer Engineering", ko: "컴퓨터공학 학사" },
    period: "2021 – 2026",
    location: { vi: "Seoul, Hàn Quốc", en: "Seoul, South Korea" },
  },
};

export const UI_COPY = {
  nav: {
    journey: { vi: "Kinh nghiệm & Đào tạo", en: "Experience", ko: "경력 & 교육" },
    skills: { vi: "Kỹ năng", en: "Skills", ko: "기술" },
    certificates: { vi: "Chứng chỉ", en: "Certificates", ko: "자격증" },
    contact: { vi: "Liên hệ", en: "Contact", ko: "연락처" },
    downloadCv: { vi: "Tải CV", en: "Resume", ko: "이력서" },
  },
  hero: {
    headline: { vi: "Hỗ trợ văn phòng chuyên nghiệp với tư duy dữ liệu và công nghệ AI.", en: "Professional office support with data and AI capabilities.", ko: "데이터와 AI 역량을 갖춘 전문 사무 지원." },
    subheadline: { vi: "Excel, Google Workspace, n8n và các AI Agent hỗ trợ quản lý hồ sơ, thống kê số liệu, soạn thảo tài liệu, tối ưu quy trình hành chính và xử lý công việc đa phương tiện cơ bản.", en: "Excel, Google Workspace, n8n, and AI assistants support records management, reporting, document drafting, office administration, and basic multimedia tasks.", ko: "Excel, Google Workspace, n8n 및 AI 도구를 활용해 서류 관리, 데이터 보고, 문서 작성, 사무 행정 및 기본 멀티미디어 업무를 지원합니다." },
    ctaPrimary: { vi: "Xem kinh nghiệm & đào tạo", en: "View experience", ko: "경력 및 교육 보기" },
    ctaSecondary: { vi: "Liên hệ trao đổi", en: "Contact me", ko: "연락하기" },
  },
  journey: {
    sectionTitle: { vi: "Kinh nghiệm & Đào tạo", en: "Experience & Education", ko: "경력 및 교육" },
    sectionDesc: { vi: "Hành trình từ du học Kỹ thuật Máy tính và làm việc Full-stack tại Seoul đến công tác Hành chính – Văn phòng ứng dụng AI tại TP.HCM. Chọn một cột mốc để xem nhanh trên video.", en: "From Computer Engineering and Full-stack collaboration in Seoul to AI-assisted Office Administration in Ho Chi Minh City.", ko: "서울에서 컴퓨터공학 유학과 풀스택 협업을 거쳐 호치민에서 AI 기반 사무 행정을 수행한 과정입니다. 이정표를 선택해 영상을 확인하세요." },
    playerLabel: { vi: "Video Remotion minh họa hành trình", en: "Remotion Journey Reel", ko: "여정 소개 Remotion 영상" },
    reducedMotionNote: { vi: "Chế độ giảm chuyển động đang bật — hiển thị bản tóm tắt tĩnh.", en: "Reduced motion enabled — showing accessible summary.", ko: "움직임 줄이기 모드가 켜져 있어 정적 요약을 표시합니다." },
  },
  skills: {
    sectionTitle: { vi: "Kỹ năng chuyên môn & Minh họa", en: "Core Office Skills & Visuals", ko: "핵심 업무 기술 및 사례" },
    sectionDesc: { vi: "Tập trung vào sự chỉn chu trong thống kê dữ liệu, soạn thảo hành chính, tự động hóa công việc lặp lại và xử lý tài liệu cơ bản.", en: "Focused on accurate data reporting, structured administration, everyday automation, and clean internal documents.", ko: "정확한 데이터 보고, 체계적인 행정 업무, 반복 작업 자동화 및 기본 문서 작성 능력에 중점을 둡니다." },
  },
  certificates: {
    sectionTitle: { vi: "Chứng chỉ đã hoàn thành", en: "Verified Certificates", ko: "취득 자격증" },
    sectionDesc: { vi: "Cuộn ngang qua 14 chứng chỉ thực tế; nhấn vào ảnh để phóng to hoặc xem chi tiết.", en: "Scroll through 14 verified credentials; click any image to zoom or view details.", ko: "14개의 자격증을 가로로 확인하세요. 이미지를 선택하면 확대하거나 상세 내용을 볼 수 있습니다." },
    verifyCta: { vi: "Xem chi tiết", en: "View details", ko: "자세히 보기" },
  },
  contact: {
    heading: { vi: "Sẵn sàng đồng hành cùng đội ngũ hành chính, văn phòng và đào tạo.", en: "Ready to support office administration and training teams.", ko: "행정, 사무 및 교육 팀과 함께할 준비가 되어 있습니다." },
    desc: { vi: "Cơ hội phù hợp tại các vị trí Hành chính – Văn phòng, Thống kê dữ liệu, hỗ trợ vận hành tại TP.HCM và các tổ chức Việt – Hàn.", en: "Suitable opportunities in Office Administration, Reporting, Work Coordination, or Operations Support in Vietnam.", ko: "호치민과 베트남–한국 조직에서 행정·사무, 데이터 보고, 업무 조율 또는 운영 지원 분야의 기회를 찾고 있습니다." },
    copyEmail: { vi: "Sao chép Email", en: "Copy Email", ko: "이메일 복사" },
    copied: { vi: "Đã sao chép email: binhtran.connect@gmail.com", en: "Copied: binhtran.connect@gmail.com", ko: "복사 완료: binhtran.connect@gmail.com" },
  },
};

export const EXPERIENCE_STAGES: ExperienceStage[] = [
  { id: "ciic-admin", period: "08/2026 – 11/2026", location: { vi: "TP. Hồ Chí Minh", en: "Ho Chi Minh City", ko: "호치민시" }, role: { vi: "Hành chính – Văn phòng", en: "Administrative & Office Operations", ko: "행정·사무 업무" }, organization: { vi: "Trung tâm Đổi mới Sáng tạo Công nghiệp Văn hóa (CIIC)", en: "Center for Innovation in Cultural Industries (CIIC)", ko: "문화산업 혁신센터 (CIIC)" }, chapterFrame: 315 },
  { id: "seoul-fullstack", period: "03/2025 – 03/2026", location: { vi: "Seoul, Hàn Quốc", en: "Seoul, South Korea", ko: "서울, 한국" }, role: { vi: "Lập trình viên Full-stack", en: "Full-stack Developer", ko: "풀스택 개발자" }, organization: { vi: "Chương trình đào tạo & Dự án hợp tác doanh nghiệp", en: "Enterprise Collaboration & Training Program", ko: "기업 협업 및 교육 프로그램" }, chapterFrame: 165 },
  { id: "seoul-study", period: "2021 – 2026", location: { vi: "Seoul, Hàn Quốc", en: "Seoul, South Korea", ko: "서울, 한국" }, role: { vi: "Du học Cử nhân Kỹ thuật Máy tính", en: "B.S. in Computer Engineering", ko: "컴퓨터공학 학사 유학" }, organization: { vi: "Đại học Kwangwoon (Kwangwoon University)", en: "Kwangwoon University", ko: "광운대학교" }, chapterFrame: 15 },
];

export const SKILL_GROUPS: SkillGroup[] = [
  { id: "sheets", title: { vi: "Thống kê, Excel & Google Sheets", en: "Statistics, Excel & Google Sheets", ko: "통계, Excel 및 Google Sheets" }, subtitle: { vi: "Xử lý số liệu & Lập báo cáo", en: "Data Processing & Reporting", ko: "데이터 처리 및 보고" }, description: { vi: "Quen thuộc với PivotTables, SUMIF/COUNTIF, hàm Lookup, Filter/Sort, hàm Excel và Charts để tổng hợp số liệu, đối soát dữ liệu và hỗ trợ lập báo cáo định kỳ.", en: "Comfortable with PivotTables, SUMIF/COUNTIF, lookup functions, filter/sort, Excel formulas, and charts for summarizing data, reconciliation, and periodic reporting.", ko: "PivotTables, SUMIF/COUNTIF, 조회 함수, 필터·정렬, 엑셀 수식 및 차트를 활용해 데이터를 요약하고 대조하며 정기 보고를 지원할 수 있습니다." }, imageUrl: "/images/skills/skill-excel-stats.jpg", imageAlt: { vi: "Minh họa bảng thống kê và biểu đồ dữ liệu văn phòng", en: "Office spreadsheet analytics and reporting illustration", ko: "사무용 데이터 분석 및 보고 차트 사례" }, items: ["PivotTables", "Hàm Excel", "SUMIF / COUNTIF", "Hàm Lookup", "Filter & Sort", "Charts", "Báo cáo định kỳ"], itemLabels: [
    { vi: "PivotTables", en: "PivotTables", ko: "피벗 테이블" },
    { vi: "Hàm Excel", en: "Excel formulas", ko: "엑셀 수식" },
    { vi: "SUMIF / COUNTIF", en: "SUMIF / COUNTIF", ko: "SUMIF / COUNTIF" },
    { vi: "Hàm Lookup", en: "Lookup functions", ko: "조회 함수" },
    { vi: "Filter & Sort", en: "Filter & Sort", ko: "필터 및 정렬" },
    { vi: "Charts", en: "Charts", ko: "차트" },
    { vi: "Báo cáo định kỳ", en: "Periodic reports", ko: "정기 보고" },
  ] },
  { id: "automation", title: { vi: "Ứng dụng AI Agent & Tự động hóa", en: "AI Agents & Office Automation", ko: "AI 에이전트 및 업무 자동화" }, subtitle: { vi: "Tăng tốc tác vụ văn phòng hằng ngày", en: "Faster Daily Office Workflows", ko: "일상 사무 업무의 속도 향상" }, description: { vi: "Sử dụng Gemini, Claude, ChatGPT và n8n để soạn thảo văn bản, tóm tắt tài liệu, phân loại biểu mẫu và đồng bộ dữ liệu sang Google Sheets/Docs.", en: "Using Gemini, Claude, ChatGPT, and n8n to draft documents, summarize notes, organize forms, and sync records.", ko: "Gemini, Claude, ChatGPT 및 n8n을 사용해 문서 초안 작성, 자료 요약, 양식 분류 및 Google Sheets/Docs 데이터 동기화를 수행합니다." }, imageUrl: "/images/skills/skill-ai-assistant.jpg", imageAlt: { vi: "Minh họa trợ lý AI kết nối tài liệu và quy trình văn phòng", en: "AI assistant connecting office documents and workflows", ko: "AI 도우미가 문서와 업무 프로세스를 연결하는 사례" }, items: ["Gemini", "Claude & ChatGPT", "n8n", "Google Workspace", "Forms"], itemLabels: [
    { vi: "Gemini", en: "Gemini", ko: "Gemini" },
    { vi: "Claude & ChatGPT", en: "Claude & ChatGPT", ko: "Claude 및 ChatGPT" },
    { vi: "n8n", en: "n8n", ko: "n8n" },
    { vi: "Google Workspace", en: "Google Workspace", ko: "Google Workspace" },
    { vi: "Biểu mẫu", en: "Forms", ko: "양식" },
  ] },
  { id: "creative", title: { vi: "Soạn thảo, Thiết kế & Dựng Video", en: "Office Documents, Design & Video", ko: "문서 작성, 디자인 및 영상 편집" }, subtitle: { vi: "Tài liệu văn phòng & Công việc đa phương tiện cơ bản", en: "Office Documents & Basic Multimedia", ko: "사무 문서 및 기본 멀티미디어 업무" }, description: { vi: "Sử dụng Microsoft Office và Google Workspace để soạn thảo tài liệu, biểu mẫu và slide; Canva, Figma hỗ trợ thiết kế ấn phẩm cơ bản; CapCut hỗ trợ cắt ghép và chỉnh sửa video nội bộ.", en: "Using Microsoft Office and Google Workspace for documents, forms, and slides; Canva and Figma for basic visual design; and CapCut for internal video cutting and editing.", ko: "Microsoft Office와 Google Workspace로 문서, 양식 및 슬라이드를 작성하고 Canva와 Figma로 기본 디자인을 만들며 CapCut으로 사내 영상 편집을 수행합니다." }, imageUrl: "/images/skills/skill-office-media.jpg", imageAlt: { vi: "Minh họa thiết kế tài liệu, slide và chỉnh sửa video", en: "Document, slide design, and video editing illustration", ko: "문서, 슬라이드 디자인 및 영상 편집 사례" }, items: ["Microsoft Office", "Google Workspace", "Canva", "Figma", "CapCut"], itemLabels: [
    { vi: "Microsoft Office", en: "Microsoft Office", ko: "Microsoft Office" },
    { vi: "Google Workspace", en: "Google Workspace", ko: "Google Workspace" },
    { vi: "Canva", en: "Canva", ko: "Canva" },
    { vi: "Figma", en: "Figma", ko: "Figma" },
    { vi: "CapCut", en: "CapCut", ko: "CapCut" },
  ] },
  { id: "engineering", title: { vi: "Nền tảng Công nghệ & Ngoại ngữ", en: "Tech Background & Languages", ko: "기술 기반 및 외국어" }, subtitle: { vi: "Học tại Seoul · Tiếng Hàn TOPIK 5", en: "Seoul Degree · Korean TOPIK 5", ko: "서울 유학 · 한국어 TOPIK 5" }, description: { vi: "Tốt nghiệp Kỹ thuật Máy tính tại Kwangwoon University (Seoul), có nền tảng Full-stack, Web, SQL và API; sử dụng thành thạo tiếng Hàn TOPIK 5 và tiếng Anh B1.", en: "Computer Engineering graduate from Kwangwoon University in Seoul, with Full-stack, Web, SQL, and API foundations, plus Korean TOPIK 5 and English B1.", ko: "서울 광운대학교 컴퓨터공학을 전공하며 풀스택 개발과 Web, SQL, API 기반을 갖추었고 한국어 TOPIK 5와 영어 B1을 보유합니다." }, imageUrl: "/images/skills/skill-tech-bilingual.jpg", imageAlt: { vi: "Minh họa nền tảng công nghệ và ngoại ngữ Việt – Hàn", en: "Technology and bilingual collaboration illustration", ko: "한–베트남 기술 및 언어 협업 사례" }, items: ["TOPIK 5", "English B1", "Full-stack", "SQL & API", "Kwangwoon Univ"], itemLabels: [
    { vi: "Tiếng Hàn TOPIK 5", en: "Korean TOPIK 5", ko: "한국어 TOPIK 5" },
    { vi: "Tiếng Anh B1", en: "English B1", ko: "영어 B1" },
    { vi: "Full-stack", en: "Full-stack", ko: "풀스택" },
    { vi: "SQL & API", en: "SQL & API", ko: "SQL 및 API" },
    { vi: "Đại học Kwangwoon", en: "Kwangwoon University", ko: "광운대학교" },
  ] },
];

const BASE_CERTIFICATES: CertificateItem[] = [
  { id: "excel-work-smarter", title: "Work Smarter with Microsoft Excel", issuer: "Microsoft · Coursera", date: "Sep 2026", category: { vi: "Thống kê & Excel", en: "Excel & Reporting" }, summary: { vi: "Xử lý bảng tính, hàm phân tích dữ liệu, PivotTables và lập báo cáo chuyên nghiệp.", en: "Structured spreadsheets, analytical formulas, PivotTables, and clean reporting." }, verifyUrl: "https://coursera.org/verify/KR3EEL41UQPW", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~KR3EEL41UQPW.jpeg", accentColor: "#38BDF8", code: "01 / 14 · MICROSOFT" },
  { id: "excel-ai-animation", title: "Microsoft Excel - Beginner to Advanced in Animation and AI", issuer: "Packt · Coursera Specialization", date: "Nov 2026", category: { vi: "Excel & AI", en: "Excel & AI" }, summary: { vi: "Phân tích dữ liệu nâng cao, dashboard tương tác và ứng dụng AI trong Excel.", en: "Advanced Excel analysis, interactive dashboards, and AI spreadsheet automation." }, verifyUrl: "https://coursera.org/verify/specialization/57D9ON3TSHJE", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~57D9ON3TSHJE.jpeg", accentColor: "#38BDF8", code: "02 / 14 · PACKT" },
  { id: "workspace-gemini", title: "Google Workspace with Gemini", issuer: "Google Cloud · Coursera Specialization", date: "Mar 2025", category: { vi: "Văn phòng & AI", en: "Workspace & AI" }, summary: { vi: "Ứng dụng Gemini trong Gmail, Docs, Sheets, Slides, Meet và Drive.", en: "Using Gemini across Gmail, Docs, Sheets, Slides, Meet, and Drive." }, verifyUrl: "https://coursera.org/verify/specialization/1BWEJ2HV9S5B", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~1BWEJ2HV9S5B.jpeg", accentColor: "#7C93FF", code: "03 / 14 · GOOGLE CLOUD" },
  { id: "workplace-automation-ai", title: "Workplace Automation with Generative AI", issuer: "SkillsBooster Academy · Coursera", date: "Aug 2026", category: { vi: "Tự động hóa văn phòng", en: "Workplace AI" }, summary: { vi: "Ứng dụng AI tạo sinh để giảm thao tác thủ công và tối ưu quy trình công sở.", en: "Applying generative AI to eliminate repetitive work and streamline office operations." }, verifyUrl: "https://coursera.org/verify/D12NDVMPDBY0", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~D12NDVMPDBY0.jpeg", accentColor: "#34D399", code: "04 / 14 · SKILLSBOOSTER" },
  { id: "n8n-automation", title: "AI Automation Engineer with n8n", issuer: "LearnKartS · Coursera Specialization", date: "Sep 2026", category: { vi: "Workflow n8n & AI Agent", en: "n8n & AI Agents" }, summary: { vi: "Thiết kế luồng tự động hóa n8n kết hợp AI Agent và đồng bộ ứng dụng.", en: "Building n8n automation workflows with AI agents and app integrations." }, verifyUrl: "https://coursera.org/verify/specialization/29DINA1ZFU12", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~29DINA1ZFU12.jpeg", accentColor: "#7C93FF", code: "05 / 14 · N8N" },
  { id: "prompt-chatgpt", title: "Prompt Engineering for ChatGPT", issuer: "Vanderbilt University · Coursera", date: "Aug 2026", category: { vi: "Kỹ năng AI", en: "Prompt Engineering" }, summary: { vi: "Viết prompt có cấu trúc để hỗ trợ soạn thảo và tổng hợp thông tin chính xác.", en: "Writing structured prompts for accurate drafting and synthesis." }, verifyUrl: "https://coursera.org/verify/0LCNNNN76RIQ", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~0LCNNNN76RIQ.jpeg", accentColor: "#34D399", code: "06 / 14 · VANDERBILT" },
  { id: "advanced-prompt", title: "Advanced Prompt Engineering for Everyone", issuer: "Vanderbilt University · Coursera", date: "Aug 2026", category: { vi: "Kỹ năng AI nâng cao", en: "Advanced Prompting" }, summary: { vi: "Tối ưu chuỗi prompt đa bước để tổng hợp báo cáo và dữ liệu phức tạp.", en: "Multi-step prompt patterns for complex document review and workflows." }, verifyUrl: "https://coursera.org/verify/OEQ7GCAJ9FYC", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~OEQ7GCAJ9FYC.jpeg", accentColor: "#A78BFA", code: "07 / 14 · VANDERBILT" },
  { id: "vibe-coding-ai", title: "Vibe Coding Essentials - Build Apps with AI", issuer: "Scrimba · Coursera Specialization", date: "Dec 2025", category: { vi: "Ứng dụng AI tạo công cụ", en: "AI App Building" }, summary: { vi: "Dùng Cursor, Claude Code và Copilot tạo nhanh công cụ web hỗ trợ công việc.", en: "Using Cursor, Claude Code, and Copilot to build practical internal web helpers." }, verifyUrl: "https://coursera.org/verify/specialization/Z4UB6SL9J2XZ", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~Z4UB6SL9J2XZ.jpeg", accentColor: "#7C93FF", code: "08 / 14 · SCRIMBA" },
  { id: "genai-web", title: "Generative AI for Web Development", issuer: "Scrimba · Coursera Specialization", date: "Dec 2025", category: { vi: "AI & Web", en: "AI & Web" }, summary: { vi: "Kết hợp Claude AI và quy trình phát triển giao diện web hiện đại.", en: "Combining Claude AI and modern interactive web workflows." }, verifyUrl: "https://coursera.org/verify/specialization/NVIRROOA93Q3", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~NVIRROOA93Q3.jpeg", accentColor: "#38BDF8", code: "09 / 14 · SCRIMBA" },
  { id: "meta-frontend", title: "Meta Front-End Developer", issuer: "Meta · Professional Certificate", date: "Jan 2025", category: { vi: "Kỹ thuật Web & UI", en: "Web & UI" }, summary: { vi: "Nền tảng React, JavaScript, UI/UX và kiểm soát chất lượng giao diện.", en: "Industry foundation in React, JavaScript, and structured UI/UX." }, verifyUrl: "https://coursera.org/verify/professional-cert/9LFOV7M4ISBU", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~9LFOV7M4ISBU.jpeg", accentColor: "#38BDF8", code: "10 / 14 · META" },
  { id: "machine-learning", title: "Machine Learning Specialization", issuer: "DeepLearning.AI & Stanford Online", date: "Jun 2025", category: { vi: "Tư duy dữ liệu & AI", en: "Data & ML" }, summary: { vi: "Hiểu bản chất mô hình dữ liệu, phân tích dự đoán và cách hệ thống AI vận hành.", en: "Core foundations in data modeling and how AI systems work." }, verifyUrl: "https://coursera.org/verify/specialization/OXZDZRJ406PB", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~OXZDZRJ406PB.jpeg", accentColor: "#F472B6", code: "11 / 14 · STANFORD" },
  { id: "api-architecture", title: "API Development and Architecture", issuer: "Edureka · Coursera Specialization", date: "Dec 2025", category: { vi: "Hệ thống & API", en: "Systems & API" }, summary: { vi: "Hiểu cách phần mềm giao tiếp qua REST API để kết nối n8n và dữ liệu nội bộ.", en: "Understanding REST APIs to connect office tools, n8n, and databases." }, verifyUrl: "https://coursera.org/verify/specialization/TBY2IODY0IUW", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~TBY2IODY0IUW.jpeg", accentColor: "#34D399", code: "12 / 14 · EDUREKA" },
  { id: "graphql-mastery", title: "GraphQL Mastery: From Fundamentals to Production", issuer: "Board Infinity · Coursera Specialization", date: "Dec 2025", category: { vi: "Dữ liệu & API", en: "Data & API" }, summary: { vi: "Thiết kế schema và truy vấn dữ liệu hệ thống gọn nhẹ, chính xác.", en: "Schema design and structured data querying for modern web systems." }, verifyUrl: "https://coursera.org/verify/specialization/AJ2G7S2WFIXU", imageUrl: "/certificates/CERTIFICATE_LANDING_PAGE~AJ2G7S2WFIXU.jpeg", accentColor: "#A78BFA", code: "13 / 14 · BOARD INFINITY" },
  { id: "capcut-video-editing", title: "In Depth CapCut Video Editing Masterclass - Mac & PC 2026", issuer: "Skillshare", date: "Nov 30, 2026", category: { vi: "Dựng & Chỉnh sửa Video", en: "Video Editing" }, summary: { vi: "Hoàn thành khóa học dựng và chỉnh sửa video chuyên sâu với CapCut trên macOS và Windows.", en: "Completed in-depth CapCut video editing training for macOS and Windows." }, verifyUrl: "https://www.skillshare.com/", imageUrl: "/certificates/capcut-cert.png", accentColor: "#34D399", code: "14 / 14 · SKILLSHARE" },
];

const MONTH_NUMBER: Record<string, number> = {
  Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
  Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
};

function certificateDateValue(date: string): number {
  const exact = date.match(/([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/);
  if (exact) {
    return Number(exact[3]) * 10000 + (MONTH_NUMBER[exact[1]] ?? 0) * 100 + Number(exact[2]);
  }

  const monthYear = date.match(/([A-Za-z]+)\s+(\d{4})/);
  if (monthYear) {
    return Number(monthYear[2]) * 10000 + (MONTH_NUMBER[monthYear[1]] ?? 0) * 100;
  }

  return 0;
}

const CERTIFICATE_KO: Record<string, { category: string; summary: string }> = {
  "excel-work-smarter": { category: "엑셀 및 보고", summary: "스프레드시트 처리, 분석 수식, 피벗 테이블 및 전문 보고서 작성 역량을 학습합니다." },
  "excel-ai-animation": { category: "엑셀 및 AI", summary: "고급 엑셀 분석, 대화형 대시보드 및 AI 스프레드시트 자동화를 학습합니다." },
  "workspace-gemini": { category: "업무 도구 및 AI", summary: "Gmail, Docs, Sheets, Slides, Meet 및 Drive에서 Gemini 활용을 학습합니다." },
  "workplace-automation-ai": { category: "업무 자동화", summary: "생성형 AI로 반복 업무를 줄이고 사무 업무 프로세스를 효율화하는 방법을 학습합니다." },
  "n8n-automation": { category: "n8n 및 AI 에이전트", summary: "n8n으로 AI 에이전트와 앱 연동 자동화 워크플로를 구성하는 역량을 학습합니다." },
  "prompt-chatgpt": { category: "프롬프트 엔지니어링", summary: "정확한 문서 작성과 정보 종합을 위한 구조화된 프롬프트 작성법을 학습합니다." },
  "advanced-prompt": { category: "고급 프롬프트", summary: "복잡한 보고서와 데이터 처리를 위한 다단계 프롬프트 패턴을 학습합니다." },
  "vibe-coding-ai": { category: "AI 앱 구축", summary: "Cursor, Claude Code 및 Copilot으로 실용적인 업무용 웹 도구를 빠르게 제작합니다." },
  "genai-web": { category: "AI 및 웹 개발", summary: "Claude AI와 현대적인 대화형 웹 개발 워크플로를 결합하는 방법을 학습합니다." },
  "meta-frontend": { category: "웹 및 UI", summary: "React, JavaScript 및 체계적인 UI/UX 기초 역량을 학습합니다." },
  "machine-learning": { category: "데이터 및 머신러닝", summary: "데이터 모델링과 AI 시스템의 기본 원리를 이해하는 역량을 학습합니다." },
  "api-architecture": { category: "시스템 및 API", summary: "n8n과 내부 데이터베이스를 연동하기 위한 REST API 구조를 학습합니다." },
  "graphql-mastery": { category: "데이터 및 API", summary: "효율적인 데이터 조회를 위한 스키마 설계와 GraphQL 쿼리 역량을 학습합니다." },
  "capcut-video-editing": { category: "영상 편집", summary: "macOS와 Windows 환경에서 CapCut을 활용한 심화 영상 편집 역량을 학습합니다." },
};

export const CERTIFICATES: CertificateItem[] = [...BASE_CERTIFICATES]
  .sort((a, b) => certificateDateValue(b.date) - certificateDateValue(a.date))
  .map((certificate, index) => {
    const codeParts = certificate.code.split("·");
    const issuerCode = codeParts[codeParts.length - 1]?.trim() ?? "CERTIFICATE";
    const korean = CERTIFICATE_KO[certificate.id];
    return {
      ...certificate,
      category: { ...certificate.category, ko: korean?.category ?? certificate.category.en },
      summary: { ...certificate.summary, ko: korean?.summary ?? certificate.summary.en },
      code: `${String(index + 1).padStart(2, "0")} / 14 · ${issuerCode}`,
    };
  });
