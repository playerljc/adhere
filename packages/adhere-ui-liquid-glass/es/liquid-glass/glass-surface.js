'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useGlassTokens } from "../theme/context.js";
import { tune, finite } from "../theme/engine.js";
import { createContext, useContext } from 'react';
import { clamp, lerp } from "./engine.js";
/** What a component that takes a `surface` is made of when nobody says. A bare GlassLayer is `liquid` then. */
export const DEFAULT_SURFACE = 'hybrid';
const SurfaceContext = createContext(null);
/** The glass of every component inside it that does not say its own. */
export function GlassSurfaceProvider({ surface, children }) {
    return _jsx(SurfaceContext.Provider, { value: surface, children: children });
}
/** A component's surface: its own `surface`, the nearest provider's, or `otherwise`. */
export function useGlassSurface(own, otherwise) {
    const around = useContext(SurfaceContext);
    const theme = useGlassTokens('GlassLayer');
    return own ?? around ?? otherwise ?? theme.glassSurface ?? 'liquid';
}
/** Lengths in CSS px, the rest shares. `lift`, `gain` and `curve` are the face's tone. */
export const FROSTED = {
    frost: 10,
    light: { gamma: 1.4, lift: 128 / 255, gain: 0.55, curve: 0.06, saturation: 1.2, shine: 0.198, sheen: 0.099, hairline: 0.38, hairlineCap: 0.3 },
    dark: { gamma: 0.8, lift: 30 / 255, gain: 0.83, curve: 0.405, saturation: 1.3, shine: 0.275, sheen: 0.0825, hairline: 0.46, hairlineCap: 0 },
    /** The drop shadow: how far down, its deviation and its strength, under a control, a panel and glass that floats. */
    shadow: {
        control: { y: 7, sigma: 2.2, alpha: 0.012 },
        panel: { y: 8, sigma: 12, alpha: 0.06 },
        floating: { y: 8, sigma: 24, alpha: 0.12 },
        floatingDark: { y: 8, sigma: 24, alpha: 0.18 },
    },
};
/** `clear`, where it is not `frosted`: how wide its bend is (a share of the shorter side), how far it pulls at most, how far the colours part, and its light. */
export const CLEAR = { bezel: 0.36, pull: 1.3, split: 0.22, light: { shine: 0.165, sheen: 0.099, hairline: 0.34, hairlineCap: 0.3 }, dark: { shine: 0.22, sheen: 0.0825, hairline: 0.34, hairlineCap: 0 } };
/** The labels a strong colour calls for, whatever is behind it: light ones on a dark or vivid colour, dark ones on a pale one; null for a faint colour, or one between the two. */
export function labelsOn(color, alpha) {
    if (alpha < 0.45)
        return null;
    const luma = 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
    return luma < 0.52 ? 'light' : luma > 0.78 ? 'dark' : null;
}
/** The frame of a frosted Card, for glass with a look of its own (a Dialog, the list that opens out of a Select): the light on its rim and the line outside it. */
export function frameOf(dark, body = 1, faces = defaultFaces) {
    const { FROSTED } = faces;
    const { shine, sheen, hairline, hairlineCap } = dark ? FROSTED.dark : FROSTED.light;
    return { shine, sheen, hairline, hairlineCap, body };
}
/** `hybrid`, over `frosted`: how much its light follows the pointer, and how much brighter that light is. On a dark page its body stays darker over bright colour, so that white text reads there (4.5:1). */
export const HYBRID = { follow: 1, shine: 1.5, dark: { gain: 0.62, curve: 0.34 } };
/**
 * What opens over a dark page (a menu, a popover, a toast, a dialog, an accordion) is tinted so that it
 * is the colour of the controls it opens from. It is a flat tint, not a face: this grey at this cover
 * shows a dark page as light as `hybrid`'s dark face does, and a white one dark enough for white text
 * (4.5:1). Beside `liquid` controls, whose dark tint is black, it is black.
 */
