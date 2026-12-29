import { useEffect, useRef, useState } from "react";
import type { StoryScene, Theme } from "./StoryScene";

const objects = [
  { name: "Kệ hành trình", link: "/#journey", label: "Hành trình" },
  { name: "Bàn làm việc", link: "/#skills", label: "Kỹ năng" },
  { name: "Tủ chứng chỉ", link: "/#certificates", label: "Chứng chỉ" },
];

interface Props {
  theme: Theme;
  chapter: number;
  subscribe: (update: (progress: number) => void) => () => void;
}

export function StoryCanvas({ theme, chapter, subscribe }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const scene = useRef<StoryScene | null>(null);
  const currentTheme = useRef(theme);
  const [focus, setFocus] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    currentTheme.current = theme;
    scene.current?.setTheme(theme);
  }, [theme]);
  useEffect(() => {
    let active = true;
    if (!ref.current?.getContext("webgl2", { alpha: true, antialias: true })) return;
    let unsubscribe: (() => void) | undefined;
    import("./StoryScene")
      .then(({ createStoryScene }) => {
        if (!active || !ref.current) return;
        const model = createStoryScene(ref.current, setReady, setFocus);
        if (!model) return;
        scene.current = model;
        model.setTheme(currentTheme.current);
        unsubscribe = subscribe(model.setProgress);
      })
      .catch(() => {
        if (active) setReady(false);
      });
    return () => {
      active = false;
      unsubscribe?.();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [subscribe]);
  return (
    <>
      <div className="model" data-inspecting={focus !== null}>
        {!ready && <img src={`/atelier/chapter-${chapter + 1}.webp`} alt="" />}
        <canvas
          ref={ref}
          aria-hidden="true"
          style={{ opacity: ready ? 1 : 0, pointerEvents: ready ? "auto" : "none" }}
        />
        {ready &&
          focus === null &&
          objects.map(({ name }, index) => (
            <button
              className="spot"
              key={name}
              type="button"
              style={{ left: `var(--spot-x${index})`, top: `var(--spot-y${index})` }}
              title={name}
              aria-label={"Xem gần · " + name}
              onClick={() => scene.current?.focus(index)}
            >
              <span aria-hidden="true">+</span>
            </button>
          ))}
        {ready && focus !== null && (
          <a className="detail" href={objects[focus].link}>
            {objects[focus].label} ↗
          </a>
        )}
      </div>
      <div className="explore" role="group" aria-label="Khám phá căn phòng">
        {objects.map(({ name, link }, index) =>
          ready ? (
            <button
              key={name}
              type="button"
              aria-pressed={focus === index}
              onClick={() => scene.current?.focus(index)}
            >
              {name}
            </button>
          ) : (
            <a key={name} href={link}>
              {name} ↗
            </a>
          ),
        )}
        {ready && (
          <button className="reset" type="button" onClick={() => scene.current?.focus(null)}>
            ↺ Toàn cảnh
          </button>
        )}
      </div>
    </>
  );
}
