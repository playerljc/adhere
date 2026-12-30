'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.focusRing = void 0;
exports.controlTheme = controlTheme;
exports.useSyncedState = useSyncedState;
exports.useElementSize = useElementSize;
const react_1 = require("react");
const engine_1 = require("../../theme/engine");
const physics_1 = require("./glass/physics");
const tokens_1 = require("./glass/tokens");
/** The same palette is consumed by the canvas and the fallback DOM. */
function controlTheme(tk, theme, override = {}) {
    const palette = {
        surface: tk.colorBgBase,
        text: tk.colorText,
        textMuted: tk.colorTextSecondary,
        accent: tk.colorPrimary,
        check: tk.colorTextLightSolid,
    };
    for (const layer of [tk.glassPalette, override]) {
        if (!layer)
            continue;
        for (const key of Object.keys(layer)) {
            const color = typeof layer[key] === 'string' ? layer[key].trim() : undefined;
            if (!color || palette[key] === color)
                continue;
            // Missing local custom properties fall back to the previous theme layer, in CSS and on canvas.
            palette[key] = palette[key] && /^var\(\s*--[\w-]+\s*\)$/.test(color)
                ? `${color.slice(0, -1)}, ${palette[key]})` : color;
        }
    }
    const accent = palette.accent ?? tokens_1.glassTokens.light.accent;
    const { springs, layer } = tk.glassPhysics ?? {};
    const blur = tk.lensOptics?.frostBlur ?? tk.glassBlur;
    const fallback = {
        borderWidth: tk.cssLength(tk.lineWidth),
        borderStyle: tk.lineType,
        borderColor: tk.colorBorder,
        backdropFilter: blur === undefined ? undefined : `blur(${tk.cssLength(`${(0, engine_1.finite)(blur, 0, 0, 128)}px`)})`,
    };
    // An explicitly supplied solid fill wins over the inherited palette gradient.
    if (override.accent)
        palette.accentDeep = undefined;
    return {
        palette,
        fallback,
        fill: palette.accentDeep ? `linear-gradient(${accent}, ${palette.accentDeep})` : accent,
        knob: tk.glassPalette?.frostEdge && palette.frostEdge !== palette.frostCenter
            ? `radial-gradient(${palette.frostCenter}, ${palette.frostEdge})` : palette.frostCenter,
        mode: theme ?? tk.mode,
        motion: tk.motion,
        light: tk.optics?.pointerLight === false ? { on: false } : tk.glassPhysics?.light,
        cursorLight: tk.optics?.cursorLight ?? true,
        press: (0, engine_1.tune)(physics_1.PRESS, springs?.press),
        // The original controls only light up on hover. Swell is opt-in.
        hover: springs?.hoverX || springs?.hoverY || layer?.hoverScale !== undefined
            ? {
                x: (0, engine_1.tune)(physics_1.HOVER_X, springs?.hoverX),
                y: (0, engine_1.tune)(physics_1.HOVER_Y, springs?.hoverY),
                scale: (0, engine_1.finite)(layer?.hoverScale, 1.04, 0.9, 1.1),
            }
            : undefined,
    };
}
// Mirrors a prop into local state so a component stays interactive on the
// canvas without a handler, yet still follows the prop when it changes.
function useSyncedState(value, onChange) {
    const [state, setState] = (0, react_1.useState)(value);
    (0, react_1.useEffect)(() => setState(value), [value]);
    const update = (next) => {
        setState(next);
        onChange?.(next);
    };
    return [state, update];
}
exports.focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]';
// Tracks an element's border-box size (0 × 0 until mounted).
function useElementSize(observe = true) {
    const ref = (0, react_1.useRef)(null);
    const [size, setSize] = (0, react_1.useState)({ width: 0, height: 0 });
    (0, react_1.useEffect)(() => {
        const el = ref.current;
        if (!el || !observe)
            return;
        const update = () => setSize({ width: el.offsetWidth, height: el.offsetHeight });
        update();
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => observer.disconnect();
    }, [observe]);
    return [ref, size];
}
