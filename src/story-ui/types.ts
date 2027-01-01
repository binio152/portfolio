import type {ReactNode} from "react";
import type {Lang} from "../data/portfolioData";
import {SCREEN_IDS,type SceneSelectionSource} from "../three/screen-types";
import type {StudioSfxCue} from "./StudioSfx";
export const chapters=["overview",...SCREEN_IDS] as const;
export type Chapter=typeof chapters[number];
export type Theme="light"|"dark";
export type NavigationRequest={chapter:Chapter;key:number;source:SceneSelectionSource|"navigate"};
export interface StoryState {
 chapter:Chapter;index:number;progress:number;locale:Lang;theme:Theme;reducedMotion:boolean;
 started:boolean;start:(trusted:boolean)=>void;onIntroStart:()=>void;onIntroSettle:()=>void;
 resetKey:number;request:NavigationRequest|null;
 onArrive:(key:number,success:boolean)=>void;goTo:(chapter:Chapter,trusted?:boolean)=>void;showDetails:(chapter:Chapter,source:SceneSelectionSource,trusted:boolean)=>void;playAction:(cue:StudioSfxCue,trusted:boolean)=>void;startScreenEntry:(id:Chapter)=>void;
}
export interface StoryOverlayProps {
 scene:ReactNode|((state:StoryState)=>ReactNode);
 initialChapter?:Chapter;locale?:Lang;theme?:Theme;
 onLocaleChange?:(locale:Lang)=>void;onThemeChange?:(theme:Theme)=>void;
 onChapterChange?:(chapter:Chapter,progress:number)=>void;
}
