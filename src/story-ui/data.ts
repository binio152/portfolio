import { CERTIFICATES, EXPERIENCE_STAGES, PROFILE, SKILL_GROUPS, UI_COPY, t, type Lang } from "../data/portfolioData";
import type { Chapter } from "./types";

export function storyData(locale: Lang) {
  const l = (vi: string, en: string, ko: string) => ({ vi, en, ko })[locale];
  const stage = (id: string) => EXPERIENCE_STAGES.find(item => item.id === id)!;
  const study = stage("seoul-study");
  const dev = stage("seoul-fullstack");
  const office = stage("ciic-admin");
  const skill = (id: string) => SKILL_GROUPS.find(item => item.id === id)!;
  const languages = skill("engineering").itemLabels!.slice(0, 2).map(label => t(label, locale)).join(" · ");
  const entries = {
    overview: {
      nav: l("Toàn cảnh", "View all", "전체 보기"),
      title: t(UI_COPY.hero.headline, locale),
      stamp: "", lead: "", text: "", detail: "", groups: [],
    },
    seoul: {
      nav: l("Seoul", "Seoul", "서울"),
      title: l("Những năm ở Seoul", "My Seoul years", "서울에서 보낸 시간"),
      stamp: study.period,
      lead: t(PROFILE.education.degree, locale),
      text: t(study.organization, locale),
      detail: languages,
      groups: [],
    },
    laptop: {
      nav: l("Kỹ thuật", "Engineering", "기술"),
      title: l("Góc kỹ thuật", "Engineering corner", "기술 작업 공간"),
      stamp: dev.period,
      lead: t(dev.role, locale),
      text: t(dev.organization, locale),
      detail: t(dev.location, locale),
      groups: [skill("engineering")],
    },
    desk: {
      nav: l("Công việc", "Work", "업무"),
      title: l("Báo cáo và AI", "Reporting and AI", "보고서와 AI"),
      stamp: office.period,
      lead: t(office.role, locale),
      text: t(office.organization, locale),
      detail: t(office.location, locale),
      groups: [skill("sheets"), skill("automation"), skill("creative")],
    },
    wall: {
      nav: t(UI_COPY.nav.certificates, locale),
      title: l("Kỹ năng và chứng chỉ", "Skills and certificates", "역량과 자격증"),
      stamp: String(CERTIFICATES.length).padStart(2,"0") + " · " + t(UI_COPY.nav.certificates, locale),
      lead: t(UI_COPY.skills.sectionTitle, locale),
      text: t(UI_COPY.skills.sectionDesc, locale),
      detail: "",
      groups: [],
    },
    contact: {
      nav: l("Liên hệ", "Contact", "연락처"),
      title: l("Cùng trao đổi", "Get in touch", "연락하기"),
      stamp: t(PROFILE.location, locale),
      lead: t(PROFILE.fullName, locale),
      text: t(PROFILE.availability, locale),
      detail: "",
      groups: [],
    },
  } satisfies Record<Chapter, object>;
  return {
    entries, study,
    mobileNav: {overview:l("Toàn cảnh","Overview","전체"),seoul:l("Seoul","Seoul","서울"),laptop:l("Kỹ thuật","Build","기술"),desk:l("Công việc","Work","업무"),wall:l("Chứng chỉ","Certs","자격증"),contact:l("Liên hệ","Contact","연락")},
    zones: {
      seoul: l("Hành trình", "Journey", "여정"),
      desk: l("Quy trình", "Workflow", "업무 흐름"),
      laptop: l("Kỹ năng", "Skills", "역량"),
    },
    skip: l("Đến liên hệ", "Skip to contact", "연락처로 이동"),
    cv: l("Xem CV", "Resume", "이력서"),
    chapter: l("Chương", "Chapter", "챕터"),
    next: l("Chương sau", "Next chapter", "다음 챕터"),
    prev: l("Chương trước", "Previous chapter", "이전 챕터"),
    light: l("Bật chế độ sáng", "Use light mode", "라이트 모드"),
    dark: l("Bật chế độ tối", "Use dark mode", "다크 모드"),
    localeLabel: l("Ngôn ngữ", "Language", "언어"),
    more: l("Xem thông tin", "View details", "자세히 보기"),
    less: l("Thu gọn", "Show less", "접기"),
    view: l("Xem chứng chỉ", "View certificate", "자격증 보기"),
    scroll: l("Kéo để xoay", "Drag to orbit", "드래그하여 회전"),
    start: l("Về đầu trang", "Back to start", "처음으로"),
  };
}
