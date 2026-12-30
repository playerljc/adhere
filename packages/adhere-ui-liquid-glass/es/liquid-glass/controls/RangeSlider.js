'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Behaviour (keyboard steps, the label, screen-reader gestures, the hidden input a form
// reads) comes from UI SDK's slider; the drag is the glass's own. Needs @ui-sdk/core and
// @ui-sdk/react.
import { scrubTo } from '@ui-sdk/core/number';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { Slider, SliderThumb, SliderTrack } from '@ui-sdk/react/slider';
import { useLayoutEffect, useRef } from 'react';
import { GlassCounter } from "../glass-counter.js";
import { drawTrack, scaleOptics } from "./glass/draw.js";
import { controlOptics, pressedLens, stepSpring, saturate } from "./glass/physics.js";
import { useGlassTokens } from "../../theme/context.js";
import { useDirection } from "../../theme/direction.js";
import { useIntl } from "../../intl.js";
import { sizeSuffix } from "../../theme/formSizes.js";
import { finite } from "../../theme/engine.js";
import { useGlassCanvas } from "./glass/useGlassCanvas.js";
import { Icon } from "./Icon.js";
import { controlTheme, useElementSize, useSyncedState } from "./shared.js";
// The hero slider's design units (params.ts / engine.ts).
const TRACK = 32;
const LENS = { w: 245, h: 120 };
const REST = { w: 132, h: 68 };
const PRESS_LEAD = 22;
/** The smallest `lensScale`: a held lens as tall as the thumb at rest. Above 1 it would leave the canvas. */
const MIN_LENS = REST.h / LENS.h;
const MARGIN = { x: 80, top: 80, bottom: 220 };
export function RangeSlider({ dir, value = 50, onChange, min = 0, max = 100, step = 1, disabled = false, label: ownLabel, name, theme, color, size = 'md', startIcon = 'none', endIcon = 'none', showValue = true, restFrost: ownFrost, lensScale, refraction, dispersion, rimIntensity, magnification, motionStretch: ownStretch, motionSmoothing: ownSmoothing, pressSpeed: ownSpeed, pressBounce: ownBounce, }) {
    const Intl = useIntl();
    const label = ownLabel === undefined ? Intl.get('volume') : ownLabel;
    const tk = useGlassTokens('RangeSlider', undefined, theme);
    const view = controlTheme(tk, theme, {
        track: tk.trackColor,
        accent: color ?? tk.fillColor,
        frostCenter: tk.glassPalette?.frostCenter ?? '#ffffff',
        frostEdge: tk.glassPalette?.frostEdge ?? '#e9ebef',
    });
    const restFrost = finite(ownFrost, finite(tk.restFrost, 1, 0, 1), 0, 1);
    const motionStretch = finite(ownStretch, finite(tk.motionStretch, 3, 0, 100), 0, 100);
    const motionSmoothing = finite(ownSmoothing, finite(tk.motionSmoothing, 30, 0.1, 200), 0.1, 200);
    const pressSpeed = finite(ownSpeed, finite(tk.pressSpeed, view.press.omega, 0.1, 200), 0.1, 200);
    const pressBounce = finite(ownBounce, finite(tk.pressBounce, 1 - view.press.zeta, 0, 0.95), 0, 0.95);
    const [current, setCurrent] = useSyncedState(value, onChange);
    const [areaRef, { width: areaW }] = useElementSize();
    const { dir: effectiveDir, isRTL } = useDirection(dir, areaRef);
    const trackHeight = Math.max(1, tk.dimensions[`track${sizeSuffix[size]}`]);
    const iconSize = Math.max(tk.dimensions.minIconSize, trackHeight + tk.dimensions.iconOffset);
    const unit = tk.pixels(trackHeight) / TRACK;
    const length = Math.max(areaW / unit, 1);
    const designHeight = REST.h * trackHeight / TRACK + tk.dimensions.extraHeight;
    const areaH = tk.pixels(designHeight);
    const fraction = max > min ? saturate((current - min) / (max - min)) : 0;
    const sim = useRef({ value: { x: fraction, v: 0 }, press: { x: 0, v: 0 }, stretch: 0, pressed: false });
    // One pointer at a time (a second finger changes nothing). `before`: the value the press found, put back if the browser takes the touch for a scroll before it has moved the thumb.
    const drag = useRef(null);
    useLayoutEffect(() => {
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
    const scale = finite(lensScale, finite(tk.lensScale, 1, MIN_LENS, 1), MIN_LENS, 1);
    const base = controlOptics(tk);
    const full = {
        ...base,
        refraction: finite(refraction, finite(tk.refraction, base.refraction, 0, 500), 0, 500),
        dispersion: finite(dispersion, finite(tk.dispersion, base.dispersion, 0, 4), 0, 4),
        rimIntensity: finite(rimIntensity, finite(tk.rimIntensity, base.rimIntensity, 0, 10), 0, 10),
        magnification: finite(magnification, finite(tk.magnification, base.magnification, -0.95, 4), -0.95, 4),
    };
    // At 1 nothing is scaled: the lens and its optics are the ones the slider has always had.
    const optics = scale === 1 ? full : scaleOptics(full, scale);
    const held = scale === 1 ? LENS : { w: LENS.w * scale, h: LENS.h * scale };
    const glassCenter = () => {
        const s = sim.current;
        const lens = pressedLens(s.press.x, REST, held, restFrost, optics);
        const pc = saturate(s.press.x);
        const inset = lens.hx * (1 - 0.44 * pc);
        // The plain CSS thumb has no springs: it stands where the value is.
        if (failed)
            return { lens, x: Math.min(length - REST.w / 2, Math.max(REST.w / 2, fraction * length)) };
        return { lens, x: Math.min(length - inset, Math.max(inset, s.value.x * length - PRESS_LEAD * scale * pc)) };
    };
    const { canvasRef, failed } = useGlassCanvas({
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
            const moving = stepSpring(s.value, fraction, Math.max(motionSmoothing, 0.01), 1, dt);
            // Velocity-driven squash & stretch
            const speed = s.value.v * length;
            const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch));
            s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18);
            const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce));
            const pressing = stepSpring(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt);
            return moving || pressing || Math.abs(s.stretch) > 1e-4;
        },
        draw(bg, _fg, tokens, _theme, paint = (painter, values) => void painter(bg, values)) {
            const s = sim.current;
            paint(drawTrack, {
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
        const raw = min + saturate(f) * (max - min);
        setCurrent(scrubTo(raw, { min, max, step }).value);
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
    return (_jsxs(Field, { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, "data-theme": view.mode, className: "flex w-full max-w-md flex-col gap-2", children: [(label || showValue) && (_jsxs("div", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "flex items-center justify-between px-1 text-[13px] font-medium", style: { color: view.palette.textMuted }, children: [_jsx(FieldLabel, { "data-adhere-liquid-glass": '', ...tk.attributes, className: "text-neutral-900 dark:text-white", style: { color: view.palette.text }, children: label }), showValue && _jsx(GlassCounter, { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, value: current, format: { maximumFractionDigits: 20 }, follow: true, className: view.palette.textMuted ? '' : 'text-neutral-500' })] })), _jsxs(Slider, { "data-adhere-liquid-glass": '', ...tk.attributes, disabled: disabled, value: current, onValueChange: (next) => setCurrent(next), min: min, max: max, step: step, largeStep: (max - min) / 10, name: name, className: "flex items-center gap-4 text-neutral-500 data-disabled:opacity-40", style: { color: view.palette.textMuted }, children: [startIcon !== 'none' && _jsx(Icon, { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, name: startIcon, size: iconSize, className: "relative z-10" }), _jsxs(SliderTrack, { "data-adhere-liquid-glass": '', ...tk.attributes, ref: areaRef, onPointerDown: onPointerDown, onPointerMove: onPointerMove, onPointerUp: onPointerUp, onPointerCancel: onPointerUp, className: "relative flex-1 cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]", style: { height: tk.cssLength(designHeight), cursor: disabled ? 'not-allowed' : undefined, outlineColor: tk.controlOutline ?? tk.colorPrimary, outlineWidth: tk.cssLength(tk.controlOutlineWidth) }, children: [_jsx("canvas", { "data-adhere-liquid-glass": '', ...tk.attributes, ref: canvasRef, "aria-hidden": "true", className: "pointer-events-none absolute", style: {
                                    left: -MARGIN.x * unit,
                                    top: areaH / 2 - MARGIN.top * unit,
                                    width: areaW + MARGIN.x * 2 * unit,
                                    height: (MARGIN.top + MARGIN.bottom) * unit,
                                    visibility: failed ? 'hidden' : undefined,
                                } }), failed && (_jsxs("span", { "data-adhere-liquid-glass": '', ...tk.attributes, "aria-hidden": "true", className: "pointer-events-none absolute inset-0", children: [_jsx("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[#c6c5c9] dark:bg-[#34353b]", style: { height: TRACK * unit, backgroundColor: view.palette.track }, children: _jsx("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "absolute inset-y-0 rounded-full", style: { insetInlineStart: 0, width: `${fraction * 100}%`, background: view.fill } }) }), _jsx("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "absolute top-1/2 rounded-full border border-black/10 bg-white", style: { ...view.fallback, insetInlineStart: `clamp(${(REST.w * unit) / 2}px, ${fraction * 100}%, calc(100% - ${(REST.w * unit) / 2}px))`, translate: isRTL ? '50% -50%' : '-50% -50%', width: REST.w * unit, height: REST.h * unit, background: view.knob } })] })), _jsx(SliderThumb, { "data-adhere-liquid-glass": '', ...tk.attributes, className: "pointer-events-none size-px" })] }), endIcon !== 'none' && _jsx(Icon, { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, name: endIcon, size: iconSize, className: "relative z-10" })] })] }));
}
export default RangeSlider;
