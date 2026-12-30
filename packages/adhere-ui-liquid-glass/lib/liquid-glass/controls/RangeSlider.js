'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RangeSlider = RangeSlider;
const jsx_runtime_1 = require("react/jsx-runtime");
// Behaviour (keyboard steps, the label, screen-reader gestures, the hidden input a form
// reads) comes from UI SDK's slider; the drag is the glass's own. Needs @ui-sdk/core and
// @ui-sdk/react.
const number_1 = require("@ui-sdk/core/number");
const field_1 = require("@ui-sdk/react/field");
const slider_1 = require("@ui-sdk/react/slider");
const react_1 = require("react");
const glass_counter_1 = require("../glass-counter");
const draw_1 = require("./glass/draw");
const physics_1 = require("./glass/physics");
const context_1 = require("../../theme/context");
const direction_1 = require("../../theme/direction");
const intl_1 = require("../../intl");
const formSizes_1 = require("../../theme/formSizes");
const engine_1 = require("../../theme/engine");
const useGlassCanvas_1 = require("./glass/useGlassCanvas");
const Icon_1 = require("./Icon");
const shared_1 = require("./shared");
// The hero slider's design units (params.ts / engine.ts).
const TRACK = 32;
const LENS = { w: 245, h: 120 };
const REST = { w: 132, h: 68 };
const PRESS_LEAD = 22;
/** The smallest `lensScale`: a held lens as tall as the thumb at rest. Above 1 it would leave the canvas. */
const MIN_LENS = REST.h / LENS.h;
const MARGIN = { x: 80, top: 80, bottom: 220 };
function RangeSlider({ dir, value = 50, onChange, min = 0, max = 100, step = 1, disabled = false, label: ownLabel, name, theme, color, size = 'md', startIcon = 'none', endIcon = 'none', showValue = true, restFrost: ownFrost, lensScale, refraction, dispersion, rimIntensity, magnification, motionStretch: ownStretch, motionSmoothing: ownSmoothing, pressSpeed: ownSpeed, pressBounce: ownBounce, }) {
    const Intl = (0, intl_1.useIntl)();
    const label = ownLabel === undefined ? Intl.get('volume') : ownLabel;
    const tk = (0, context_1.useGlassTokens)('RangeSlider', undefined, theme);
    const view = (0, shared_1.controlTheme)(tk, theme, {
        track: tk.trackColor,
        accent: color ?? tk.fillColor,
        frostCenter: tk.glassPalette?.frostCenter ?? '#ffffff',
        frostEdge: tk.glassPalette?.frostEdge ?? '#e9ebef',
    });
    const restFrost = (0, engine_1.finite)(ownFrost, (0, engine_1.finite)(tk.restFrost, 1, 0, 1), 0, 1);
    const motionStretch = (0, engine_1.finite)(ownStretch, (0, engine_1.finite)(tk.motionStretch, 3, 0, 100), 0, 100);
    const motionSmoothing = (0, engine_1.finite)(ownSmoothing, (0, engine_1.finite)(tk.motionSmoothing, 30, 0.1, 200), 0.1, 200);
    const pressSpeed = (0, engine_1.finite)(ownSpeed, (0, engine_1.finite)(tk.pressSpeed, view.press.omega, 0.1, 200), 0.1, 200);
    const pressBounce = (0, engine_1.finite)(ownBounce, (0, engine_1.finite)(tk.pressBounce, 1 - view.press.zeta, 0, 0.95), 0, 0.95);
    const [current, setCurrent] = (0, shared_1.useSyncedState)(value, onChange);
    const [areaRef, { width: areaW }] = (0, shared_1.useElementSize)();
    const { dir: effectiveDir, isRTL } = (0, direction_1.useDirection)(dir, areaRef);
    const trackHeight = Math.max(1, tk.dimensions[`track${formSizes_1.sizeSuffix[size]}`]);
    const iconSize = Math.max(tk.dimensions.minIconSize, trackHeight + tk.dimensions.iconOffset);
    const unit = tk.pixels(trackHeight) / TRACK;
    const length = Math.max(areaW / unit, 1);
    const designHeight = REST.h * trackHeight / TRACK + tk.dimensions.extraHeight;
    const areaH = tk.pixels(designHeight);
    const fraction = max > min ? (0, physics_1.saturate)((current - min) / (max - min)) : 0;
    const sim = (0, react_1.useRef)({ value: { x: fraction, v: 0 }, press: { x: 0, v: 0 }, stretch: 0, pressed: false });
    // One pointer at a time (a second finger changes nothing). `before`: the value the press found, put back if the browser takes the touch for a scroll before it has moved the thumb.
    const drag = (0, react_1.useRef)(null);
    (0, react_1.useLayoutEffect)(() => {
        const active = drag.current;
        if (!active)
            return;
        const track = areaRef.current;
        if (track?.hasPointerCapture(active.id))
            track.releasePointerCapture(active.id);
        drag.current = null;
        sim.current.pressed = false;
        sim.current.value.v = 0;
        sim.current.stretch = 0;
    }, [isRTL, areaRef]);
    const scale = (0, engine_1.finite)(lensScale, (0, engine_1.finite)(tk.lensScale, 1, MIN_LENS, 1), MIN_LENS, 1);
    const base = (0, physics_1.controlOptics)(tk);
    const full = {
        ...base,
        refraction: (0, engine_1.finite)(refraction, (0, engine_1.finite)(tk.refraction, base.refraction, 0, 500), 0, 500),
        dispersion: (0, engine_1.finite)(dispersion, (0, engine_1.finite)(tk.dispersion, base.dispersion, 0, 4), 0, 4),
        rimIntensity: (0, engine_1.finite)(rimIntensity, (0, engine_1.finite)(tk.rimIntensity, base.rimIntensity, 0, 10), 0, 10),
        magnification: (0, engine_1.finite)(magnification, (0, engine_1.finite)(tk.magnification, base.magnification, -0.95, 4), -0.95, 4),
    };
    // At 1 nothing is scaled: the lens and its optics are the ones the slider has always had.
    const optics = scale === 1 ? full : (0, draw_1.scaleOptics)(full, scale);
    const held = scale === 1 ? LENS : { w: LENS.w * scale, h: LENS.h * scale };
    const glassCenter = () => {
        const s = sim.current;
        const lens = (0, physics_1.pressedLens)(s.press.x, REST, held, restFrost, optics);
        const pc = (0, physics_1.saturate)(s.press.x);
        const inset = lens.hx * (1 - 0.44 * pc);
        // The plain CSS thumb has no springs: it stands where the value is.
        if (failed)
            return { lens, x: Math.min(length - REST.w / 2, Math.max(REST.w / 2, fraction * length)) };
        return { lens, x: Math.min(length - inset, Math.max(inset, s.value.x * length - PRESS_LEAD * scale * pc)) };
    };
    const { canvasRef, failed } = (0, useGlassCanvas_1.useGlassCanvas)({
        ...view,
        width: areaW + MARGIN.x * 2 * unit,
        height: (MARGIN.top + MARGIN.bottom) * unit,
        unit,
        step(dt, reduced) {
            const s = sim.current;
            const pressTarget = s.pressed ? 1 : 0;
            if (reduced) {
                const changed = s.value.x !== fraction || s.press.x !== pressTarget || s.stretch !== 0;
                s.value = { x: fraction, v: 0 };
                s.press = { x: pressTarget, v: 0 };
                s.stretch = 0;
                return changed;
            }
            const moving = (0, physics_1.stepSpring)(s.value, fraction, Math.max(motionSmoothing, 0.01), 1, dt);
            // Velocity-driven squash & stretch
            const speed = s.value.v * length;
            const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch));
            s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18);
            const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce));
            const pressing = (0, physics_1.stepSpring)(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt);
            return moving || pressing || Math.abs(s.stretch) > 1e-4;
        },
        draw(bg, _fg, tokens, _theme, paint = (painter, values) => void painter(bg, values)) {
            const s = sim.current;
            paint(draw_1.drawTrack, {
                x: MARGIN.x * unit,
                y: MARGIN.top * unit,
                length: areaW,
                height: TRACK * unit,
                fillLength: s.value.x * length * unit,
                rtl: isRTL,
                track: tokens.track,
                accent: tokens.accent,
                accentDeep: view.palette.accentDeep ? tokens.accentDeep : undefined,
            });
            const { lens, x } = glassCenter();
            return {
                ...lens,
                x: MARGIN.x + (isRTL ? length - x : x),
                y: MARGIN.top,
                stretchX: 1 + Math.abs(s.stretch),
                stretchY: 1 - Math.abs(s.stretch) * 0.45,
                shiftX: s.stretch * (isRTL ? 60 : -60),
            };
        },
    });
    const setFraction = (f) => {
        const raw = min + (0, physics_1.saturate)(f) * (max - min);
        setCurrent((0, number_1.scrubTo)(raw, { min, max, step }).value);
    };
    const localX = (e) => {
        const box = e.currentTarget.getBoundingClientRect();
        return isRTL ? box.right - e.clientX : e.clientX - box.left;
    };
    const onPointerDown = (e) => {
        if (disabled || !areaW || e.button !== 0 || drag.current)
            return;
        e.currentTarget.setPointerCapture(e.pointerId);
        sim.current.pressed = true;
        const x = localX(e);
        const { lens, x: gx } = glassCenter();
        let start = fraction;
        // Clicked the track rather than the glass: jump there, then drag relative to it.
        if (Math.abs(x / unit - gx) > lens.hx + 8) {
            start = x / areaW;
            setFraction(start);
        }
        drag.current = { id: e.pointerId, startX: x, startFraction: start, before: current, moved: false };
        e.preventDefault();
    };
    const onPointerMove = (e) => {
        const d = drag.current;
        if (disabled || !areaW || !d || e.pointerId !== d.id)
            return;
        const dx = localX(e) - d.startX;
        if (Math.abs(dx) > 3)
            d.moved = true;
        setFraction(d.startFraction + dx / areaW);
    };
    const onPointerUp = (e) => {
        const d = drag.current;
        if (d && e.pointerId !== d.id)
            return;
        // A touch the page took for a scroll leaves the value as it found it.
        if (!disabled && d && e.type === 'pointercancel' && !d.moved)
            setCurrent(d.before);
        drag.current = null;
        sim.current.pressed = false;
    };
    return ((0, jsx_runtime_1.jsxs)(field_1.Field, { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, "data-theme": view.mode, className: "flex w-full max-w-md flex-col gap-2", children: [(label || showValue) && ((0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "flex items-center justify-between px-1 text-[13px] font-medium", style: { color: view.palette.textMuted }, children: [(0, jsx_runtime_1.jsx)(field_1.FieldLabel, { "data-adhere-liquid-glass": '', ...tk.attributes, className: "text-neutral-900 dark:text-white", style: { color: view.palette.text }, children: label }), showValue && (0, jsx_runtime_1.jsx)(glass_counter_1.GlassCounter, { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, value: current, format: { maximumFractionDigits: 20 }, follow: true, className: view.palette.textMuted ? '' : 'text-neutral-500' })] })), (0, jsx_runtime_1.jsxs)(slider_1.Slider, { "data-adhere-liquid-glass": '', ...tk.attributes, disabled: disabled, value: current, onValueChange: (next) => setCurrent(next), min: min, max: max, step: step, largeStep: (max - min) / 10, name: name, className: "flex items-center gap-4 text-neutral-500 data-disabled:opacity-40", style: { color: view.palette.textMuted }, children: [startIcon !== 'none' && (0, jsx_runtime_1.jsx)(Icon_1.Icon, { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, name: startIcon, size: iconSize, className: "relative z-10" }), (0, jsx_runtime_1.jsxs)(slider_1.SliderTrack, { "data-adhere-liquid-glass": '', ...tk.attributes, ref: areaRef, onPointerDown: onPointerDown, onPointerMove: onPointerMove, onPointerUp: onPointerUp, onPointerCancel: onPointerUp, className: "relative flex-1 cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]", style: { height: tk.cssLength(designHeight), cursor: disabled ? 'not-allowed' : undefined, outlineColor: tk.controlOutline ?? tk.colorPrimary, outlineWidth: tk.cssLength(tk.controlOutlineWidth) }, children: [(0, jsx_runtime_1.jsx)("canvas", { "data-adhere-liquid-glass": '', ...tk.attributes, ref: canvasRef, "aria-hidden": "true", className: "pointer-events-none absolute", style: {
                                    left: -MARGIN.x * unit,
                                    top: areaH / 2 - MARGIN.top * unit,
                                    width: areaW + MARGIN.x * 2 * unit,
                                    height: (MARGIN.top + MARGIN.bottom) * unit,
                                    visibility: failed ? 'hidden' : undefined,
                                } }), failed && ((0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, "aria-hidden": "true", className: "pointer-events-none absolute inset-0", children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[#c6c5c9] dark:bg-[#34353b]", style: { height: TRACK * unit, backgroundColor: view.palette.track }, children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "absolute inset-y-0 rounded-full", style: { insetInlineStart: 0, width: `${fraction * 100}%`, background: view.fill } }) }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "absolute top-1/2 rounded-full border border-black/10 bg-white", style: { ...view.fallback, insetInlineStart: `clamp(${(REST.w * unit) / 2}px, ${fraction * 100}%, calc(100% - ${(REST.w * unit) / 2}px))`, translate: isRTL ? '50% -50%' : '-50% -50%', width: REST.w * unit, height: REST.h * unit, background: view.knob } })] })), (0, jsx_runtime_1.jsx)(slider_1.SliderThumb, { "data-adhere-liquid-glass": '', ...tk.attributes, className: "pointer-events-none size-px" })] }), endIcon !== 'none' && (0, jsx_runtime_1.jsx)(Icon_1.Icon, { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, name: endIcon, size: iconSize, className: "relative z-10" })] })] }));
}
exports.default = RangeSlider;
