import { type CSSProperties } from 'react';
import type { GlassRem } from "../../theme/rem.js";
import type { LiquidGlassToken } from "../../theme/types.js";
import { type ControlPalette } from "./glass/tokens.js";
/** Per-component theme override; omit it to follow the page (data-theme="dark" or class="dark"). */
export type Theme = 'light' | 'dark';
/** The same palette is consumed by the canvas and the fallback DOM. */
export declare function controlTheme(tk: Partial<LiquidGlassToken> & {
    lensOptics?: {
        frostBlur?: number;
    };
    cssLength: GlassRem['cssLength'];
}, theme?: Theme, override?: ControlPalette): {
    palette: ControlPalette;
    fallback: CSSProperties;
    fill: string;
    knob: string | undefined;
    mode: "light" | "dark" | undefined;
    motion: boolean | undefined;
    light: Partial<{
        on: boolean;
        strength: number;
        strengthDark: number;
        press: number;
        size: number;
        sizeMin: number;
        sizeMax: number;
        rise: number;
        riseBounce: number;
        fade: number;
    }> | undefined;
    cursorLight: boolean;
    press: {
        omega: number;
        zeta: number;
    };
    hover: {
        x: {
            omega: number;
            zeta: number;
        };
        y: {
            omega: number;
            zeta: number;
        };
        scale: number;
    } | undefined;
};
export declare function useSyncedState<T>(value: T, onChange?: (value: T) => void): readonly [T, (next: T) => void];
export declare const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]";
export declare function useElementSize<T extends HTMLElement>(observe?: boolean): readonly [import("react").RefObject<T | null>, {
    width: number;
    height: number;
}];
