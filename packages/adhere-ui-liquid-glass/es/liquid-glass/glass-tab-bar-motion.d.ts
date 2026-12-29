import { type GlassPhysics } from "../theme/engine.js";
import type { GlassTokenValues } from "../theme/context.js";
export declare const TAB_BAR: {
    /** The selection landing on a tab, following a drag, and taking the width of its tab. */
    settle: {
        response: number;
        damping: number;
    };
    follow: {
        response: number;
        damping: number;
    };
    size: {
        response: number;
        damping: number;
    };
    /** Lifted, the lens is this much wider and taller than the resting pill (px), and magnifies by this much. */
    lift: number;
    magnify: number;
    /** Rising, and going down again; the glass clears and fades with `rise` and `fade`. */
    rise: {
        response: number;
        damping: number;
    };
    fade: {
        response: number;
        damping: number;
    };
    /** Up for this long (seconds) at the least, however short the press. */
    hang: number;
    /** Let go, the lens stays up until it is this near its tab (px). */
    near: number;
    /** The furthest a pull takes the bar (px), whichever way. */
    pull: number;
};
/** A tab's resting pill along the bar (px from the bar's left): its centre and width. */
export type TabSlot = {
    x: number;
    w: number;
    off?: boolean;
};
export type TabBarSize = {
    w: number;
    h: number;
    slots: readonly TabSlot[];
};
export type TabBarFrame = {
    /** The bar: how far it has been pulled (px) and its scale each way. */
    bar: {
        x: number;
        y: number;
        sx: number;
        sy: number;
    };
    /** The selection, in the bar's own px: its centre along the bar, its width, and how much taller than the resting pill (px) and × that it is. */
    lens: {
        x: number;
        w: number;
        grow: number;
        sy: number;
    };
    /** How far the glass is up (0–1), and its size with it. */
    magnify: number;
    up: number;
    size: number;
    moving: boolean;
};
type MotionConfig = GlassTokenValues & Pick<NonNullable<GlassPhysics['tabBar']>, 'settle' | 'follow' | 'lift' | 'hang'>;
export declare function createTabBarMotion(size: TabBarSize, selected: number, read?: () => MotionConfig): {
    readonly selected: number;
    readonly held: boolean;
    /** The tab under the pointer that holds the bar, or the chosen one. */
    readonly over: number;
    /** New measurements: at rest, the selection is simply there. */
    layout(next: TabBarSize): void;
    /** The bar is still: put everything where it rests. */
    rest(i: number): void;
    press(p: {
        x: number;
        y: number;
    }): boolean;
    move(p: {
        x: number;
        y: number;
    }): void;
    /** Let go: the selection lands on the tab under the pointer, or (`choose` false) goes back. The tab it lands on. */
    release(choose: boolean): number;
    /** Chosen from outside (a key, a controlled value): the pill slides there, and stays a pill. */
    select(i: number): void;
    step(dt: number): TabBarFrame;
};
export {};
