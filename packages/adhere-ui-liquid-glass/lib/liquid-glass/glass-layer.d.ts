import { type GlassTokenValues } from "../theme/context.js";
import { type ReactNode } from 'react';
import { type GlassTempo } from "./engine.js";
import { type GlassLook, type GlassSurface } from "./glass-surface.js";
export type GlassMaterial = 'clear' | 'tinted';
export type GlassDroplet = 'none' | 'apart' | 'merged';
/**
 * Fine-tuning of the glass. Read on every frame: changing a value redraws the glass without
 * rebuilding it, so it can follow a slider. Colours and frost apply to clear glass.
 */
export type GlassOptics = {
    /** Tint colour, any CSS colour. Default: white on a light page, black on a dark one. */
    tintColor?: string;
    /** A line just inside the rim: its colour, opacity (0–1, default 0: none) and width in px (default 1). */
    borderColor?: string;
    borderAlpha?: number;
    borderWidth?: number;
    /** An outline on the very edge of clear glass, outside that line: its colour (default black), opacity (0–1, default 0: none) and width in px (default 1). */
    outlineColor?: string;
    outlineAlpha?: number;
    outlineWidth?: number;
    /** With `blur`: how much of the frost shows over the sharp bend (0–1, default 1). */
    frostMix?: number;
    /** With `blur`: × the frost at the rim, where the glass bends (default 1). */
    frostEdge?: number;
    /** Saturation of what shows through the glass (default 1; 1.5 = more vivid, 0 = grey). */
    saturation?: number;
    /** Without frost: blur of the clear glass in its middle and at its rim, in mip levels (default 0.35 and 2.2). */
    clearBlur?: number;
    clearBlurEdge?: number;
    /** The bend at the rim, × the kit's own (default 1). */
    refraction?: number;
    /**
     * How the rim bends. `edge` (default): along the rim, as deep as the bevel. `radial`: towards
     * the centre, by 6.5% of the viewport × `refraction`, fading over half the glass (`bendCurve`
     * sets how fast, `bendDepth` how far), and the frost blurs the bent picture: the SVG card's rim.
     * `bezel`: straight in from the rim, as light bends through a rounded bezel (Glisse's glass,
     * github.com/0kzh/glisse, MIT). `bendDepth` is then the bevel's width as a share of half the
     * glass's shorter side (0–1; 1 is a dome: a lens; left out: 0.3 of the shorter side, 36px at
     * most), `refraction` how far the rim bends as a share of that width (default 2; half of it is
     * the pull at the very edge; below 0 it bends the other way), `dispersion` how far the colours
     * split (default 0.6) and `zoom` how much the middle magnifies. `bendCurve` and `magnify` are unused.
     */
    bendMode?: 'edge' | 'radial' | 'bezel';
    /** × how far in from the rim the bend reaches (default 1). */
    bendDepth?: number;
    /** How sharply the bend falls off from the rim inwards, an exponent (default 1.6; higher = tighter to the rim). */
    bendCurve?: number;
    /** Colour split at the rim (default 0.12). */
    dispersion?: number;
    /** Magnification of the middle (default 0). */
    magnify?: number;
    /** With `bendMode: 'bezel'`: how many times larger the glass shows what is behind it, about its centre (default 1). */
    zoom?: number;
    /** The frame of a frosted Card on this glass: the light on its rim, the dark line outside it, and corners that ease into the edges (default false). */
    frame?: boolean;
    /** With `bendMode: 'bezel'`: the light on the rim, 0–1 (default 0): a white line 1.2px wide, lit from the upper left and, as its echo, the lower right. */
    rimShine?: number;
    /** Light on the glass, all of it (default 1). */
    light?: number;
    /** × the rim light (default 1) and × its line's thickness (default 1). */
    rim?: number;
    rimWidth?: number;
    /** × the width of the bevel that shades the rim (default 1). */
    bevel?: number;
    /** × the fresnel glow, inner shading, top reflection and warm caustic (each default 1). */
    fresnel?: number;
    inner?: number;
    reflection?: number;
    caustic?: number;
    /** Clear glass: × what the rim mirrors of the page around it, where a colourful neighbour lights the rim that faces it (default 1, 0 = nothing). Tinted glass mirrors nothing. */
    mirror?: number;
    /** `false`: a press lights nothing in this glass, where another glass over it takes that light (GlassTabBar's lens). Default true. */
    pointerLight?: boolean;
    /** The rim light leans towards the cursor (default true). */
    cursorLight?: boolean;
    /** The drop shadow: × its strength, softness and offset (each default 1). */
    shadow?: number;
    shadowSoftness?: number;
    shadowOffset?: number;
    /** `true`: the drop shadow begins right at the glass's edge, as a card's does. By default it comes up a little way off the edge. */
    shadowFlush?: boolean;
    /** Dark glass (on a dark page): its own tint cover (in place of `tint`), tint colour (in place of black; `tintColor` still wins) and rim line. Unset values follow the rest. */
    dark?: {
        tint?: number;
        tintColor?: string;
        borderColor?: string;
        borderAlpha?: number;
        outlineColor?: string;
        outlineAlpha?: number;
    };
};
export type GlassLayerProps = {
    dir?: 'ltr' | 'rtl';
    /** @internal Tokens of the element owning this canvas. */
    glassTokens?: GlassTokenValues;
    /** Which glass (see glass-surface.tsx): `liquid`, `frosted`, `hybrid` or `clear`. Default: the nearest GlassSurfaceProvider's, else `liquid`. Only clear glass has a face of its own, and `tint`, `blur` and `optics` are then the face's own. */
    surface?: GlassSurface | 'clear';
    /** With the `frosted` and `clear` surfaces: how much of the material, its colour, and whether it answers what is behind it. */
    look?: GlassLook;
    /** The surface it takes where the glass is dark, on `frosted` and `hybrid` (default: the same one). GlassCard's `hybrid` is its own `liquid` there. */
    darkSurface?: GlassSurface;
    /** With the frosted surface: the glass stands off the page (a tab bar), and casts the deeper shadow. */
    floating?: boolean;
    /**
     * `clear`: transparent glass that bends the page behind it (default).
     * `tinted`: glass painted in the host's own CSS background colour, with light and shadow.
     */
    material?: GlassMaterial;
    /**
     * The host's `[data-glass-drop]` child as a gooey droplet: `apart` (separated; it melts in
     * while pressed) or `merged` (one body). Changing it animates the split or the merge. Default `none`.
     */
    droplet?: GlassDroplet;
    /** Clear glass: how much of the tint covers the backdrop (0 = invisible, 1 = solid; default 0.6). With neither this nor `blur`, glass over text covers as much as GlassCard does, so that its own label reads. */
    tint?: number;
    /** Clear glass: frost the backdrop with a blur of this many px, like CSS `blur()` (default 0: sharp). */
    blur?: number;
    /** Clear glass: CSS selector of the ancestor whose content is refracted (default: the page). */
    backdrop?: string;
    /** Clear glass: repaint the backdrop every frame (for animated content behind the glass). */
    live?: boolean;
    /**
     * Clear glass that travels or grows over a still page (an accordion's tiles): the picture of
     * the page is taken this many px wider on every side, and the glass keeps reading from it
     * for as long as it stays inside, instead of picturing the page again on every frame it
     * moves. Default 0: a picture the size of the glass. Glass that only travels one way takes its
     * room that way alone (`{ y: 256 }`: up and down, as a stack of tiles does): the picture is that
     * much smaller. Glass that travels sideways but keeps its width (a toast under a swipe) says
     * `fixedWidth`: its canvas then ends 8 px past the glass (14 with a `frame`), with no columns to spare beside it.
     */
    slack?: number | {
        x?: number;
        y?: number;
        fixedWidth?: boolean;
    };
    /** Clear glass: CSS selector of elements left out of what it bends (glass that moves alongside it). */
    except?: string;
    /** Listen for hover/press on this ancestor instead of the host (e.g. a whole card link). */
    trigger?: string;
    /** Turn the glass off and keep the host's CSS look. */
    disabled?: boolean;
    /** Swell on hover and grow when pressed (default). `false` keeps the glass still under the pointer. */
    swell?: boolean;
    /** With `swell={false}`: a press lights the glass as it lights a button (the engine's GLOW), this much of it (0–1), though it holds still (GlassTabBar's bar). Default 0. */
    flash?: number;
    /**
     * Change it (a counter) and the glass answers once: it swells as if hovered and pressed for a
     * moment. Meanwhile the host has `--glass-bend`, for content that
     * stretches with it (`scale: var(--glass-bend, 1)`). Nothing happens on mount, or under reduced motion.
     */
    pulse?: unknown;
    /** How long a pulse stays swollen before it lets go, in seconds (default 0.16: a nod). */
    pulseHold?: number;
    /**
     * Hold the glass and drag: it follows the pointer a little way through a rubber band (small glass
     * from where it was pressed, larger glass once the pointer is past its edge), stretches along the
     * pull and thins across it, and swings back like gel when let go. The host is moved and scaled
     * with CSS `translate` and `scale`, content included. Default `true`; `false` keeps the glass in
     * its place. Glass that does not swell (`swell={false}`) is never pulled.
     */
    pull?: boolean;
    /**
     * Shade the glass as if it were this tall, in px (default: its own height). Glass that grows
     * (GlassSearch's field opening into its results) keeps the rim, the bend and the shadow of the
     * height it has at rest.
     */
    restHeight?: number;
    /** Fine-tuning: tint colour, a rim line, frost mix, bend, light and shadow (see GlassOptics). */
    optics?: GlassOptics;
};
/**
 * Lights the glass layer of this host once, at its centre, with no press behind it: for glass
 * that has landed by itself (an item that has opened). A button takes the light of a press, a
 * surface the soft light of a choice (the engine's rule, above GLOW). Nothing where there is no glass.
 */
