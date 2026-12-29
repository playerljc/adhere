import { type ReactNode } from 'react';
import { type GlassTempo } from "./engine.js";
import { type GlassMaterial, type GlassOptics } from "./glass-layer.js";
import { type GlassSurface } from "./glass-surface.js";
export type GlassSearchItem = {
    /** Identifies the result inside its layer. */
    value: string;
    /** The text shown, and what typing is matched against. */
    label: string;
    /** A second, quieter line under the label. */
    description?: string;
    /** Default: its layer's icon. */
    icon?: ReactNode;
    /** More words typing matches. */
    keywords?: string[];
    disabled?: boolean;
};
export type GlassSearchLayer = {
    value: string;
    /** Names the layer: its droplet's and its chip's accessible name, and the chip's text. */
    label: string;
    icon: ReactNode;
    /** Results known up front. Typing ranks them. */
    items?: GlassSearchItem[];
    /**
     * Results that take a while: called with what was typed, and aborted when it changes. What it
     * resolves with joins the list when it arrives (it is not filtered again, only ranked).
     */
    search?: (query: string, signal: AbortSignal) => Promise<GlassSearchItem[]>;
};
export type GlassSearchProps = {
    layers: GlassSearchLayer[];
    /** The field's accessible name. */
    label: string;
    placeholder?: string;
    /** Runs when a result is chosen: Enter on the highlighted one, or a press. Return a promise and the result stays pending until it settles; then the field empties. */
    onAction?: (item: GlassSearchItem, layer: GlassSearchLayer) => unknown;
    onQueryChange?: (query: string) => void;
    /** The layer the field looks in alone at first (its `value`). Default: every layer. */
    defaultLayer?: string | null;
    onLayerChange?: (layer: string | null) => void;
    /** How long the empty field waits, under focus or the pointer, before its layers bud off, in ms. Default 2000. */
    layersAfter?: number;
    /** Play the field's arrival when it mounts: it comes in a little large, out of a blur. For a field that is summoned. Default `false`. */
    arrive?: boolean;
    /** Shown when nothing matches. */
    empty?: ReactNode;
    /** The most results listed at once. Default 50. */
    limit?: number;
    /** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the field's own `bg-*` class. */
    material?: GlassMaterial;
    /** Which glass (clear): `hybrid`, the kit's own `liquid` or the milky `frosted` (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid` (`liquid` where you tint or tune the glass yourself). */
    surface?: GlassSurface;
    /** Clear glass: how much tint covers the backdrop (0–1, default 0.74). */
    tint?: number;
    /** Clear glass: how much the backdrop is frosted, in px like CSS `blur()` (default 3.5). */
    blur?: number;
    /** Fine-tuning of the glass (see GlassOptics). */
    optics?: GlassOptics;
    /** `quick`: the field grows into its results in 250 ms and shuts in 200 (Emil Kowalski's timings), not about 640 ms and 1.6 s. Default: the page's tempo (`setGlassTempo`), else `default`. */
    tempo?: GlassTempo;
    /** Sizes the field: its width is yours (`w-96`, `w-full max-w-xl`). */
    className?: string;
};
/**
 * The field's own timing and measures, read on every render (the droplets' motion itself is the
 * engine's: BUD and SPRINGS.bud* in engine.ts). These values are the look: do not tune them casually.
 */
/**
 * The quick tempo (`tempo="quick"`, GlassTempo in engine.ts): Emil Kowalski's time for a list that
 * opens. Critically damped, the field is within 2% of its results by 250 ms and shut by 200 (about
 * 640 ms and 1.6 s by default); the text's room follows the droplets over 250 ms and 200.
 */
export declare const SEARCH_QUICK: {
    opening: {
        mass: number;
        stiffness: number;
        damping: number;
    };
    closing: {
        mass: number;
        stiffness: number;
        damping: number;
    };
    rowMs: number;
    rowBackMs: number;
};
export declare const SEARCH: {
    /** The gap between droplets, and between the field and the first one (px). */
    gap: number;
    /** The field keeps at least this much of itself (px) when its droplets are out: fewer come out of a narrow one. */
    bodyMin: number;
    /**
     * The field growing into its results, and shutting over them: its height rides a spring with
     * some weight. More `mass` makes it slower to start and to stop (and, past what `damping`
     * holds, it swings past its place before it settles); more `stiffness` pulls it there harder;
     * more `damping` calms it. Shutting is the softer of the two, so an emptied field never snaps.
     */
    opening: {
        mass: number;
        stiffness: number;
        damping: number;
    };
    closing: {
        mass: number;
        stiffness: number;
        damping: number;
    };
    /** Typed in while its droplets are out, the field takes them back in first: it opens this much later (ms). */
    meltMs: number;
    /** The text's own room follows the field's end: over this long as the droplets come out (ms), and this long as they go back in. */
    rowMs: number;
    rowBackMs: number;
    /**
     * A droplet's icon rides with its droplet and comes in as it lands: it begins to show once the
     * droplet is `iconFrom` of the way out (0–1) and is all there at `iconTo`. On the way it fades
     * up, grows from its own centre (from `iconScale` × its size) and clears out of `iconBlur` px
     * of blur. Each droplet has its own way out, so the icons come in order.
     */
    iconFrom: number;
    iconTo: number;
    iconScale: number;
    iconBlur: number;
    /** A placeholder too long for the field flows through it at this speed (px a second), its two copies this far apart (px). */
    flowSpeed: number;
    flowGap: number;
    /** With `arrive`: the field comes in over this long (ms), from this much larger (×). */
    arriveMs: number;
    arriveScale: number;
};
export declare function GlassSearch({ layers, label, placeholder, onAction, onQueryChange, defaultLayer, onLayerChange, layersAfter, arrive, empty, limit, material: ownMaterial, surface, tint: ownTint, blur: ownBlur, optics, tempo, className, }: GlassSearchProps): import("react").JSX.Element;
export default GlassSearch;
