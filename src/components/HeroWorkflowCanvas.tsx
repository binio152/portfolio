import { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Lang } from "../data/portfolioData";
import { HeroToolsLoopComposition } from "../remotion/HeroToolsLoopComposition";

interface HeroWorkflowCanvasProps {
  lang: Lang;
  theme: "dark" | "light";
}

const STATIC_TOOLS = [
  { name: "Gemini", icon: "/images/hero/gemini.png" },
  { name: "ChatGPT", icon: "/images/hero/chatgpt-new.png" },
  { name: "Claude", icon: "/images/hero/claude.png" },
  { name: "n8n", icon: "/images/hero/n8n.png" },
  { name: "Excel", icon: "/images/hero/excel.png" },
  { name: "Workspace", icon: "/images/hero/google-workspace.png" },
  { name: "Canva", icon: "/images/hero/canva.png" },
  { name: "CapCut", icon: "/images/hero/capcut-new.png" },
];

export function HeroWorkflowCanvas({ lang, theme }: HeroWorkflowCanvasProps) {
  const playerRef = useRef<PlayerRef>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let attempts = 0;
    const startPlayback = () => {
      const player = playerRef.current;
      if (!player) return;

      if (!player.isPlaying() && attempts < 20) {
        player.play();
      }
      attempts += 1;
    };

    startPlayback();
    const retryId = window.setInterval(startPlayback, 500);

    return () => window.clearInterval(retryId);
  }, [lang, theme, reducedMotion]);

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[0_0_40px_rgba(124,147,255,0.08)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#34D399]" aria-hidden="true" />
          <span className="font-mono-tech text-[11px] text-[var(--text-primary)]">
            {lang === "ko" ? "일상 업무 도구 & AI" : lang === "vi" ? "Công cụ & AI hằng ngày" : "Daily AI & Office Stack"}
          </span>
        </div>
        <span translate="no" className="font-mono-tech text-[11px] text-[var(--accent-signal)]">
          Remotion Loop
        </span>
      </div>

      {reducedMotion ? (
        <div className="bg-dot-matrix grid grid-cols-2 gap-2.5 bg-[var(--bg-canvas)] p-4 sm:grid-cols-4">
          {STATIC_TOOLS.map(({ name, icon }) => (
            <div
              key={name}
              className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-3 text-xs font-medium text-[var(--text-primary)]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white">
                <img
                  src={icon}
                  alt=""
                  className={`${name === "n8n" || name === "Canva" ? "h-8 w-8" : "h-7 w-7"} object-contain`}
                />
              </span>
              <span>{name}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="aspect-[16/10] w-full bg-[var(--bg-canvas)]">
          <Player
            key={`${lang}-${theme}`}
            ref={playerRef}
            component={HeroToolsLoopComposition}
            inputProps={{ lang, theme }}
            durationInFrames={240}
            compositionWidth={860}
            compositionHeight={520}
            fps={30}
            loop
            autoPlay
            clickToPlay={false}
            spaceKeyToPlayOrPause={false}
            controls={false}
            acknowledgeRemotionLicense
            style={{ width: "100%", height: "100%" }}
          />
        </div>
      )}
    </div>
  );
}
