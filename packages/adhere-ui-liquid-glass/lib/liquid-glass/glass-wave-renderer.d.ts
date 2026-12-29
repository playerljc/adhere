import { type Front, type WaveStyle } from "./glass-wave-model.js";
export interface DotBuffer {
    data: Float32Array;
    count: number;
}
export interface RendererOptions {
    /** Draw over a page: the canvas stays clear wherever the wave leaves the
        pixels alone, so the DOM underneath shows through. Default false. */
    alpha?: boolean;
}
/** Which of the two screens a picture is for. */
export type ScreenSlot = 'content' | 'revealed';
export interface FrameOptions {
    /** The least share of every pixel the canvas owns, 0–1. At 1 the canvas is
        the whole picture; at 0 it covers only what the wave changes. Defaults
        to 1 for an opaque renderer and 0 for one over a page. */
    floor?: number;
    /** Scales the lens and the blur, 0–1 — to ease them in when a screen
        arrives after the wave has started. Default 1. */
    gain?: number;
    /** Circular corners, as CSS draws them, rather than an iOS screen's
        continuous ones. Default false. */
    round?: boolean;
    /** One screen on both sides of the wave, whatever was given for the
        revealed one. Default false. */
    same?: boolean;
    /** Drawn on a light surface: the edge line and the particles near-black
        rather than white, and no near-white core behind the front. Pair it with
        `lightStyle`. Default false. */
    light?: boolean;
    /** Ours: how far behind the front the canvas lets go of the revealed screen, in points (the
        page under it is that screen already). Default 0: it keeps all of it. */
    release?: number;
}
export declare class WaveRenderer {
    private canvas;
    private gl;
    private quad;
    private dots;
    private main;
    private blur;
    private copy;
    private dot;
    private beside;
    private screens;
    private blank;
    private sizePt;
    private farBlur;
    private field;
    private dotsSize;
    private pal;
    private palKey;
    private ahead;
    private behind;
    private alpha;
    readonly ok: boolean;
    constructor(canvas: HTMLCanvasElement, options?: RendererOptions);
    /** Ours: the programs have compiled, beside the page, or the browser cannot say so without
        waiting for them. */
    get compiled(): boolean;
    /** Ours: waits for the programs, and throws if one of them could not be made. To be called before
        the first screen is given. */
    check(): void;
    /** True once the browser has taken the context away; make a new renderer
        on the canvas when `webglcontextrestored` fires. */
    get lost(): boolean;
    /** The largest picture a screen can hold, per side, in pixels. */
    get maxTextureSize(): number;
    /** Whether a screen has been given for this slot. */
    has(which: ScreenSlot): boolean;
    private texture;
    private target;
    private drop;
    private quadDraw;
    /** A blurred copy of `sharp` into `into` (made, or remade at a new size):
        downsampled so the kernel stays short, then blurred along x and y.
        `sigmaPt` is the blur radius in points. */
    private blurred;
    /** A scratch target per size, kept for the next blur: the two a screen needs, near and far (ours:
        a page whose window is resized would keep a pair for every size it has had). */
    private scratches;
    private scratch;
    /** A screen — any picture WebGL can read, drawn at the backing resolution —
        with its blurred copies. `widthPt` × `heightPt` is the wave's area.
  
        With only the content given, both sides of the wave show it, as both
        sides of the app's wave show the same morphing view; give the revealed
        screen too and the wave carries one into the other. Called again while
        a screen changes: the textures are refilled in place. */
    setScreen(source: TexImageSource, widthPt: number, heightPt: number, blurPt: number, which?: ScreenSlot): void;
    /** The wave's area in points, where no screen has said it: a renderer
        over a page can draw the colour alone. */
    setSize(widthPt: number, heightPt: number): void;
    /** Lets a screen go: the revealed one, to go back to one screen on both
        sides, or the content, to draw the colour alone. */
    clearScreen(which: ScreenSlot): void;
    private dropScreen;
    /** Writes `source` over part of a screen, its top left corner at pixel
        (x, y): a part of the element that changes while the wave is out, such
        as a canvas animating under it. Call `reblur` once the frame's patches
        are in, so the blurred copies carry them too. */
    patchScreen(which: ScreenSlot, source: TexImageSource, x: number, y: number): void;
    /** Remakes a screen's blurred copies from its sharp one, after patches. */
    reblur(which: ScreenSlot): void;
    /** Remake the far copies when the style's blur radius moves. */
    setBlur(blurPt: number): void;
    /** Empties the canvas: over a page, the page alone shows. */
    clear(): void;
    /** A single clear texel, bound where a screen is missing. */
    private blankTexture;
    /** One frame. `front` null draws the content at rest — or, over a page,
        nothing: the page is the picture.
  
        Without a content screen an opaque renderer has nothing to draw; one
        over a page draws the colour, the rim and the dots alone. */
    render(front: Front | null, style: WaveStyle, lumps: Float32Array, dots: DotBuffer | null, options?: FrameOptions): void;
    /** Draws a frame nobody sees. A driver puts off the last of the work on a
        program until it first draws with it, and that would otherwise land in
        the first frame of the first wave. Call it with the screens in, at
        rest: the canvas is left clear. */
    prime(front: Front, style: WaveStyle, lumps: Float32Array, dots: DotBuffer | null, options?: FrameOptions): void;
    dispose(): void;
}