export const PANEL_DARK = {
    controls: { color: '#333333', rgb: [0.2, 0.2, 0.2], tint: 0.7 },
    liquid: { color: '#000000', rgb: [0, 0, 0], tint: 0.6 },
};
const defaultFaces = { FROSTED, CLEAR, HYBRID, PANEL_DARK };
export function resolveFace(tokens) {
    if (!tokens)
        return defaultFaces;
    const panel = tune(PANEL_DARK, tokens.panelDark);
    for (const key of ['controls', 'liquid']) {
        const override = tokens.panelDark?.[key];
        if (!override)
            continue;
        const rgb = override.rgb;
        const hex = override.color?.match(/^#([0-9a-f]{6})$/i)?.[1];
        if (rgb || hex) {
            const color = [0, 1, 2].map(i => rgb
                ? finite(rgb[i], PANEL_DARK[key].rgb[i], 0, 1)
                : parseInt(hex.slice(i * 2, i * 2 + 2), 16) / 255);
            panel[key] = { ...panel[key], rgb: color, color: override.color ?? `rgb(${color.map(v => Math.round(v * 255)).join(',')})` };
        }
    }
    return {
        FROSTED: tune(FROSTED, tokens.frosted, { y: [-512, 512], saturation: [0, 10], lift: [0, 1] }),
        CLEAR: tune(CLEAR, tokens.clear, { bezel: [0.001, 1], split: [0, 10] }),
        HYBRID: tune(HYBRID, tokens.hybrid, { follow: [0, 1] }),
        PANEL_DARK: panel,
    };
}
/** Use one optical scale on all renderers. More specific optics take precedence over aliases. */
export function resolveOptics(tokens, own) {
    const { glassRefraction, glassDispersion, glassShadow, glassTintColor, glassSaturation, optics } = tokens;
    if (!own && !optics && glassRefraction == null && glassDispersion == null && glassShadow == null && !glassTintColor && glassSaturation == null)
        return;
    const factor = (own?.bendMode ?? optics?.bendMode) === 'bezel' ? 2 : 1;
    const result = {
        tintColor: glassTintColor,
        refraction: glassRefraction == null ? undefined : factor * glassRefraction,
        dispersion: glassDispersion,
        shadow: glassShadow,
        saturation: glassSaturation,
        ...optics,
        ...own,
        dark: own?.dark || optics?.dark ? { ...optics?.dark, ...own?.dark } : undefined,
    };
    for (const [key, val] of Object.entries(result)) {
        if (typeof val !== 'number')
            continue;
        const name = key;
        if (!Number.isFinite(val)) {
            delete result[name];
            continue;
        }
        const min = key === 'refraction' && result.bendMode === 'bezel' ? -8 : key === 'zoom' ? 0.1 : 0;
        const max = /Alpha$|^frostMix$/.test(key) ? 1 : /Width$/.test(key) ? 128 : 12;
        Object.assign(result, { [key]: clamp(val, min, max) });
    }
    if (result.dark) {
        for (const key of ['tint', 'borderAlpha', 'outlineAlpha']) {
            const value = result.dark[key];
            if (value !== undefined) {
                if (Number.isFinite(value))
                    result.dark[key] = clamp(value);
                else
                    delete result.dark[key];
            }
        }
    }
    return result;
}
export function tuneFace(face, optics, blur) {
    if (blur !== undefined)
        face.frost = finite(blur, face.frost ?? FROSTED.frost, 0, 128);
    if (optics?.saturation != null)
        face.saturation = optics.saturation;
    if (optics?.refraction != null)
        face.pull *= Math.max(0, optics.refraction);
    if (optics?.dispersion != null)
        face.split = optics.dispersion;
    if (optics?.shadow != null || optics?.shadowSoftness != null || optics?.shadowOffset != null) {
        const { sigma, y, alpha } = face.shadow;
        face.shadow = {
            sigma: clamp(sigma * (optics.shadowSoftness ?? 1), 0.01, 128),
            y: y * (optics.shadowOffset ?? 1),
            alpha: clamp(alpha * (optics.shadow ?? 1)),
        };
    }
}
/** The dark tint of a surface that opens over the page, by the glass the controls around it are made of. */
export function usePanelDark() {
    const theme = useGlassTokens('GlassLayer');
    const { PANEL_DARK } = resolveFace(theme.glassFace);
    return useGlassSurface(undefined, theme.glassSurface ?? DEFAULT_SURFACE) === 'liquid' ? PANEL_DARK.liquid : PANEL_DARK.controls;
}
/** The face of glass this large. `amount`: GlassLook.amount, on `frosted`. `floating`: it stands off the page (a tab bar), and casts the deeper shadow. */
export function faceOf(surface, width, height, dark, floating = false, amount = 0.5, faces = defaultFaces) {
    const { FROSTED, CLEAR, HYBRID } = faces;
    const tone = dark ? FROSTED.dark : FROSTED.light;
    const shorter = Math.max(1, Math.min(width, height));
    const panel = clamp((shorter - 64) / 96);
    const { control, panel: wide, floating: high, floatingDark } = FROSTED.shadow;
    const hybrid = surface === 'hybrid';
    const bare = surface === 'clear';
    // More or less of the material than it has as it is: its frost, its lift on a light page, its range and its saturation.
    const more = surface === 'frosted' ? clamp(amount) - 0.5 : 0;
    const range = 1 - (dark ? 0.3 : 0.5) * more;
    const made = !more ? tone : { ...tone, lift: dark ? tone.lift : clamp(tone.lift * (1 + 0.5 * more)), gain: tone.gain * range, curve: tone.curve * range, saturation: tone.saturation * (1 - 0.4 * more) };
    return {
        ...made,
        ...(more ? { frost: FROSTED.frost * (1 + 0.8 * more) } : undefined),
        ...(bare ? { frost: 0, lift: 0, gain: 1, curve: 0, saturation: 1, split: CLEAR.split } : undefined),
        ...(hybrid && dark ? HYBRID.dark : undefined),
        shine: tone.shine * (hybrid ? HYBRID.shine : 1),
        ...(bare ? (dark ? CLEAR.dark : CLEAR.light) : undefined),
        dark,
        follow: hybrid && !dark ? HYBRID.follow : undefined,
        // On a dark page the light is the kit's own, and the face draws no line around itself.
        ...(hybrid && dark ? { kitLight: 0.6, hairline: 0 } : undefined),
        bezel: Math.min(20, shorter * (bare ? CLEAR.bezel : 0.25)),
        pull: Math.min(bare ? CLEAR.pull : 1, 120 / shorter),
        shadow: floating
            ? dark
                ? floatingDark
                : high
            : { y: lerp(control.y, wide.y, panel), sigma: lerp(control.sigma, wide.sigma, panel), alpha: lerp(control.alpha, wide.alpha, panel) },
    };
}
