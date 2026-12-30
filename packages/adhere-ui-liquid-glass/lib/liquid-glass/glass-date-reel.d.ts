import { DateInput } from '@ui-sdk/react/date-input';
import { type ComponentProps } from 'react';
export type GlassDateReelMode = 'datetime' | 'date' | 'time';
type DateInputProps = ComponentProps<typeof DateInput>;
export type GlassDateReelProps = {
    dir?: 'ltr' | 'rtl';
    /** Which reels: date and time (default), the date alone, or the time alone. */
    mode?: GlassDateReelMode;
    /** The value, as UI SDK's Date Input takes it: `"2026-12-10T09:00"`, `"2026-12-10"` or `"09:00"`. Pass it to control the picker. */
    value?: string | null;
    /** The value it starts with when uncontrolled. Left out, the reels start at now. */
    defaultValue?: string | null;
    /** Runs once a reel has come to rest on a new entry, and on every change from the keyboard. */
    onValueChange?: DateInputProps['onValueChange'];
    /** The earliest value (ISO). Also where the year reel begins (default: 100 years back). */
    min?: string;
    /** The latest value (ISO). Also where the year reel ends (default: 20 years ahead). */
    max?: string;
    /** A 12 or 24 hour clock. Defaults to the locale's. */
    hourCycle?: 12 | 24;
    /** The language for the reels' order, month names and AM/PM. Defaults to the page's. */
    locale?: string;
    /** Dates that can't be chosen (UI SDK's matchers). Date modes only. */
    unavailable?: DateInputProps['unavailable'];
    /** Minutes between two entries of the minute reel: 1 (default), 5, 10, 15 or 30. */
    minuteStep?: 1 | 5 | 10 | 15 | 30;
    /** The reels turn in, one after another, the first time the picker is seen. Default `true`. */
    intro?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    required?: boolean;
    /** Submits the ISO value under this name. */
    name?: string;
    form?: string;
    /** UI SDK's controller (`createDateInputController()`, or `createTimeInputController()` with `mode="time"`), to set the value from elsewhere: the reels turn to it. */
    controller?: {
        setValue: (value: string | null) => boolean;
        getValue: () => string | null;
    };
    'aria-label'?: string;
    'aria-labelledby'?: string;
    /** On the picker: its width (it is as wide as its reels by default). */
    className?: string;
};
/**
 * The reels' geometry and motion, in rows (one row = `row` px). Measured on Arc UI's Date reel:
 * do not tune casually.
 *   angle   — a row turns the drum this far (radians: 20°)
 *   radius  — the drum's radius, in rows
 *   depth   — how far the eye is, in radii (the perspective that narrows a row as it turns away)
 *   fade    — a row's opacity is cos(angle)^fade
 *   drag    — px the finger moves for one row (about a row of the drum's arc at the band)
 *   friction — a flick glides on with velocity × e^(−friction·t), and lands on the entry it reaches
 *   spring  — a reel let go or stepped by a key settles on this spring
 *   set     — a value set from outside (the controller, a reset) turns the reels on this softer one
 *   stretch — past its first or last entry a reel follows the finger through rubberBand(d, limit, resistance)
 *   wheel   — px of a wheel's deltaY for one row, followed on a stiffer spring (`wheelSpring`)
 *   stagger — seconds between two reels setting off together (the way in, a value set from outside)
 *   intro   — rows each reel turns on its way in (one more for each reel after the first)
 *   reveal  — the reels' fade on their way in: its length, its curve, and how long after its start the reel turns
 */
export declare const DATE_REEL: {
    row: number;
    angle: number;
    radius: number;
    depth: number;
    fade: number;
    drag: number;
    friction: number;
    spring: {
        omega: number;
        zeta: number;
    };
    set: {
        omega: number;
        zeta: number;
    };
    stretch: {
        limit: number;
        resistance: number;
    };
    wheel: number;
    wheelSpring: {
        omega: number;
        zeta: number;
    };
    stagger: number;
    intro: number;
    reveal: {
        duration: number;
        ease: string;
        turn: number;
    };
};
export declare function GlassDateReel({ mode, dir, value, defaultValue, onValueChange, min, max, hourCycle, locale, unavailable, minuteStep, intro, controller, className, ...rest }: GlassDateReelProps): import("react").JSX.Element;
export default GlassDateReel;
