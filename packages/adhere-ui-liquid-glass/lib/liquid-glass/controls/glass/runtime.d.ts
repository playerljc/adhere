import { LIGHT } from "../../engine.js";
import type { HOVER_X, LensState } from "./physics.js";
import { type GlassThemeName, type ControlPalette, type ResolvedPalette } from "./tokens.js";
/** A part of a canvas: its left, top, right and bottom. */
export type Box = [number, number, number, number];
/** Paints on a cleared context, scaled to CSS px, reads nothing but its values, and returns the box it painted in. */
type Painter<T> = (ctx: CanvasRenderingContext2D, values: T) => Box;
/** Paints the layer beneath the glass: the painter is called only when one of its values is not what it last was. */
export type GlassPaint = <T extends object>(painter: Painter<T>, values: T) => void;
export type GlassViewSpec = {
    /** Canvas size in CSS px. */
    width: number;
    height: number;
    /** CSS px per design unit. */
    unit: number;
    /** Advance animation; return true while anything still moves. */
    step?: (dt: number, reducedMotion: boolean) => boolean;
    /**
     * Paint the layer with `paint`, and return the lens. A control from before `paint` (4.0.1), in a
     * project whose controls are not all of one version, paints on `bg` itself: that is cleared and
     * scaled to CSS px for it, and taken whole on every frame. `fg` is no longer shown.
     */
    draw: (bg: CanvasRenderingContext2D, fg: CanvasRenderingContext2D, tokens: ResolvedPalette, theme: GlassThemeName, paint: GlassPaint) => LensState;
    palette?: ControlPalette;
    mode?: GlassThemeName;
    motion?: boolean;
    light?: Partial<typeof LIGHT>;
    hover?: {
        x: typeof HOVER_X;
        y: typeof HOVER_X;
        scale: number;
    };
    /** Rim highlight leans toward the cursor. Off = fixed studio lighting. */
    cursorLight?: boolean;
};
export type GlassViewHandle = {
    invalidate: () => void;
    dispose: () => void;
};
/** Lazily creates the shared renderer (client only), for the control that asks first. */
export declare function getGlassRuntime(first?: GlassViewSpec): Promise<{
    createView(canvas: HTMLCanvasElement, spec: () => GlassViewSpec, onGone: (gone: boolean) => void): Promise<GlassViewHandle>;
}>;
export {};
