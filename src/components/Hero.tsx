import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowDown,
  ArrowUpRight,
  GraduationCap,
  Languages,
  MapPin,
} from "lucide-react";
import { Lang, PROFILE, UI_COPY, t } from "../data/portfolioData";
import { HeroWorkflowCanvas } from "./HeroWorkflowCanvas";

// The ordinary Hero uses concise, independently balanced sentences in each language.
// Shared profile data and the complete 3D / Journey information remain unchanged.
const HERO_DESCRIPTION_LINES: Record<Lang, readonly string[]> = {
  vi: [
    "Tốt nghiệp ngành Kỹ thuật Máy tính tại Kwangwoon University.",
    "Có nền tảng tin học văn phòng, quản lý hồ sơ, xử lý số liệu và báo cáo.",
    "Chủ động ứng dụng công cụ số để nâng cao hiệu quả công việc.",
  ],
  en: [
    "I graduated from Kwangwoon University in Computer Engineering.",
    "My background includes records management, data processing and reporting.",
    "I proactively use digital tools to streamline daily office workflows.",
  ],
  ko: [
    "광운대학교 컴퓨터공학과에서 학사 학위를 취득했습니다.",
    "문서 관리, 데이터 처리 및 보고서 작성 역량을 갖추고 있습니다.",
    "디지털 도구를 활용해 일상 업무의 효율을 높이고자 합니다.",
  ],
};

// Shorter mobile copy keeps the same facts without repeating the full desktop prose.
const HERO_MOBILE_DESCRIPTION_LINES: Record<Lang, readonly string[]> = {
  vi: [
    "Tốt nghiệp Kỹ thuật Máy tính tại Kwangwoon University.",
    "Có nền tảng quản lý hồ sơ, xử lý số liệu và báo cáo.",
    "Chủ động dùng công cụ số để nâng cao hiệu quả.",
  ],
  en: [
    "I graduated from Kwangwoon University in Computer Engineering.",
    "My background includes records, data and reporting.",
    "I use digital tools to improve office workflows.",
  ],
  ko: [
    "광운대학교 컴퓨터공학과를 졸업했습니다.",
    "문서 관리, 데이터 처리 및 보고 역량을 갖췄습니다.",
    "디지털 도구로 업무 효율을 높이고자 합니다.",
  ],
};

interface HeroProps {
  lang: Lang;
  theme: "dark" | "light";
}

export function Hero({ lang, theme }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          reduceMotion: "(prefers-reduced-motion: reduce)",
          normal: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          if (context.conditions?.reduceMotion) {
            gsap.set("[data-hero-reveal]", { opacity: 1, y: 0 });
            return;
          }

          gsap.from("[data-hero-reveal]", {
            y: 20,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          });
        }
      );
      return () => mm.revert();
    },
    { scope: heroRef }
  );

  const descriptionLines = HERO_DESCRIPTION_LINES[lang];
  const languageParts = (lang === "ko" ? "한국어 TOPIK 5 · 영어 B1" : lang === "vi" ? "Hàn TOPIK 5 · Anh B1" : "Korean TOPIK 5 · English B1").split(" · ");
  const degree = t(PROFILE.education.degree, lang);
  const shortDegree = degree.replace("Cử nhân Kỹ thuật Máy tính", "Kỹ thuật Máy tính").replace("Bachelor of Science in Computer Engineering", "B.S. Computer Eng.");
  const location = t(PROFILE.location, lang);
  const shortLocation = location.replace("TP. Hồ Chí Minh", "TP.HCM").replace("Ho Chi Minh City", "HCMC");

  return (
    <section
      id="top"
      ref={heroRef}
      className="screen-section hero-section"
    >
      <div className="page-shell feature-shell hero-layout media-split">
        {/* Left Identity & Value Proposition */}
        <div className="hero-copy min-w-0">
          <div
            data-hero-reveal
            className="hero-availability inline-flex max-w-full rounded-full border border-[var(--border-subtle)] text-xs leading-relaxed"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--text-secondary)]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-live)]" aria-hidden="true" />
              <span>{t(PROFILE.availability, lang)}</span>
            </span>
          </div>

          <h1
            data-hero-reveal
            className="hero-name"
          >
            {t(PROFILE.fullName, lang)}
          </h1>

          <p
            data-hero-reveal
            className="hero-description"
          >
            <span className="hero-description-desktop">
              {descriptionLines.map((line, i) => <span key={i} className="hero-description-line">{line}{i < descriptionLines.length - 1 ? " " : ""}</span>)}
            </span>
            <span className="hero-description-mobile">
              {HERO_MOBILE_DESCRIPTION_LINES[lang].map((line, i) => <span key={i} className="hero-description-line">{line}{i < HERO_MOBILE_DESCRIPTION_LINES[lang].length - 1 ? " " : ""}</span>)}
            </span>
          </p>

          {/* Primary Actions */}
          <div data-hero-reveal className="hero-actions">
            <a
              href="#journey"
              className="primary-action"
            >
              <span>{t(UI_COPY.hero.ctaPrimary, lang)}</span>
              <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a className="contact-action" href={`mailto:${PROFILE.email}`}>
              {lang === "vi" ? "Liên hệ" : lang === "ko" ? "연락하기" : "Contact"}
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>

          {/* Credential strip */}
          <div
            data-hero-reveal
            className="hero-details"
          >
            <div className="flex min-w-0 items-start gap-2.5">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-signal)]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {lang === "ko" ? "학력" : lang === "vi" ? "Học vấn" : "Education"}
                </p>
                <p className="hero-detail-text">
                  <span className="block" title={degree}>{shortDegree}</span>
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-start gap-2.5">
              <Languages className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-signal)]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {lang === "ko" ? "외국어" : lang === "vi" ? "Ngoại ngữ" : "Languages"}
                </p>
                <p className="hero-detail-text">
                  <span className="hero-keep-together">{languageParts[0]}</span>{" · "}<span className="hero-keep-together">{languageParts[1]}</span>
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-signal)]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {lang === "ko" ? "현재 주소" : lang === "vi" ? "Địa chỉ hiện tại" : "Current Location"}
                </p>
                <p className="hero-detail-text" title={location}>{shortLocation}</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Remotion AI & Office Tools Loop */}
        <div data-hero-reveal className="min-w-0">
          <HeroWorkflowCanvas lang={lang} theme={theme} />
        </div>
      </div>
    </section>
  );
}
