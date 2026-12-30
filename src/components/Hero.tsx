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

  // The hero omits the country after the university; full location stays in Journey and 3D.
  const description = t(UI_COPY.hero.subheadline, lang)
    .replace("Kwangwoon University, Hàn Quốc.", "Kwangwoon University.")
    .replace("Kwangwoon University, South Korea.", "Kwangwoon University.")
    .replace("한국 광운대학교", "광운대학교");
  // Three complete ideas without bullet indentation; keep the shared profile data unchanged.
  const sentenceDescription = description
    .replace("; chủ động ứng dụng công cụ số để cải thiện hiệu quả công việc.", ". Chủ động dùng công cụ số để nâng cao hiệu quả công việc.")
    .replace(", and proactive", ". Proactive")
    .replace("갖추고 있으며,", "갖추고 있습니다.");
  const descriptionLines = sentenceDescription.split(/(?<=\.)\s+/);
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
            {descriptionLines.map((line, i) => <span key={i} className="hero-description-line">{line}{i < descriptionLines.length - 1 ? " " : ""}</span>)}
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
