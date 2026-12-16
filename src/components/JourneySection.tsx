import { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Play, Pause } from "lucide-react";
import { EXPERIENCE_STAGES, Lang, UI_COPY, t } from "../data/portfolioData";
import { CHAPTERS, CHAPTER_FRAMES, SkillJourneyComposition } from "../remotion/SkillJourneyComposition";

export function JourneySection({ lang }: { lang: Lang }) {
  const playerRef = useRef<PlayerRef>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const selected = EXPERIENCE_STAGES[active];
  const scene = CHAPTERS.findIndex(chapter => chapter.id === selected.id);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      if (motion.matches) {
        playerRef.current?.pause();
        setPlaying(false);
      }
    };
    motion.addEventListener("change", onChange);
    return () => motion.removeEventListener("change", onChange);
  }, []);

  function togglePlay() {
    if (playing) playerRef.current?.pause();
    else playerRef.current?.play();
    setPlaying(!playing);
  }

  return (
    <section id="journey" className="screen-section" aria-labelledby="journey-title">
      <div className="page-shell journey-layout">
        <h2 id="journey-title" className="section-title">
          {t(UI_COPY.journey.sectionTitle, lang).split(/(Đào tạo|Education|교육)/).map((part,i) =>
            <span key={i} className={i === 1 ? "ink" : undefined}>{part}</span>)}
        </h2>
        <ol className="journey-steps">
          {EXPERIENCE_STAGES.map((stage, index) => (
            <li key={stage.id} data-past={index < active || undefined}>
              <button type="button" aria-pressed={index === active}
                aria-controls="journey-story" onClick={() => setActive(index)}>
                <span>{stage.period}</span>
                <strong>{t(stage.role, lang)}</strong>
                <span>{t(stage.location, lang)}</span>
              </button>
            </li>
          ))}
        </ol>
        <div id="journey-story">
          <div className="journey-picture">
            <Player
              acknowledgeRemotionLicense clickToPlay={false} spaceKeyToPlayOrPause={false}
              ref={playerRef} component={SkillJourneyComposition} inputProps={{scene}}
              durationInFrames={CHAPTER_FRAMES} compositionWidth={1200} compositionHeight={400}
              fps={30} loop autoPlay={playing} controls={false}
              style={{width:"100%", height:"100%"}}
            />
            <button type="button" onClick={togglePlay}
              aria-label={playing ? t({vi:"Tạm dừng",en:"Pause",ko:"일시 정지"},lang) : t({vi:"Phát",en:"Play",ko:"재생"},lang)}>
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
          </div>
          <div className="chapter-stack" aria-live="polite" aria-atomic="true">
            {CHAPTERS.map(chapter => (
              <div key={chapter.id} aria-hidden={chapter.id !== selected.id}>
                <h3>{t(EXPERIENCE_STAGES.find(stage => stage.id === chapter.id)!.organization,lang)}</h3>
                <p>{t(chapter.subtitle,lang)}</p>
                <ul className="journey-facts">
                  {chapter.cards.map(card => (
                    <li key={card.label.en}>
                      <strong>{t(card.label,lang)}</strong>
                      <p>{t(card.detail,lang)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
