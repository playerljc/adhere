import { type GlassTokenValues } from "../theme/context.js";
import { type GlassPhysics } from "../theme/engine.js";
import { type GlassSurface } from "./glass-surface.js";
/**
 * Paints the container into `back` (everything beneath the lens) and the labels into `front` in
 * the selected colour. `through` is the colour a label has beneath the clear lens. A layer that is
 * not shown is null. (GlassTabBar paints its tabs with it too.)
 */
export declare function paintOptions(back: CanvasRenderingContext2D | null, front: CanvasRenderingContext2D | null, root: HTMLElement, selectedColor: string, through: (own: string) => string, redraw: () => void): void;
export type GlassLensProps = {
    dir?: 'ltr' | 'rtl';
    /** @internal */
    glassTokens?: GlassTokenValues & {
        lensMotion?: GlassPhysics['lens'];
    };
    /** The selected value (any change slides the lens). `null` = nothing selected. */
    value: string | number | null;
    /** Drag axis. Omit to follow `aria-orientation` / `data-orientation` on the container, or the options' layout. */
    orientation?: 'horizontal' | 'vertical';
    disabled?: boolean;
    /** Which glass (see glass-surface.tsx). With `frosted` and `hybrid` the track is a GlassLayer of that surface; the `frosted` lens bends as GlassTabBar's does, the `hybrid` one is the kit's own clear lens. Default: the nearest GlassSurfaceProvider's, else `liquid`. */
    surface?: GlassSurface;
};
export declare function GlassLens({ dir, glassTokens, value, orientation, disabled, surface: ownSurface }: GlassLensProps): import("react").JSX.Element;
export default GlassLens;
