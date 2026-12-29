import { type GlassPhysics } from "../theme/engine.js";
import type { GlassFace } from "./engine.js";
/** What lies behind the glass, 0–1 each: its mean light, how much that varies, the bright share, and how much fine detail there is (text). */
export type GlassLevels = {
    luma: number;
    contrast: number;
    bright: number;
    detail: number;
};
/** Reads a box of a picture (px of that picture; `scale`: how many of them make a CSS px) over the colour that shows where it is empty. */
export declare function readLevels(picture: HTMLCanvasElement, box: {
    x: number;
    y: number;
    w: number;
    h: number;
}, scale: number, fill: string): GlassLevels | null;
export declare function createAdapting(clear: boolean, dark: boolean, input?: GlassPhysics['adapt']): {
    /** Takes a reading; whether the glass has something to do about it. */
    read: (levels: GlassLevels) => boolean;
    /** Whether it still moves. `still`: no motion, it takes what it read at once. */
    step: (dt: number, still: boolean) => boolean;
    /** The labels' tone on clear glass, once it has read the page. (On frosted glass it is the glass's own.) */
    tone: () => "light" | "dark" | null;
    /** `called`: the labels a strong colour of the glass calls for, whatever is behind it (`labelsOn`). */
    apply: (face: GlassFace, called?: "light" | "dark" | null) => void;
};
