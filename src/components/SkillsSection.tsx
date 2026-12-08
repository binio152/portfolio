import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Lang, SKILL_GROUPS, UI_COPY, t } from "../data/portfolioData";

interface SkillsSectionProps {
  lang: Lang;
}

export function SkillsSection({ lang }: SkillsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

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
            gsap.set("[data-skill-card]", { opacity: 1, y: 0 });
            return;
          }

          gsap.set("[data-skill-card]", { opacity: 0, y: 24 });
          ScrollTrigger.batch("[data-skill-card]", {
            start: "top 86%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.65,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform",
              }),
          });
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-12 sm:py-16 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-16 xl:py-20"
    >
      <div className="mx-auto w-full max-w-none px-4 sm:px-6 lg:px-16 xl:px-24">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl">
            {t(UI_COPY.skills.sectionTitle, lang)}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base lg:text-lg">
            {t(UI_COPY.skills.sectionDesc, lang)}
          </p>
        </div>

        {/* Balanced 2x2 Responsive Grid fitted cleanly inside 100vh on desktop */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-7">
          {SKILL_GROUPS.map((group) => (
            <article
              key={group.id}
              data-skill-card
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
            >
              <div>
                <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                  <img
                    src={group.imageUrl}
                    alt={t(group.imageAlt, lang)}
                    width={960}
                    height={540}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>

                <div className="mt-5">
                  <p className="font-mono-tech text-xs text-[var(--accent-signal)] sm:text-sm">
                    {t(group.subtitle, lang)}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                    {t(group.title, lang)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {t(group.description, lang)}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                {group.items.map((skill, index) => (
                  <span
                    key={skill}
                    className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                  >
                    {group.itemLabels ? t(group.itemLabels[index], lang) : skill}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
