import type { GlassViewSpec } from "./runtime.js";
/**
 * Registers a canvas with the shared glass renderer. The spec is read fresh every
 * frame, so callers keep animation state in refs and simply return a new spec.
 *
 * `failed`: the glass cannot be drawn (no WebGL2, or its context was lost and has not come
 * back). The control then hides its canvas and shows a plain CSS look in its place.
 */
export declare function useGlassCanvas(spec: GlassViewSpec): {
    canvasRef: import("react").RefObject<HTMLCanvasElement | null>;
    invalidate: () => void | undefined;
    failed: boolean;
};
