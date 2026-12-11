import { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Pause, Play } from "lucide-react";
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
  const player = useRef<PlayerRef>(null);
  const [playing, setPlaying] = useState(true);
  const [staticLayout, setStaticLayout] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 639px)").matches);
  const playbackLabel = playing
    ? lang === "vi" ? "Tạm dừng" : lang === "ko" ? "일시 정지" : "Pause"
    : lang === "vi" ? "Phát" : lang === "ko" ? "재생" : "Play";

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 639px)");
    const sync = () => setStaticLayout(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] workflow-panel">
      <div className="workflow-toolbar">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-live)]" aria-hidden="true" />
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            {lang === "ko" ? "일상 업무 도구 & AI" : lang === "vi" ? "Công cụ & AI hằng ngày" : "Daily AI & Office Stack"}
          </span>
        </div>
        {!staticLayout && (
          <button
            type="button"
            className="workflow-toggle"
            onClick={(event) => {
              const instance = player.current;
              if (!instance) return;
              if (instance.isPlaying()) instance.pause();
              else instance.play(event);
              setPlaying(instance.isPlaying());
            }}
          >
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {playbackLabel}
          </button>
        )}
      </div>

      {staticLayout ? (
        <div className="bg-dot-matrix grid grid-cols-2 gap-2 bg-[var(--bg-canvas)] p-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {STATIC_TOOLS.map(({ name, icon }) => (
            <div
              key={name}
              className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-2 text-xs font-medium text-[var(--text-primary)]"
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
        <div className="aspect-[43/26] w-full bg-[var(--bg-canvas)]">
          <Player
            ref={player}
            component={HeroToolsLoopComposition}
            inputProps={{ lang, theme }}
            durationInFrames={240}
            compositionWidth={860}
            compositionHeight={520}
            fps={30}
            loop
            autoPlay={playing}
            clickToPlay={false}
            spaceKeyToPlayOrPause={false}
            acknowledgeRemotionLicense
            style={{ width: "100%", height: "100%" }}
          />
        </div>
      )}
    </div>
  );
}
