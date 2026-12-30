import type { GlassTokenValues } from "../theme/context.js";
import type { GlassDirection } from "../theme/types.js";
import { type WaveStyle } from "./glass-wave-model.js";
/**
 * The turn. Times in ms: `gather` is how long the page takes to lean in while the work runs (and
 * the least the work is given), `snap` how long the rest of the way takes once it is done (the
 * whole way: less from where the lean already is), `release` how long the page takes to let go
 * (the old page, that is: what is left of the lean goes with it once the band has crossed),
 * `run` how long the band travels, `ramp` how long it takes to come up to strength. `hold` is how
 * far in the page leans while it waits and `strike` how far in the blow takes it once the work is
 * done (1 is as far as a slide pulls the page at most; up to 2 is further in), `sink` how far what
 * was pressed goes in with the page once its sweep has begun (0: it is left as it is, the page
 * leaning in around it; 1: it shrinks towards the point as the page beside it does; a slide's pull
 * before the sweep is never touched), `beat` how long the blow waits once the work is done (ms; 0:
 * it lands at once): what was pressed shows its success in that time, its swell and its light, and
 * the blow lands as the light fades (the page takes that much longer to lean in, so it never stands
 * still), and `peek` how far
 * along its travel the band waits. The blow lands as the band leaves: a crest runs out of the
 * slide through the old page, `ripple` strong (0: none; 1: a toast's own) and `rippleRun` ms to
 * the end of the lean's field. The band: `tight` is how narrow it is (higher is narrower), `curve` how far its ends
 * trail its middle (a share of the screen's height), `alpha` its strength at the crest,
 * `brightness` its colour on a light page and `dim` on a dark one, `swell` the highlights on the
 * crest. `palette` is a + b × cos(2π(c × t + d)), a triplet each. `from` is where the band comes
 * from: a side of the screen, or `center`, a ring that opens from the place that was pressed.
 * `colors` is four colours of your own (hex) in place of the palette; `null` keeps the palette. A
 * band given colours is a front with a wake (`wake`), and reads them from the back of the wake to
 * its front: deep, vivid, light, pale. `edge` is how far in from the edges of the screen the band leaves its colour
 * where it has passed (CSS px; 0: it leaves none). `tones` is how far the colours run across the
 * band's own width and along it (round a ring), so that it shows several of them at once
 * (0: the band is the colour of where it is on the screen, as glimm's is). `soft` is how wide the
 * old page runs into the new one under a band from a side, in half-widths of the band either side
 * of its crest (0: the old page is cut along the crest; glimm's own dissolve is 1.2), and `dusk`
 * how much the rest of the page darkens while it leans in, least at the point (0 to 1; glimm's is
 * 0.09). `wake` turns a band with `colors`
 * into a front with a wake, and is how long the wake is (CSS px; 0: that band is a crest too, as
 * above, its four colours run into one another); the palette's band is a crest whatever it is.
 * `line` is how thick the pale line at the front is (CSS px) and `dots` how many specks of
 * light the wake carries (0 to 1). With a wake, `tones` is how uneven its length is, and `linger`
 * how long the colour stays on an edge: until the front is that many screens past it.
 * While the slide is pulled (`pullPage`): `drag` is how far in the page has leaned by the end of
 * the track (0 to 1; 0: it waits for the slide to end), `dragCurve` how the lean follows the thumb
 * (1: with it, higher: late, lower: early) and `dragHaze` how soft the ring around the point is
 * by then (0 to 1). `warm` is how long after `pullPage` is called what the lean and the sweep make
 * the first time is made ahead (ms; 0: as they are first needed, in the middle of the first pull).
 * `look` is what crosses the screen once the page has been struck: `wave`. (`band` is the band
 * that plays where there is no WebGL2, which all of the numbers above about a band belong to; it
 * is not offered as a look, and is kept only for a turn that is drawn as glimm's own, such as a
 * theme switch.) `wave` is the wave's own numbers, over the defaults of
 * its type (a ring for `center`, a front for a side; see glass-wave-model.ts), and `letGo` how long
 * the page takes to let go of its lean as the wave leaves (ms).
 */
