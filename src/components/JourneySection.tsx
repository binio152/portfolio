import { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Play, Pause, Film } from "lucide-react";
import { EXPERIENCE_STAGES, Lang, UI_COPY, t } from "../data/portfolioData";
import { SkillJourneyComposition } from "../remotion/SkillJourneyComposition";

interface JourneySectionProps {
  lang: Lang;
  theme: "dark" | "light";
}

export function JourneySection({ lang, theme }: JourneySectionProps) {
  const CHAPTER_TABS = [
  { id: "seoul-study", frame: 15, label: { vi: "01. Du học (2021–2026)", en: "01. Study (2021–2026)", ko: "01. 유학 (2021–2026)" } },
  { id: "seoul-fullstack", frame: 165, label: { vi: "02. Full-stack (2025–2026)", en: "02. Full-stack (2025–2026)", ko: "02. 풀스택 (2025–2026)" } },
  { id: "ciic-admin", frame: 315, label: { vi: "03. Hành chính (2026)", en: "03. Office Ops (2026)", ko: "03. 사무 행정 (2026)" } },
  ];

  const playerRef = useRef<PlayerRef>(null);
  const [activeStageId, setActiveStageId] = useState(EXPERIENCE_STAGES[0].id);
  const [isPlaying, setIsPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setIsPlaying(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const jumpToFrame = (frame: number, stageId: string) => {
    setActiveStageId(stageId);
    if (playerRef.current) {
      playerRef.current.seekTo(frame);
      if (!reducedMotion) {
        playerRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const togglePlay = () => {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pause();
      setIsPlaying(false);
    } else {
      playerRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <section
      id="journey"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-12 sm:py-16 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-16 xl:py-20"
    >
      <div className="mx-auto w-full max-w-none px-4 sm:px-6 lg:px-16 xl:px-24">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl">
            {t(UI_COPY.journey.sectionTitle, lang)}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base lg:text-lg">
            {t(UI_COPY.journey.sectionDesc, lang)}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 lg:items-center">
          {/* Left: Clean Single-Line Vertical Timeline (3 Milestones) */}
          <div className="lg:col-span-5">
            <div className="relative ml-2.5 space-y-5 border-l border-[var(--border-subtle)] pl-7">
              {EXPERIENCE_STAGES.map((stage) => {
                const selected = stage.id === activeStageId;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => jumpToFrame(stage.chapterFrame, stage.id)}
                    aria-pressed={selected}
                    className={`group relative block min-h-28 w-full rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? "border-[var(--accent-signal)] bg-[var(--bg-surface)] shadow-[0_10px_24px_rgba(86,111,232,0.08)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]/80"
                    }`}
                  >
                    {/* Timeline Node Dot */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-6 -left-[35px] h-4 w-4 rounded-full border-2 border-[var(--bg-canvas)] transition-colors ${
                        selected
                          ? "bg-[var(--accent-signal)] shadow-[0_0_12px_var(--accent-signal)]"
                          : "bg-[var(--border-strong)] group-hover:bg-[var(--accent-signal)]/70"
                      }`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech tabular-nums text-sm font-medium text-[var(--accent-signal)]">
                        {stage.period}
                      </span>
                      <span className="text-sm text-[var(--text-secondary)]">{t(stage.location, lang)}</span>
                    </div>

                    <h3 className="mt-2 text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                      {t(stage.role, lang)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {t(stage.organization, lang)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Live Remotion Player */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                  <Film className="h-4 w-4 text-[var(--accent-signal)]" aria-hidden="true" />
                  <span>{t(UI_COPY.journey.playerLabel, lang)}</span>
                </div>

                {!reducedMotion && (
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying
                    ? lang === "ko" ? "모션 릴 일시 정지" : lang === "vi" ? "Tạm dừng video" : "Pause motion reel"
                    : lang === "ko" ? "모션 릴 재생" : lang === "vi" ? "Phát video" : "Play motion reel"}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-signal)]"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === "ko" ? "일시 정지" : lang === "vi" ? "Tạm dừng" : "Pause"}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === "ko" ? "재생" : lang === "vi" ? "Phát tiếp" : "Play"}</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="aspect-video w-full bg-[var(--bg-canvas)]">
                <Player
                  key={`${lang}-${theme}`}
                  ref={playerRef}
                  component={SkillJourneyComposition}
                  inputProps={{ lang, theme }}
                  durationInFrames={450}
                  compositionWidth={960}
                  compositionHeight={540}
                  fps={30}
                  loop
                  autoPlay={!reducedMotion}
                  controls={false}
                  style={{ width: "100%", height: "100%" }}
                />
              </div>

              {/* Chapter Seek Controls */}
              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                {reducedMotion ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    {t(UI_COPY.journey.reducedMotionNote, lang)}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {CHAPTER_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => jumpToFrame(tab.frame, tab.id)}
                        className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                          activeStageId === tab.id
                            ? "border-[var(--accent-signal)]/70 bg-[var(--bg-surface-2)] text-[var(--text-primary)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-signal)]/50 hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {t(tab.label, lang)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