export declare const lightGlass: (host: Element) => void | undefined;
/**
 * Tells the glass of `host` that its owner has stretched it (a CSS `scale` of `sx` by `sy`, as
 * GlassTabBar's bar has under a pull), as the engine does for a button's pull: the glass undoes
 * the stretch on its canvas and draws it itself, so its ends stay round and it bends what really
 * lies behind it. `most`: the furthest it is ever stretched, as a share of its size; the canvas
 * keeps that room for good, so call it once (`1, 1`) before the first stretch. Call it on the
 * engine's frame (`engine.drive`), after writing the host's style.
 */
export declare const stretchGlass: (host: Element, sx: number, sy: number, most: number) => void | undefined;
/**
 * Asks for a picture of the page once things have come to rest (SETTLE): `take` runs when no
 * glass with room in its picture still moves and no other glass has just taken its own. `hold`
 * is given the timer each time one is set, and 0 once `take` has run: clear it to call the
 * picture off. (GlassPopup's surfaces ask through it too: one queue for the page.)
 */
export declare function whenSettled(hold: (timer: number) => void, take: () => void): void;
/** The CSS the glass relies on. Rendered once per page by <GlassStyles /> (React 19 dedupes it). */
export declare const GLASS_CSS = "\n[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}\n[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}\n/* Layered, so a utility class on the host (absolute, fixed) still wins over relative. */\n@layer components{:where([data-glass-host]){position:relative;isolation:isolate}}\n/* Unlayered on purpose: once the glass draws, it must beat the host's own fill utilities. */\n/* No grey flash on a tap: the glass answers the press itself. */\n[data-glass-host],[data-glass-anchor]{-webkit-tap-highlight-color:transparent}\n[data-glass-host][data-lg-filter]:not([data-glass-ready]){-webkit-backdrop-filter:var(--lg-fallback-filter);backdrop-filter:var(--lg-fallback-filter)}\n[data-glass-host][data-lg-fill]:not([data-glass-ready]){background-color:var(--lg-fallback-fill)}\n[data-glass-host][data-glass-ready]{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}\n/* Focus as an outline: the reset above clears box-shadow, focus rings included, and forced colors draws no shadows. Unlayered, so it beats a host's outline-none. */\n[data-glass-host]:focus-visible{outline:var(--lg-control-outline-width,calc(2 * var(--lg-unit,1px))) solid var(--lg-control-outline,#3291FF);outline-offset:calc(2 * var(--lg-unit,1px))}\n@keyframes glass-marquee{to{transform:translateX(var(--glass-marquee-shift,-50%))}}\n[data-glass-marquee]:dir(rtl){--glass-marquee-shift:50%}\n[data-glass-marquee]{animation:glass-marquee var(--glass-marquee-duration,5s) linear infinite}\n/* Swapped labels and icons rise from a soft blur; a check draws itself in. */\n@keyframes glass-in{from{opacity:0;filter:blur(calc(3 * var(--lg-unit,1px)));transform:translateY(calc(4 * var(--lg-unit,1px)))}}\n[data-glass-in]{animation:glass-in var(--glass-swap-time,.38s) var(--glass-swap-ease,cubic-bezier(.2,.8,.2,1)) both}\n/* What a button says changes letter by letter, each letter out of a blur and the dark (GlassSwap). */\n@keyframes glass-letter{from{opacity:0;filter:blur(calc(10 * var(--lg-unit,1px))) brightness(0)}}\n[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}\n@keyframes glass-draw{from{stroke-dashoffset:25}}\n[data-glass-draw]{stroke-dasharray:25;animation:glass-draw .42s cubic-bezier(.65,0,.35,1) .12s both}\n@keyframes glass-spin{to{transform:rotate(1turn)}}\n[data-glass-spin]{animation:glass-spin .8s linear infinite}\n[data-glass-ready] [data-glass-fallback]{visibility:hidden}\n/* A hidden fallback stops moving too. Its marquee ran on unseen, on the main thread, and made the browser work out the page's layers again on every frame of anything else on the page. */\n[data-glass-ready] [data-glass-fallback] [data-glass-marquee]{animation:none}\n/* Reduced motion keeps what is not movement: a swap fades, a spinner breathes instead of turning. */\n@keyframes glass-fade{from{opacity:0}}\n@keyframes glass-breathe{50%{opacity:.35}}\n@media (prefers-reduced-motion:reduce){[data-glass-marquee],[data-glass-draw]{animation:none}[data-glass-in],[data-glass-letter]{animation:glass-fade .15s ease-out both}[data-glass-spin]{animation:glass-breathe 1.6s ease-in-out infinite}}\n";
/**
 * What a button says or shows, changing as it does in every glass button: when it becomes
 * something else, plain text comes in letter by letter, each letter out of a blur and the dark,
 * and anything else (an icon) rises in as one piece out of a soft blur. Nothing plays for what
 * was there from the start, and until the first change the children are rendered as they are.
 * GlassButton and GlassButtonGroupItem wrap their label and their icon in it; use it for a label
 * of your own that changes inside glass.
 */