type PhysicalEdge = 'top' | 'bottom' | 'left' | 'right' | 'center';
export type SweepFrom = PhysicalEdge | 'start' | 'end';
/** What crosses the screen once the page has been struck: the wave. `band` is the band that plays where there is no WebGL2, not a look to choose. */
export type SweepLook = 'wave' | 'band';
/** Any of the wave's own numbers (`glass-wave-model.ts`), over the defaults of its type. Lengths are in points: they grow with the screen. */
export type SweepWave = Partial<Omit<WaveStyle, 'type' | 'palette' | 'cornerRadius'>>;
export declare const SWEEP: {
    look: SweepLook;
    wave: SweepWave;
    letGo: number;
    from: SweepFrom;
    colors: readonly string[] | null;
    edge: number;
    tones: number;
    soft: number;
    dusk: number;
    wake: number;
    line: number;
    dots: number;
    linger: number;
    drag: number;
    dragCurve: number;
    dragHaze: number;
    warm: number;
    gather: number;
    hold: number;
    strike: number;
    sink: number;
    beat: number;
    snap: number;
    ripple: number;
    rippleRun: number;
    release: number;
    run: number;
    ramp: number;
    peek: number;
    tight: number;
    curve: number;
    alpha: number;
    brightness: number;
    dim: number;
    swell: number;
    palette: {
        a: number[];
        b: number[];
        c: number[];
        d: number[];
    };
};
export declare const SWEEP_CSS = "\nhtml[data-sweep] { view-transition-name: root !important; }\nhtml[data-sweep] [data-sweep-unnamed] { view-transition-name: none !important; }\nhtml[data-sweep] [data-glass-gather] { view-transition-name: sweep-lean !important; }\nhtml[data-sweep] [data-sweep-band] { view-transition-name: sweep-band !important; }\nhtml[data-sweep] [data-sweep-kept] { view-transition-name: sweep-keep !important; }\n@keyframes sweep-hold { from { opacity: 1; } to { opacity: 1; } }\nhtml[data-sweep]::view-transition { pointer-events: none; }\nhtml[data-sweep]::view-transition-group(*) { animation: sweep-hold 86400s linear both; }\nhtml[data-sweep]::view-transition-image-pair(*) { isolation: auto; }\nhtml[data-sweep]::view-transition-old(*),\nhtml[data-sweep]::view-transition-new(*) { animation: none; mix-blend-mode: normal; opacity: 1; }\nhtml[data-sweep]::view-transition-old(root) { z-index: 2; }\nhtml[data-sweep]::view-transition-new(root) { z-index: 1; }\nhtml[data-sweep]::view-transition-group(sweep-lean) { z-index: 2147483645; }\nhtml[data-sweep]::view-transition-group(sweep-band) { z-index: 2147483646; }\nhtml[data-sweep]::view-transition-group(sweep-keep) { z-index: 2147483647; }\nhtml[data-sweep]::view-transition-old(sweep-lean),\nhtml[data-sweep]::view-transition-old(sweep-band),\nhtml[data-sweep]::view-transition-old(sweep-keep) { display: none; }\nhtml[data-sweep]::view-transition-old(sweep-keep):only-child { display: block; }\n";
export type SweepOptions = {
    /** Direction of logical start/end for a coordinate-only transition. */
    dir?: GlassDirection;
    /** What the page leans in towards: a point of the viewport, CSS px. */
    at: {
        x: number;
        y: number;
    };
    /** The element that was pressed: it is left as it is while the page leans in around it. */
    keep?: Element;
    /**
     * What a ring (`from: 'center'`) comes out from under: the band is drawn around it, not over
     * it, and it stays in front until the ring has left it behind. Default: `keep`. `null`: nothing
     * is kept clear of the ring, and it crosses what was pressed as it crosses the page. That is for
     * glass the page shows through: kept clear, it would be a hole of the page's colour in the band.
     */
    under?: Element | null;
    /** How far the lean reaches, as `leanPage` takes it (CSS px; default: the shorter side of the screen). */
    span?: number;
    /** A line of the viewport the lean does not reach above (CSS px from its top), as `leanPage` takes it: what runs by itself up there is left alone. */
    above?: number;
    /** Where the band comes from: a side of the screen, or `center`, a ring that opens from `at`. Default: `SWEEP.from`. */
    from?: SweepFrom;
    /**
     * Four colours of your own (hex), from the back of the band's wake to its front (deep, vivid,
     * light, pale); `null` is the kit's palette. Default: `SWEEP.colors`.
     */
    colors?: readonly string[] | null;
    /**
   * Numbers of `SWEEP` for this turn alone: a turn that is not the app's usual one (a quick one,
   * a palette of its own) without touching `SWEEP`. `from` and `colors` above win over it.
   */
    tune?: Partial<typeof SWEEP>;
    /**
     * What the page waits on, as it is: the wave gathers and leaves when it settles. (Where the
     * page leans in first, after a slide's pull or under the band, it leans for as long as this
     * takes, `SWEEP.gather` ms at the least, so that the lean is seen however soon the work is done.)
     */
    work: Promise<unknown>;
    /** Turns the page. It runs inside the view transition, so what it returns is waited for (200 ms at most). */
    change: () => unknown;
};
/**
 * Turns the page behind a band. `false` when nothing plays (reduced motion, no WebGL, no view
 * transitions, a hidden page, or a sweep already on the screen): `change` is not called then.
 */
