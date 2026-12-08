import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowDown,
  Mail,
  GraduationCap,
  Languages,
  MapPin,
  UserRound,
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
    },
    { scope: heroRef }
  );

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-10 sm:py-14 lg:flex lg:min-h-[calc(100vh-4rem)] lg:items-center lg:py-16 xl:py-20"
    >
      <div className="mx-auto grid w-full max-w-none grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-16 xl:px-24">
        {/* Left Identity & Value Proposition */}
        <div className="lg:col-span-5">
          <div
            data-hero-reveal
            className="inline-flex max-w-full items-center gap-2 rounded-2xl p-[1px] bg-gradient-to-r from-[var(--accent-signal)]/70 via-[var(--accent-cyan)]/60 to-[var(--accent-live)]/70 text-xs leading-relaxed shadow-[0_8px_28px_rgba(86,111,232,0.10)]"
          >
            <span className="inline-flex items-center gap-2 rounded-[0.9rem] bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--text-secondary)]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-live)]" aria-hidden="true" />
              <span>{t(PROFILE.availability, lang)}</span>
            </span>
          </div>

          <h1
            data-hero-reveal
            className="mt-4 text-2xl font-bold leading-[1.12] tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[2.75rem] xl:text-5xl"
          >
            {t(UI_COPY.hero.headline, lang)}
          </h1>

          <p
            data-hero-reveal
            className="mt-3.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
          >
            {t(UI_COPY.hero.subheadline, lang)}
          </p>

          {/* Credential strip */}
          <div
            data-hero-reveal
            className="mt-5 grid grid-cols-1 gap-2.5 border-y border-[var(--border-subtle)] py-4 sm:grid-cols-2"
          >
            <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-3">
              <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-signal)]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t(PROFILE.fullName, lang)}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {lang === "ko" ? "남성" : lang === "vi" ? "Nam" : "Male"} · {PROFILE.birthYear}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-3">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-signal)]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {PROFILE.education.school}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {t(PROFILE.education.degree, lang)} ({PROFILE.education.period})
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-3">
              <Languages className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {lang === "ko" ? "외국어" : lang === "vi" ? "Ngoại ngữ" : "Languages"}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {lang === "ko"
                    ? "한국어 TOPIK 5 · 영어 B1"
                    : lang === "vi"
                      ? "Tiếng Hàn TOPIK 5 · Tiếng Anh B1"
                      : "Korean TOPIK 5 · English B1"}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {lang === "ko" ? "현재 주소" : lang === "vi" ? "Địa chỉ hiện tại" : "Current Location"}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">{t(PROFILE.location, lang)}</p>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div data-hero-reveal className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#journey"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-signal)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(86,111,232,0.18)] transition-colors hover:brightness-105"
            >
              <span>{t(UI_COPY.hero.ctaPrimary, lang)}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-signal)] hover:text-[var(--accent-signal)]"
            >
              <Mail className="h-4 w-4 text-[var(--accent-signal)]" aria-hidden="true" />
              <span>{t(UI_COPY.hero.ctaSecondary, lang)}</span>
            </a>
          </div>
        </div>

        {/* Right Remotion AI & Office Tools Loop */}
        <div data-hero-reveal className="lg:col-span-7">
          <HeroWorkflowCanvas lang={lang} theme={theme} />
        </div>
      </div>
    </section>
  );
}
