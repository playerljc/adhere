/**
 * A number whose digits roll to their new value, each on a drum of 0-9: "Spinning counter" of
 * Jakub Antalik's Transitions.dev (https://transitions.dev/detail.html?t=spinning-counter).
 * Not glass: no engine and no picture of the page. The look, the roll, the landing and every
 * number in REEL are that page's, taken as they stand (`look`, `place`, `wave` and the landing
 * are its functions, line for line): a digit that changes turns through the numbers up to its
 * target, 130 ms a number, each column 90 ms after the one before it; the neighbours pass
 * smaller, dimmer and blurred; and the target pulls back (0.94), springs past its place (1.03)
 * and settles in 740 ms. A digit that does not change stays still.
 *
 * What is ours, because this one is fed by a page (a slider being dragged) and not by its own
 * button:
 * - the page's own reads its numbers from CSS custom properties on :root; here they are REEL,
 *   and the lengths that are in em are worked out from the font size of the number itself;
 * - a number that changes while a drum is still turning does not start again from rest: the
 *   drum goes on from where it is, at the roll's mean speed (one number in `stepDur`), and
 *   lands when the value stops. The page's own builds its drums anew and jumps;
 * - `follow`: the drum turns the way the value went, up for a larger number and down for a
 *   smaller one. The page's own always turns one way, so one step down is nine numbers round:
 *   right for a counter, wrong under a thumb;
 * - the number is formatted with Intl.NumberFormat (`locales`, `format`), is on the page before
 *   any script has run, and is read out as one text.
 * Under reduced motion the new number is simply there.
 */
export declare const REEL: {
    /** Milliseconds a drum takes for one number. */
    stepDur: number;
    /** Milliseconds between one column starting and the next. */
    stagger: number;
    ease: readonly [0.35, -0.02, 0.43, 1];
    /** The neighbours of the digit in the middle: how small, how far (em), how dim. */
    sideScale: number;
    sideOffset: number;
    sideOpacity: number;
    /** The digit in the middle while the drum turns: its size and its blur (em). */
    centerScale: number;
    centerBlur: number;
    /** The target pulling back before it lands: how long, how small, how far up (em). */
    anticDur: number;
    anticScale: number;
    anticLift: number;
    /** The spring it lands on, and how far past its size it goes. */
    landDur: number;
    landPeak: number;
};
export type GlassCounterProps = {
    dir?: 'ltr' | 'rtl';
    value: number;
    /** The drum turns the way the value went (a slider). Without it, always onward (a counter). */
    follow?: boolean;
    /** As Intl.NumberFormat takes them. */
    locales?: Intl.LocalesArgument;
    format?: Intl.NumberFormatOptions;
    className?: string;
};
export declare function GlassCounter({ value, follow, locales, format, className, dir }: GlassCounterProps): import("react").JSX.Element;
export default GlassCounter;