export declare function sweepPage({ at: point, keep, under, span, above, tune, work, change, ...own }: SweepOptions, tokens?: GlassTokenValues): boolean;
/**
 * What a sweep from a control is given: the point the page leans in towards, what is left as it
 * is, and how far the lean reaches. The page leans in towards where the band comes from, so that
 * the bend and the light are one thing: for a band from a side, the place on that side of the
 * screen in line with the control (the band's middle, the first of it to come, is in line with it
 * too); for a ring, the control's middle, or the far end of a slide's track, where the slide
 * ended. A ring comes out from under the control itself, or from under a slide's thumb: its track
 * has drawn in around the thumb by then, and a band kept clear of where the track was would show
 * its shape. What is left as it is, is the control, or the box around it marked
 * `data-sweep-keep`: glass reaches past its host (a held thumb's shadow falls under the track),
 * and the picture of the page, which lies over everything, would cut it off at the host's edge.
 * The lean stays under anything above the control that is marked `data-sweep-above` (a band from
 * the top is leaned towards from under it, and a ring's reach stops short of it): what runs by
 * itself up there (a marquee) would stand still in a picture, and have it taken again and again.
 * `from` is where the band will come from, when it is not `SWEEP.from`.
 */
export declare function sweepFrom(pressed: Element, from?: SweepFrom, tokens?: GlassTokenValues): Pick<SweepOptions, 'at' | 'keep' | 'under' | 'span' | 'above' | 'from'>;
/**
 * What a sweep makes the first time it plays, made ahead of it while the page is idle: the lean's
 * context, program and first picture of the page, and the wave's four programs (the band's one,
 * where the band is the look). Made as they are first needed they are made in the middle of the
 * gesture, a shader at a time, on frames in which the thumb is moving: the first pull of a slide
 * then stops twice, once as the thumb leaves and once as it arrives. `control` is what will be
 * pressed (the lean is warmed around it as `sweepFrom` gives it), `from` as `pullPage` takes it.
 * One step per idle period, so a press is never kept waiting for more than one. Returns what
 * stops it. `pullPage` calls it, `SWEEP.warm` ms after it is called itself (0: never).
 */
export declare function warmSweep(control?: Element, from?: SweepFrom, tokens?: GlassTokenValues): () => void;
/**
 * The page leans in as a slide is pulled, before its sweep: `SWEEP.drag` of the way by the end of
 * the track, back with the thumb when it is let go early. The `sweepPage` that the slide's
 * `onConfirm` calls takes the lean from where the slide left it. `slide` is the slide itself, or its input
 * (`[data-glass-value]`): how far along it is, is read from that attribute, in per cent (from the
 * `aria-valuenow` of a slide of your own with `role="slider"`). `from` is where the
 * band will come from, when it is not `SWEEP.from`. Returns what stops it. Nothing leans where no
 * sweep would play. What the lean and the sweep make the first time is made ahead, once the page
 * has been there for `SWEEP.warm` ms (see `warmSweep`): a press before that makes it as it goes.
 */
export declare function pullPage(slide: Element, from?: SweepFrom, tokens?: GlassTokenValues): () => void;
export {};
