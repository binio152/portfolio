import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ExternalLink, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { CERTIFICATES, Lang, UI_COPY, t, type CertificateItem } from "../data/portfolioData";

interface CertificatesSectionProps {
  lang: Lang;
  onPinChange: (pinned: boolean) => void;
}

export function CertificatesSection({ lang, onPinChange }: CertificatesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewCert, setPreviewCert] = useState<CertificateItem | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
          isFallback: "(max-width: 767px), (prefers-reduced-motion: reduce)",
        },
        (context) => {
          const track = trackRef.current;
          const container = scrollContainerRef.current;
          const section = sectionRef.current;
          if (!track || !container || !section) return;

          if (!context.conditions?.isDesktop) {
            gsap.set(track, { clearProps: "x" });
            return;
          }

          const getDistance = () => Math.max(0, track.scrollWidth - container.clientWidth);

          gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              // Allow for scroll rounding when an anchor lands at the sticky header.
              start: () => "top top+=" + (Math.ceil(document.querySelector("header")?.getBoundingClientRect().height ?? 0) + 1),
              onToggle: (trigger) => onPinChange(trigger.isActive),
              onRefresh: (trigger) => onPinChange(trigger.isActive),
              pin: true,
              scrub: 0.75,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              end: () => `+=${Math.max(getDistance(), 800)}`,
              onUpdate: (self) => {
                setProgress(self.progress);
                const idx = Math.min(
                  CERTIFICATES.length - 1,
                  Math.round(self.progress * (CERTIFICATES.length - 1))
                );
                setActiveIndex(idx);
              },
            },
          });
          return () => onPinChange(false);
        }
      );
    },
    { scope: sectionRef, dependencies: [onPinChange] }
  );

  useEffect(() => {
    if (!previewCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewCert(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewCert]);

  const nudgeHorizontal = (dir: -1 | 1) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (
      window.innerWidth < 768 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      container.scrollBy({ left: dir * 320, behavior: "smooth" });
      return;
    }

    const st = ScrollTrigger.getAll().find((t) => t.trigger === sectionRef.current);
    if (st) {
      const nextIdx = Math.max(0, Math.min(CERTIFICATES.length - 1, activeIndex + dir));
      const targetProgress = nextIdx / (CERTIFICATES.length - 1);
      const targetY = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }

    window.scrollBy({ top: 360 * dir, behavior: "smooth" });
  };

  return (
    <section
      id="certificates"
      ref={sectionRef}
      className="screen-section certificates-section relative bg-[var(--bg-canvas)]"
    >
      <div className="page-shell showcase-shell">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-4xl">
            <h2 className="section-title">
              {t(UI_COPY.certificates.sectionTitle, lang)}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base lg:text-lg">
              {t(UI_COPY.certificates.sectionDesc, lang)}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="font-mono-tech tabular-nums text-xs text-[var(--text-secondary)]">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(CERTIFICATES.length).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => nudgeHorizontal(-1)}
                aria-label={lang === "ko" ? "이전 자격증" : lang === "vi" ? "Chứng chỉ trước" : "Previous certificate"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-signal)]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => nudgeHorizontal(1)}
                aria-label={lang === "ko" ? "다음 자격증" : lang === "vi" ? "Chứng chỉ tiếp theo" : "Next certificate"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-signal)]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Scroll Viewport */}
        <div
          ref={scrollContainerRef}
          className="no-scrollbar mt-6 overflow-x-auto md:overflow-hidden"
        >
          <div
            ref={trackRef}
            className="flex w-max snap-x snap-mandatory gap-5 pb-2 sm:gap-6 md:snap-none"
          >
            {CERTIFICATES.map((cert) => (
              <article
                key={cert.id}
                className="flex w-[90vw] max-w-[580px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:w-[540px] sm:p-6"
              >
                <div>
                  {/* Real Coursera Certificate Image + Zoom Button */}
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    aria-label={
                      lang === "vi"
                        ? `Phóng to chứng chỉ ${cert.title}`
                        : lang === "ko"
                          ? `자격증 확대: ${cert.title}`
                          : `Zoom certificate ${cert.title}`
                    }
                    className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white text-left"
                  >
                    <img
                      src={cert.imageUrl}
                      alt={cert.title}
                      width={640}
                      height={360}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded bg-[var(--bg-canvas)]/85 px-2 py-1 text-[10px] font-medium text-[var(--text-primary)] opacity-90 transition-opacity group-hover:opacity-100">
                      <Expand className="h-3 w-3" aria-hidden="true" />
                      <span>{lang === "ko" ? "확대" : lang === "vi" ? "Phóng to" : "Zoom"}</span>
                    </span>
                  </button>

                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-tech text-xs font-medium sm:text-sm"
                        style={{ color: cert.accentColor }}
                      >
                        {t(cert.category, lang)}
                      </span>
                      <span className="font-mono-tech text-xs text-[var(--text-muted)] sm:text-sm">{cert.date}</span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold leading-snug text-[var(--text-primary)] sm:text-xl">
                      {cert.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{cert.issuer}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {t(cert.summary, lang)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                  <span translate="no" className="font-mono-tech text-xs text-[var(--text-muted)]">
                    {cert.code}
                  </span>
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-signal)] transition-colors hover:brightness-110"
                  >
                    <span>{t(UI_COPY.certificates.verifyCta, lang)}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Desktop Scroll Progress Track */}
        <div
          aria-hidden="true"
          className="mt-5 hidden h-1 w-full overflow-hidden rounded-full bg-[var(--bg-surface-2)] md:block"
        >
          <div
            className="h-full bg-[var(--accent-signal)] transition-[width] duration-100"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
      </div>

      {/* Lightbox Modal for Certificate Zoom */}
      {previewCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewCert.title}
          onClick={() => setPreviewCert(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-[var(--bg-canvas)]/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 sm:p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                  {previewCert.title}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {previewCert.issuer} · {previewCert.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label={lang === "ko" ? "미리보기 닫기" : lang === "vi" ? "Đóng xem trước" : "Close preview"}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--text-primary)] hover:border-[var(--accent-signal)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden rounded-lg bg-white">
              <img
                src={previewCert.imageUrl}
                alt={previewCert.title}
                width={1280}
                height={720}
                className="max-h-[75vh] w-full object-contain"
              />
            </div>

            <div className="mt-3 flex items-center justify-end">
              <a
                href={previewCert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 primary-action"
              >
                <span>{t(UI_COPY.certificates.verifyCta, lang)}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