/** A component's tempo, as React state: its own `tempo`, else the page's (setGlassTempo), kept up to date. */
export declare function useGlassTempo(own?: GlassTempo): GlassTempo;
export declare function GlassSwap({ children, dir }: {
    children?: ReactNode;
    dir?: 'ltr' | 'rtl';
}): ReactNode;
/**
 * How a button changes between its icon and its word (GlassReveal): 320 ms that begin as gently
 * as they end, as the buttons of a notification centre do. (An ease-out of the same length is
 * four fifths over in its first 120 ms, and reads as a snap.) Put it on whatever else of the
 * button changes with it: its padding.
 */
export declare const GLASS_REVEAL = "duration-[320ms] ease-[cubic-bezier(0.4,0,0.6,1)] motion-reduce:transition-none";
/**
 * An icon that opens into its word, and back: the other way something changes inside a glass
 * button (GlassSwap is the first). The button grows or shrinks to what it shows (the word is
 * measured) and its far edge cuts the word; nothing slides.
 * - `keep`: the icon stays where it is and the word comes in beside it, out of nothing.
 *   `--glass-open: 1` on anything around it keeps the word shown whatever `shown` says: set it
 *   from a breakpoint, and a button has its word where there is room and shows it when asked
 *   where there is not.
 * - Otherwise the word takes the icon's place: the two lie one over the other at the button's
 *   leading edge and fade through each other, as the buttons of a notification centre do.
 * Hand it `shown` from something a GlassSwap around it does not read (state of its own, a
 * context): a GlassSwap builds what it holds anew when that is given something else, and a face
 * built anew has nothing to change from.
 */
export declare function GlassReveal({ word, shown, keep, children, dir }: {
    dir?: 'ltr' | 'rtl';
    word: ReactNode;
    shown: boolean;
    keep?: boolean;
    children?: ReactNode;
}): import("react").JSX.Element;
/**
 * Glass that CSS moves (a button that grows pushes the ones beside it) is told nothing: for as
 * long as anything under `root` moves, every glass host in it is measured at the start of the
 * engine's frame, before the glass draws, and one that changed is told (`glass-measure`), so it
 * is drawn where it is on that same frame. A quarter of a second after the last of them came to
 * rest, the measuring stops. Call it when the move begins.
 */
export declare function followGlass(root: Element): void;
/** Injects GLASS_CSS once (React 19 hoists and dedupes `<style href precedence>`). */
export declare function GlassStyles(): import("react").JSX.Element;
export declare function GlassLayer({ dir, glassTokens, material: ownMaterial, droplet, tint: ownTint, blur: ownBlur, backdrop, live, slack, except, trigger, disabled, swell, flash, pulse, pulseHold, pull, restHeight, optics: ownOptics, surface: ownSurface, darkSurface, look, floating, }: GlassLayerProps): import("react").JSX.Element;
export default GlassLayer;
