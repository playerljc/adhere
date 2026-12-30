import { FieldError } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import { type ComponentProps, type ReactNode } from 'react';
import { type GlassMaterial, type GlassOptics } from "./glass-layer.js";
import { type GlassSurface } from "./glass-surface.js";
export type GlassInputSize = 'sm' | 'md' | 'lg';
export type GlassInputProps = {
    /** 32, 40 or 48 px tall. Default `md`. */
    size?: GlassInputSize;
    /** Inside the glass, before the text: an icon, or text such as `https://`. Not part of the value. */
    start?: ReactNode;
    /** Inside the glass, after the text (before the droplet): an icon, or text such as `.com`. */
    end?: ReactNode;
    /** A clear button that pinches off the field's end as a droplet while there is text. Default `true`. */
    clearable?: boolean;
    /** The clear button's accessible name. Defaults to the localized clear action. */
    clearLabel?: string;
    /** Shake from side to side when the value fails its check (a submit, or a Field's `invalid`); inside a Field the whole Field shakes, its label and message too. Default `true`. */
    shake?: boolean;
    /** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the field's own `bg-*` class. */
    material?: GlassMaterial;
    /** Which glass (clear): `hybrid`, the kit's own `liquid` or the milky `frosted` (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid` (`liquid` where you tint or tune the glass yourself). */
    surface?: GlassSurface;
    /** Clear glass: how much tint covers the backdrop (0–1, default 0.74, as Search's). */
    tint?: number;
    /** Clear glass: how much the backdrop is frosted, in px like CSS `blur()` (default 3.5, as Search's). */
    blur?: number;
    /** Fine-tuning of the glass (see GlassOptics). */
    optics?: GlassOptics;
    /** On the glass: its width (`w-80`, `w-full`; 288px by default) and, for tinted glass, its `bg-*`. */
    className?: string;
    /** On the native input inside. */
    inputClassName?: string;
} & Omit<ComponentProps<typeof Input>, 'className' | 'size' | 'render'>;
/**
 * The shake of a value that fails its check: these steps of `translateX` (px) in this long (ms),
 * each step on this curve (motion's easeIn). Lué Studio's numbers: do not tune them casually.
 */
export declare const INPUT_SHAKE: {
    x: number[];
    ms: number;
    ease: string;
};
/**
 * GlassInputError's pill. It comes in from `from` on a spring (motion's `bounce` and
 * `visualDuration`), stays `hideAfter` ms, and goes to `leave` in `leave.ms` on `leave.ease`
 * (motion's easeOut). Lué Studio's numbers: do not tune them casually.
 */
export declare const INPUT_ERROR: {
    from: {
        y: number;
        scale: number;
        blur: number;
    };
    spring: {
        bounce: number;
        visualDuration: number;
    };
    hideAfter: number;
    leave: {
        y: number;
        scale: number;
        blur: number;
        ms: number;
        ease: string;
    };
};
export declare function GlassInput({ size, start, end, clearable, clearLabel: ownClearLabel, shake: ownShake, material: ownMaterial, surface, tint: ownTint, blur: ownBlur, optics, className, inputClassName, controller, value, defaultValue, onValueChange, disabled, readOnly, ...rest }: GlassInputProps): import("react").JSX.Element;
export type GlassInputErrorProps = {
    /** The message. Write it in the page's language. */
    children: ReactNode;
    /** When it shows, as UI SDK's FieldError takes it: a validity flag (`'valueMissing'`, `'typeMismatch'`…), `true` for an error of your own (with the Field's `invalid`), or left out for any problem. */
    match?: ComponentProps<typeof FieldError>['match'];
    /** How long the pill stays before it goes up and out, in ms; `0` keeps it while the value is wrong. The message stays for screen readers either way. Default 2000. */
    hideAfter?: number;
    /** Called with `true` as a pill comes in and `false` as the last one starts to go, on the same frame: the pill takes no room, so this is how what is below it makes room (a button under the field moves down). */
    onShownChange?: (shown: boolean) => void;
    /** On the pill: its colours, say. */
    className?: string;
};
/**
 * The message of a GlassInput that failed its check, as a pill under the field. Put it right
 * after the GlassInput inside UI SDK's Field: it takes no room of its own (the pill floats over
 * what is below, as a tooltip does), and the Field decides when it shows.
 */
export declare function GlassInputError({ children, match, hideAfter: ownHideAfter, onShownChange, className }: GlassInputErrorProps): import("react").JSX.Element;
export default GlassInput;
