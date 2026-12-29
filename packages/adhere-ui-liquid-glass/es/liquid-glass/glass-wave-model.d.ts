export type WaveType = 'vertical' | 'horizontal' | 'center';
export type RGB = [number, number, number];
export interface Palette {
    colors: RGB[];
    /** The fringe riding ahead of the front. */
    ahead: RGB;
    /** The fringe trailing behind it. */
    behind: RGB;
}
export type PaletteName = 'colorful' | 'green' | 'ocean' | 'sunset' | 'mono';
export declare const PALETTES: Record<PaletteName, Palette>;
/** One colour, lighter ahead of the front and deeper behind it (DistortionWavePalette.single). */
export declare function singlePalette(c: RGB): Palette;
/** The surface the wave is drawn on. On a light one the wave keeps to the
    look the showcase's light components were tuned to: see `lightStyle`. */
export type Appearance = 'light' | 'dark';
/** The palettes on a light surface: the same hues less their pale tints. On
    white the pale greens and blues, and the lighter fringe riding ahead of the
    front, read as a milky ring rather than as colour, so the fringe ahead is
    the palette's own mid colour. Mono, near-white for a dark screen, is mid
    greys, lighter ahead of the front and deeper behind it. */
export declare const LIGHT_PALETTES: Record<PaletteName, Palette>;
/** One colour for a light surface: no pale tint ahead of the front. */
export declare function lightSinglePalette(c: RGB): Palette;
/** A palette's light-surface version: a built-in palette's own light one; any
    other palette as it is. */
export declare function lightPalette(p: Palette): Palette;
/** How the wave changes on a light surface. Its colour is 40% fainter (the
    front, the edges, the edge line and the glow gathering at the source); the
    lens's blur is about a third, and its trail behind the front half as long,
    since blurred dark text on white turns to a grey fog where on a dark screen
    it hardly shows. Mono has no edge line there. The shaders draw the edge line
    and the particles near-black instead of white and leave out the near-white
    core behind the front (`FrameOptions.light`). */
export declare const LIGHT: {
    colour: number;
    blur: number;
    trail: number;
};
/** The style for a light surface (see `LIGHT`), with its palette's light
    version. Applied over everything else, so a style tuned on one surface
    keeps its proportions on the other. */
export declare function lightStyle(s: WaveStyle, values?: Partial<typeof LIGHT>): WaveStyle;
export declare function hexToRgb(hex: string): RGB;
export declare function rgbToHex(c: RGB): string;
export interface WaveStyle {
    type: WaveType;
    anticipation: number;
    travel: number;
    launchGap: number;
    linger: number;
    rimFade: number;
    /** Relative speed at which a page held by a drag returns to rest. */
    returnSpeed: number;
    /** The front's travel curve, as CSS cubic-bezier(easeX1, easeY1, easeX2,
        easeY2). Left out, it is (0.22, 1, 0.36, 1). */
    easeX1?: number;
    easeY1?: number;
    easeX2?: number;
    easeY2?: number;
    pull: number;
    inhale: number;
    gatherGlow: number;
    gatherDots: number;
    amplitude: number;
    lensWidth: number;
    aberration: number;
    swell: number;
    blur: number;
    blurAhead: number;
    blurBehind: number;
    lead: number;
    tail: number;
    strength: number;
    rimWidth: number;
    rimUnevenness: number;
    rimStrength: number;
    rimSoftness: number;
    cornerRadius: number;
    rimPulse: number;
    hairlineWidth: number;
    hairlineOpacity: number;
    hairlineWhite: number;
    hairlineLinger: number;
    hairlineFade: number;
    orientation: number;
    particleCount: number;
    particleSize: number;
    particleReach: number;
    particleFlight: number;
    particleGap: number;
    particleLife: number;
    particleSpread: number;
    palette: Palette;
}
/** The tuned defaults for a type, as DistortionWaveStyle(type:). */
export declare function defaultStyle(type: WaveType): WaveStyle;
/** The page transition owns the origin, palette and clip. Only its numeric style is tunable. */
export declare function tunedWave(type: WaveType, values: Partial<Omit<WaveStyle, 'type' | 'palette' | 'cornerRadius'>>): WaveStyle;
/** Seconds for the whole of it, by when the swell has settled, the edges have
    cleared and the last dot has faded. */
export declare function duration(s: WaveStyle): number;
/** CSS cubic-bezier(), solved by halving as the Swift easing does. */
export declare function bezierEase(x1: number, y1: number, x2: number, y2: number): (x: number) => number;
export declare const smooth: (a: number, b: number, x: number) => number;
export interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
}
export interface Point {
    x: number;
    y: number;
}
export interface Front {
    ox: number;
    oy: number;
    tilt: number;
    spine: number;
    radius: number;
    moved: number;
    squash: number;
    time: number;
    energy: number;
    swell: number;
    width: number;
    height: number;
    gravity: number;
    glow: number;
    clearRadius: number;
    hairClearRadius: number;
    rim: number;
    sparkle: number;
    flying: number;
    launched: boolean;
    hasCleared: boolean;
    ring: boolean;
    sideways: boolean;
    hold: number;
}
/** A front to hand to `waveFront` as `out`, and keep for the next frame. */
export declare function newFront(): Front;
export declare const COVER_ZONE = 60;
/** Where the wave is at `progress`, 0–1 of its duration (WaveFront.init).
    Give `out` to have it filled in rather than a new front made: a frame
    loop keeps one, and leaves the collector nothing to pick up. */
export declare function waveFront(progress: number, source: Rect, width: number, height: number, style: WaveStyle, focus?: Point | null, out?: Front): Front;
/** The lumps on the edges (WaveRim.lumps): centre, length and depth of each,
    flattened, worked out once a frame. */
export declare const LUMPS = 7;
/** Fills and returns a shared buffer: read it before the next call. */
export declare function rimLumps(time: number, width: number, height: number, cornerRadius: number, pulse: number): Float32Array;
export interface Particle {
    index: number;
    column: number;
    heading: number;
    pace: number;
    drift: number;
    sway: number;
    swayRate: number;
    twinkleRate: number;
    phase: number;
    life: number;
    size: number;
    brightness: number;
    hop: number;
    hopOffset: number;
}
export declare function makeParticles(style: WaveStyle): Particle[];
/** A particle's place and opacity. */
export interface Spot {
    x: number;
    y: number;
    a: number;
}
/** A particle's place and opacity at this point of the wave. Give `out` to
    have it filled in rather than a new spot made for every particle. */
export declare function particleAt(p: Particle, front: Front, source: Rect, style: WaveStyle, out?: Spot): Spot;
export declare function oklab(c: RGB): [number, number, number];
