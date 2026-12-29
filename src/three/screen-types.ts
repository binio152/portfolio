/** Semantic content IDs are shared with the artist; no Three dependency. */
export const SCREEN_IDS=["about","experience","skills","projects","certificates","contact"] as const;
export type SceneSelectionSource="guide"|"device"|"back";
export type ScreenId=typeof SCREEN_IDS[number];
export type ScreenProjection={id:ScreenId;topLeft:[number,number];topRight:[number,number];bottomLeft:[number,number];bottomRight:[number,number];visible:boolean};
export function isScreenId(value:unknown):value is ScreenId{return typeof value==="string"&&(SCREEN_IDS as readonly string[]).includes(value)}
