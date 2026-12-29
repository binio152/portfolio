import type { ReactNode } from "react";
import type { Lang } from "../data/portfolioData";

export const chapters = ["overview", "seoul", "laptop", "desk", "wall", "contact"] as const;
export type Chapter = typeof chapters[number];
export type Theme = "light" | "dark";
export interface StoryState {
  chapter: Chapter;
  index: number;
  progress: number;
  locale: Lang;
  theme: Theme;
  reducedMotion: boolean;
  resetKey: number;
  request: { chapter: Chapter; key: number } | null;
  onArrive: (key: number, success: boolean) => void;
  goTo: (chapter: Chapter) => void;
  showDetails: (chapter: Chapter) => void;
}
export interface Hotspot {
  id: string;
  chapter: Chapter;
  x: number;
  y: number;
  label?: string;
}
export interface StoryOverlayProps {
  scene: ReactNode | ((state: StoryState) => ReactNode);
  hotspots?: readonly Hotspot[] | ((state: StoryState) => readonly Hotspot[]);
  initialChapter?: Chapter;
  locale?: Lang;
  theme?: Theme;
  onLocaleChange?: (locale: Lang) => void;
  onThemeChange?: (theme: Theme) => void;
  onChapterChange?: (chapter: Chapter, progress: number) => void;
}
