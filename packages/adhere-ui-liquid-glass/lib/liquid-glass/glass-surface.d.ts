import type { GlassOptics } from "./glass-layer.js";
import { type GlassTokenValues } from "../theme/context.js";
import { type GlassFaceTokens } from "../theme/engine.js";
import { type ReactNode } from 'react';
import { type GlassFace, type GlassLens, type Rgb } from "./engine.js";
export type GlassSurface = 'liquid' | 'frosted' | 'hybrid';
/** How `frosted` and `clear` glass is made, beyond its surface (GlassCard's props of the same names). */
export type GlassLook = {
    /** Frosted glass, from 0 (more of what is behind shows through, sharper) to 1 (frostier, flatter). 0.5 is the material as it is. */
    amount?: number;
    /** Coloured glass: any CSS colour. Its opacity is how strongly it colours. */
    color?: string;
    /** It answers what is behind it (glass-adapt.ts), so what sits on it stays readable. */
    adaptive?: boolean;
};
/** What a component that takes a `surface` is made of when nobody says. A bare GlassLayer is `liquid` then. */
export declare const DEFAULT_SURFACE: GlassSurface;
/** The glass of every component inside it that does not say its own. */
export declare function GlassSurfaceProvider({ surface, children }: {
    surface: GlassSurface;
    children?: ReactNode;
}): import("react").JSX.Element;
/** A component's surface: its own `surface`, the nearest provider's, or `otherwise`. */
export declare function useGlassSurface(own?: GlassSurface, otherwise?: GlassSurface): GlassSurface;
/** Lengths in CSS px, the rest shares. `lift`, `gain` and `curve` are the face's tone. */
export declare const FROSTED: {
    frost: number;
    light: {
        gamma: number;
        lift: number;
        gain: number;
        curve: number;
        saturation: number;
        shine: number;
        sheen: number;
        hairline: number;
        hairlineCap: number;
    };
    dark: {
        gamma: number;
        lift: number;
        gain: number;
        curve: number;
        saturation: number;
        shine: number;
        sheen: number;
        hairline: number;
        hairlineCap: number;
    };
    /** The drop shadow: how far down, its deviation and its strength, under a control, a panel and glass that floats. */
    shadow: {
        control: {
            y: number;
            sigma: number;
            alpha: number;
        };
        panel: {
            y: number;
            sigma: number;
            alpha: number;
        };
        floating: {
            y: number;
            sigma: number;
            alpha: number;
        };
        floatingDark: {
            y: number;
            sigma: number;
            alpha: number;
        };
    };
};
/** `clear`, where it is not `frosted`: how wide its bend is (a share of the shorter side), how far it pulls at most, how far the colours part, and its light. */
export declare const CLEAR: {
    bezel: number;
    pull: number;
    split: number;
    light: {
        shine: number;
        sheen: number;
        hairline: number;
        hairlineCap: number;
    };
    dark: {
        shine: number;
        sheen: number;
        hairline: number;
        hairlineCap: number;
    };
};
/** The labels a strong colour calls for, whatever is behind it: light ones on a dark or vivid colour, dark ones on a pale one; null for a faint colour, or one between the two. */
export declare function labelsOn(color: Rgb, alpha: number): 'light' | 'dark' | null;
/** The frame of a frosted Card, for glass with a look of its own (a Dialog, the list that opens out of a Select): the light on its rim and the line outside it. */
export declare function frameOf(dark: boolean, body?: number, faces?: {
    FROSTED: {
        frost: number;
        light: {
            gamma: number;
            lift: number;
            gain: number;
            curve: number;
            saturation: number;
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
        dark: {
            gamma: number;
            lift: number;
            gain: number;
            curve: number;
            saturation: number;
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
        /** The drop shadow: how far down, its deviation and its strength, under a control, a panel and glass that floats. */
        shadow: {
            control: {
                y: number;
                sigma: number;
                alpha: number;
            };
            panel: {
                y: number;
                sigma: number;
                alpha: number;
            };
            floating: {
                y: number;
                sigma: number;
                alpha: number;
            };
            floatingDark: {
                y: number;
                sigma: number;
                alpha: number;
            };
        };
    };
    CLEAR: {
        bezel: number;
        pull: number;
        split: number;
        light: {
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
        dark: {
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
    };
    HYBRID: {
        follow: number;
        shine: number;
        dark: {
            gain: number;
            curve: number;
        };
    };
    PANEL_DARK: {
        controls: {
            color: string;
            rgb: Rgb;
            tint: number;
        };
        liquid: {
            color: string;
            rgb: Rgb;
            tint: number;
        };
    };
}): NonNullable<GlassLens['frame']>;
/** `hybrid`, over `frosted`: how much its light follows the pointer, and how much brighter that light is. On a dark page its body stays darker over bright colour, so that white text reads there (4.5:1). */
export declare const HYBRID: {
    follow: number;
    shine: number;
    dark: {
        gain: number;
        curve: number;
    };
};
/**
 * What opens over a dark page (a menu, a popover, a toast, a dialog, an accordion) is tinted so that it
 * is the colour of the controls it opens from. It is a flat tint, not a face: this grey at this cover
 * shows a dark page as light as `hybrid`'s dark face does, and a white one dark enough for white text
 * (4.5:1). Beside `liquid` controls, whose dark tint is black, it is black.
 */
export declare const PANEL_DARK: {
    controls: {
        color: string;
        rgb: Rgb;
        tint: number;
    };
    liquid: {
        color: string;
        rgb: Rgb;
        tint: number;
    };
};
export declare function resolveFace(tokens?: GlassFaceTokens): {
    FROSTED: {
        frost: number;
        light: {
            gamma: number;
            lift: number;
            gain: number;
            curve: number;
            saturation: number;
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
        dark: {
            gamma: number;
            lift: number;
            gain: number;
            curve: number;
            saturation: number;
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
        /** The drop shadow: how far down, its deviation and its strength, under a control, a panel and glass that floats. */
        shadow: {
            control: {
                y: number;
                sigma: number;
                alpha: number;
            };
            panel: {
                y: number;
                sigma: number;
                alpha: number;
            };
            floating: {
                y: number;
                sigma: number;
                alpha: number;
            };
            floatingDark: {
                y: number;
                sigma: number;
                alpha: number;
            };
        };
    };
    CLEAR: {
        bezel: number;
        pull: number;
        split: number;
        light: {
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
        dark: {
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
    };
    HYBRID: {
        follow: number;
        shine: number;
        dark: {
            gain: number;
            curve: number;
        };
    };
    PANEL_DARK: {
        controls: {
            color: string;
            rgb: Rgb;
            tint: number;
        };
        liquid: {
            color: string;
            rgb: Rgb;
            tint: number;
        };
    };
};
/** Use one optical scale on all renderers. More specific optics take precedence over aliases. */
export declare function resolveOptics(tokens: GlassTokenValues, own?: GlassOptics): GlassOptics | undefined;
export declare function tuneFace(face: GlassFace, optics?: GlassOptics, blur?: number): void;
export type GlassPanelDark = (typeof PANEL_DARK)['controls'];
/** The dark tint of a surface that opens over the page, by the glass the controls around it are made of. */
export declare function usePanelDark(): GlassPanelDark;
/** The face of glass this large. `amount`: GlassLook.amount, on `frosted`. `floating`: it stands off the page (a tab bar), and casts the deeper shadow. */
export declare function faceOf(surface: Exclude<GlassSurface, 'liquid'> | 'clear', width: number, height: number, dark: boolean, floating?: boolean, amount?: number, faces?: {
    FROSTED: {
        frost: number;
        light: {
            gamma: number;
            lift: number;
            gain: number;
            curve: number;
            saturation: number;
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
        dark: {
            gamma: number;
            lift: number;
            gain: number;
            curve: number;
            saturation: number;
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
        /** The drop shadow: how far down, its deviation and its strength, under a control, a panel and glass that floats. */
        shadow: {
            control: {
                y: number;
                sigma: number;
                alpha: number;
            };
            panel: {
                y: number;
                sigma: number;
                alpha: number;
            };
            floating: {
                y: number;
                sigma: number;
                alpha: number;
            };
            floatingDark: {
                y: number;
                sigma: number;
                alpha: number;
            };
        };
    };
    CLEAR: {
        bezel: number;
        pull: number;
        split: number;
        light: {
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
        dark: {
            shine: number;
            sheen: number;
            hairline: number;
            hairlineCap: number;
        };
    };
    HYBRID: {
        follow: number;
        shine: number;
        dark: {
            gain: number;
            curve: number;
        };
    };
    PANEL_DARK: {
        controls: {
            color: string;
            rgb: Rgb;
            tint: number;
        };
        liquid: {
            color: string;
            rgb: Rgb;
            tint: number;
        };
    };
}): GlassFace;
