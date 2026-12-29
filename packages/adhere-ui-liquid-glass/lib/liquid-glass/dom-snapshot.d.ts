/** Starts a picture on `ctx` that is painted with the context this returns. `last` holds the notes of the one before, and then this one's: an array of the caller's, empty at first. */
export declare function noting(ctx: CanvasRenderingContext2D, last: unknown[]): CanvasRenderingContext2D;
/** Ends the picture `noting` started: whether it came out as the last one did. */
export declare function isSame(): boolean;
export type DomSnapshotOptions = {
    /**
     * The viewport point that lands on the context's origin, in CSS px.
     * Pass a `getBoundingClientRect()` result; only `left` and `top` are read.
     */
    origin: {
        left: number;
        top: number;
    };
    /** Visit only elements whose box intersects this viewport rectangle. */
    region?: {
        left: number;
        top: number;
        right: number;
        bottom: number;
    };
    /**
     * Fixed and sticky elements are painted only where they reach this viewport rectangle (default:
     * wherever they reach the region). For a picture taken wider than what is read from it now: what
     * is pinned to the viewport is no part of the page around, and would be left behind by a scroll.
     */
    pinnedIn?: {
        left: number;
        top: number;
        right: number;
        bottom: number;
    };
    /** Return true to leave an element and everything inside it out. */
    skip?: (element: Element) => boolean;
    /** Called when an image or an SVG that was not ready has loaded: draw again. */
    onStale?: () => void;
    /** Any string that changes when icon colours may have changed, such as the theme name. */
    cacheKey?: string;
    /**
     * Filled in by the walk, for a caller that wants to know whether its picture survives a scroll:
     * `pinned` gets every fixed or sticky element met, `touched` says one of them reaches the region,
     * and `loose` that something painted may move by itself (an animation, an inline transform, a fixed background).
     * `text` says that a line of text was painted inside `within` (a viewport rectangle).
     */
    found?: {
        pinned: Element[];
        touched: boolean;
        loose: boolean;
        text?: boolean;
        within?: {
            left: number;
            top: number;
            right: number;
            bottom: number;
        };
    };
    /** What walks before this one have read of the page, for two in a row with nothing changed between them: this one reads the rest. Never for a later draw. */
    seen?: Seen;
};
/** Elements a walk has met: their boxes and their styles. */
export type Seen = Map<Element, {
    rect: DOMRect;
    style?: CSSStyleDeclaration;
}>;
/** Whether a line of the page's text lies behind `host` (its own is left out). A walk of what is under it: ask when it has come to rest. */
export declare function textBehind(host: Element): boolean;
export declare function drawDom(ctx: CanvasRenderingContext2D, root: Element, options: DomSnapshotOptions): void;
/**
 * Paints what surrounds a box of the viewport, `reach` px past it on every side, with the box's
 * top-left on the context's origin: what a glass rim mirrors (`GlassLens.reflection`).
 */
export declare function drawAround(ctx: CanvasRenderingContext2D, root: Element, box: {
    left: number;
    top: number;
    width: number;
    height: number;
}, reach: number, options: Pick<DomSnapshotOptions, 'skip' | 'onStale' | 'seen'>): void;
