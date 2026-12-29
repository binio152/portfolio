import { useEffect, useRef, useState } from "react";
import type { StoryScene, Theme } from "./StoryScene";

interface Props {
  theme: Theme;
  chapter: number;
  subscribe: (update: (progress: number) => void) => () => void;
}

export function StoryCanvas({ theme, chapter, subscribe }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const scene = useRef<StoryScene | null>(null);
  const currentTheme = useRef(theme);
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
        const model = createStoryScene(ref.current, setReady);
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
    <div className="model" aria-hidden="true">
      {!ready && <img src={`/atelier/chapter-${chapter + 1}.webp`} alt="" />}
      <canvas ref={ref} style={{ opacity: ready ? 1 : 0 }} />
    </div>
  );
}
