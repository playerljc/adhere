'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PANEL_DARK = exports.HYBRID = exports.CLEAR = exports.FROSTED = exports.DEFAULT_SURFACE = void 0;
exports.GlassSurfaceProvider = GlassSurfaceProvider;
exports.useGlassSurface = useGlassSurface;
exports.labelsOn = labelsOn;
exports.frameOf = frameOf;
exports.resolveFace = resolveFace;
exports.resolveOptics = resolveOptics;
exports.tuneFace = tuneFace;
exports.usePanelDark = usePanelDark;
exports.faceOf = faceOf;
const jsx_runtime_1 = require("react/jsx-runtime");
const context_1 = require("../theme/context");
const engine_1 = require("../theme/engine");
const react_1 = require("react");
const engine_2 = require("./engine");
/** What a component that takes a `surface` is made of when nobody says. A bare GlassLayer is `liquid` then. */
exports.DEFAULT_SURFACE = 'hybrid';
const SurfaceContext = (0, react_1.createContext)(null);
/** The glass of every component inside it that does not say its own. */
function GlassSurfaceProvider({ surface, children }) {
    return (0, jsx_runtime_1.jsx)(SurfaceContext.Provider, { value: surface, children: children });
}
/** A component's surface: its own `surface`, the nearest provider's, or `otherwise`. */
function useGlassSurface(own, otherwise) {
    const around = (0, react_1.useContext)(SurfaceContext);
    const theme = (0, context_1.useGlassTokens)('GlassLayer');
    return own ?? around ?? otherwise ?? theme.glassSurface ?? 'liquid';
}
/** Lengths in CSS px, the rest shares. `lift`, `gain` and `curve` are the face's tone. */
exports.FROSTED = {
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
exports.CLEAR = { bezel: 0.36, pull: 1.3, split: 0.22, light: { shine: 0.165, sheen: 0.099, hairline: 0.34, hairlineCap: 0.3 }, dark: { shine: 0.22, sheen: 0.0825, hairline: 0.34, hairlineCap: 0 } };
/** The labels a strong colour calls for, whatever is behind it: light ones on a dark or vivid colour, dark ones on a pale one; null for a faint colour, or one between the two. */
function labelsOn(color, alpha) {
    if (alpha < 0.45)
        return null;
    const luma = 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
    return luma < 0.52 ? 'light' : luma > 0.78 ? 'dark' : null;
}
/** The frame of a frosted Card, for glass with a look of its own (a Dialog, the list that opens out of a Select): the light on its rim and the line outside it. */
function frameOf(dark, body = 1, faces = defaultFaces) {
    const { FROSTED } = faces;
    const { shine, sheen, hairline, hairlineCap } = dark ? FROSTED.dark : FROSTED.light;
    return { shine, sheen, hairline, hairlineCap, body };
}
/** `hybrid`, over `frosted`: how much its light follows the pointer, and how much brighter that light is. On a dark page its body stays darker over bright colour, so that white text reads there (4.5:1). */
exports.HYBRID = { follow: 1, shine: 1.5, dark: { gain: 0.62, curve: 0.34 } };
/**
 * What opens over a dark page (a menu, a popover, a toast, a dialog, an accordion) is tinted so that it
 * is the colour of the controls it opens from. It is a flat tint, not a face: this grey at this cover
 * shows a dark page as light as `hybrid`'s dark face does, and a white one dark enough for white text
 * (4.5:1). Beside `liquid` controls, whose dark tint is black, it is black.
 */
exports.PANEL_DARK = {
    controls: { color: '#333333', rgb: [0.2, 0.2, 0.2], tint: 0.7 },
    liquid: { color: '#000000', rgb: [0, 0, 0], tint: 0.6 },
};
const defaultFaces = { FROSTED: exports.FROSTED, CLEAR: exports.CLEAR, HYBRID: exports.HYBRID, PANEL_DARK: exports.PANEL_DARK };
function resolveFace(tokens) {
    if (!tokens)
        return defaultFaces;
    const panel = (0, engine_1.tune)(exports.PANEL_DARK, tokens.panelDark);
    for (const key of ['controls', 'liquid']) {
        const override = tokens.panelDark?.[key];
        if (!override)
            continue;
        const rgb = override.rgb;
        const hex = override.color?.match(/^#([0-9a-f]{6})$/i)?.[1];
        if (rgb || hex) {
            const color = [0, 1, 2].map(i => rgb
                ? (0, engine_1.finite)(rgb[i], exports.PANEL_DARK[key].rgb[i], 0, 1)
                : parseInt(hex.slice(i * 2, i * 2 + 2), 16) / 255);
            panel[key] = { ...panel[key], rgb: color, color: override.color ?? `rgb(${color.map(v => Math.round(v * 255)).join(',')})` };
        }
    }
    return {
        FROSTED: (0, engine_1.tune)(exports.FROSTED, tokens.frosted, { y: [-512, 512], saturation: [0, 10], lift: [0, 1] }),
        CLEAR: (0, engine_1.tune)(exports.CLEAR, tokens.clear, { bezel: [0.001, 1], split: [0, 10] }),
        HYBRID: (0, engine_1.tune)(exports.HYBRID, tokens.hybrid, { follow: [0, 1] }),
        PANEL_DARK: panel,
    };
}
/** Use one optical scale on all renderers. More specific optics take precedence over aliases. */
function resolveOptics(tokens, own) {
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
        Object.assign(result, { [key]: (0, engine_2.clamp)(val, min, max) });
    }
    if (result.dark) {
        for (const key of ['tint', 'borderAlpha', 'outlineAlpha']) {
            const value = result.dark[key];
            if (value !== undefined) {
                if (Number.isFinite(value))
                    result.dark[key] = (0, engine_2.clamp)(value);
                else
                    delete result.dark[key];
            }
        }
    }
    return result;
}
function tuneFace(face, optics, blur) {
    if (blur !== undefined)
        face.frost = (0, engine_1.finite)(blur, face.frost ?? exports.FROSTED.frost, 0, 128);
    if (optics?.saturation != null)
        face.saturation = optics.saturation;
    if (optics?.refraction != null)
        face.pull *= Math.max(0, optics.refraction);
    if (optics?.dispersion != null)
        face.split = optics.dispersion;
    if (optics?.shadow != null || optics?.shadowSoftness != null || optics?.shadowOffset != null) {
        const { sigma, y, alpha } = face.shadow;
        face.shadow = {
            sigma: (0, engine_2.clamp)(sigma * (optics.shadowSoftness ?? 1), 0.01, 128),
            y: y * (optics.shadowOffset ?? 1),
            alpha: (0, engine_2.clamp)(alpha * (optics.shadow ?? 1)),
        };
    }
}
/** The dark tint of a surface that opens over the page, by the glass the controls around it are made of. */
function usePanelDark() {
    const theme = (0, context_1.useGlassTokens)('GlassLayer');
    const { PANEL_DARK } = resolveFace(theme.glassFace);
    return useGlassSurface(undefined, theme.glassSurface ?? exports.DEFAULT_SURFACE) === 'liquid' ? PANEL_DARK.liquid : PANEL_DARK.controls;
}
/** The face of glass this large. `amount`: GlassLook.amount, on `frosted`. `floating`: it stands off the page (a tab bar), and casts the deeper shadow. */
function faceOf(surface, width, height, dark, floating = false, amount = 0.5, faces = defaultFaces) {
    const { FROSTED, CLEAR, HYBRID } = faces;
    const tone = dark ? FROSTED.dark : FROSTED.light;
    const shorter = Math.max(1, Math.min(width, height));
    const panel = (0, engine_2.clamp)((shorter - 64) / 96);
    const { control, panel: wide, floating: high, floatingDark } = FROSTED.shadow;
    const hybrid = surface === 'hybrid';
    const bare = surface === 'clear';
    // More or less of the material than it has as it is: its frost, its lift on a light page, its range and its saturation.
    const more = surface === 'frosted' ? (0, engine_2.clamp)(amount) - 0.5 : 0;
    const range = 1 - (dark ? 0.3 : 0.5) * more;
    const made = !more ? tone : { ...tone, lift: dark ? tone.lift : (0, engine_2.clamp)(tone.lift * (1 + 0.5 * more)), gain: tone.gain * range, curve: tone.curve * range, saturation: tone.saturation * (1 - 0.4 * more) };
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
            : { y: (0, engine_2.lerp)(control.y, wide.y, panel), sigma: (0, engine_2.lerp)(control.sigma, wide.sigma, panel), alpha: (0, engine_2.lerp)(control.alpha, wide.alpha, panel) },
    };
}
