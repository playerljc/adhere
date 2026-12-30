'use client';
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// Behaviour (role, keyboard, the hidden input a form reads) comes from UI SDK's checkbox.
// Needs @ui-sdk/core and @ui-sdk/react.
import { Checkbox as CheckboxControl } from '@ui-sdk/react/checkbox';
import { useId, useRef } from 'react';
import { roundRect, scaleOptics } from "./glass/draw.js";
import { controlOptics, pressedLens, saturate, stepSpring } from "./glass/physics.js";
import { useGlassTokens } from "../../theme/context.js";
import { useDirection } from "../../theme/direction.js";
import { useIntl } from "../../intl.js";
import { sizeSuffix } from "../../theme/formSizes.js";
import { finite, tune } from "../../theme/engine.js";
import { glassTokens } from "./glass/tokens.js";
import { useGlassCanvas } from "./glass/useGlassCanvas.js";
import { controlTheme, focusRing, useElementSize, useSyncedState } from "./shared.js";
// A 100-unit glass cap over a recessed box.
const BOX = 100;
const MARGIN = { x: 40, top: 40, bottom: 120 };
// The cap overhangs the box and bends it at rest too, so the glass always reads as glass.
const CAP = 1.2;
const REST_BEND = 0.55;
/** Recessed box, accent fill, then the mark — all beneath the glass. */
function drawBox(bg, { x, y, box, r, p, tokens, drawMark }) {
    roundRect(bg, x, y, box, box, r);
    bg.fillStyle = tokens.well;
    bg.fill();
    if (p > 0) {
        bg.save();
        bg.globalAlpha = p;
        roundRect(bg, x, y, box, box, r);
        bg.fillStyle = tokens.accent;
        bg.fill();
        drawMark(bg, p, x + box / 2, y + box / 2, box, tokens);
        bg.restore();
    }
    return [x, y, x + box, y + box];
}
/** Shared by Checkbox and RadioGroup: a glass cap over a recessed box whose mark draws beneath it. */
export function useGlassCap({ box, radius, on, pressed, swell, color, theme, drawMark, mark, }) {
    const tk = useGlassTokens('Checkbox', undefined, theme);
    const view = controlTheme(tk, theme, { accent: color ?? tk.checkedBg, check: tk.checkColor });
    const press = tune(view.press, tk.pressSpring);
    const scaled = scaleOptics(controlOptics(tk), (BOX * CAP * swell) / 120);
    const o = { ...scaled,
        restRefraction: tk.lensOptics?.restRefraction === undefined ? scaled.refraction * REST_BEND : scaled.restRefraction,
        cornerRadius: tk.lensOptics?.cornerRadius === undefined ? radius * CAP * swell : scaled.cornerRadius,
    };
    const unit = box / BOX;
    const sim = useRef({ fill: { x: on ? 1 : 0, v: 0 }, press: { x: 0, v: 0 } });
    const size = { width: (BOX + MARGIN.x * 2) * unit, height: (BOX + MARGIN.top + MARGIN.bottom) * unit };
    const { canvasRef, failed } = useGlassCanvas({
        ...view,
        ...size,
        unit,
        step(dt, reduced) {
            const s = sim.current;
            if (reduced) {
                const changed = s.fill.x !== Number(on) || s.press.x !== Number(pressed());
                s.fill = { x: on ? 1 : 0, v: 0 };
                s.press = { x: pressed() ? 1 : 0, v: 0 };
                return changed;
            }
            const a = stepSpring(s.fill, on ? 1 : 0, 18, 1, dt);
            const b = stepSpring(s.press, pressed() ? 1 : 0, press.omega, press.zeta, dt);
            return a || b;
        },
        draw(bg, _fg, tokens, _theme, paint = (painter, values) => void painter(bg, values)) {
            const s = sim.current;
            paint(drawBox, { x: MARGIN.x * unit, y: MARGIN.top * unit, box, r: (radius / BOX) * box, p: saturate(s.fill.x), tokens, drawMark });
            const lens = pressedLens(s.press.x, { w: BOX * CAP, h: BOX * CAP }, { w: BOX * CAP * swell, h: BOX * CAP * swell }, 0, o);
            if (tk.lensOptics?.cornerRadius === undefined)
                lens.radius = radius * (lens.hy / (BOX / 2));
            return { ...lens, x: MARGIN.x + BOX / 2, y: MARGIN.top + BOX / 2, stretchX: 1, stretchY: 1, shiftX: 0 };
        },
    });
    const canvas = (_jsxs(_Fragment, { children: [_jsx("canvas", { "data-adhere-liquid-glass": '', ...tk.attributes, ref: canvasRef, "aria-hidden": "true", className: "pointer-events-none absolute", style: { left: -MARGIN.x * unit, top: -MARGIN.top * unit, ...size, visibility: failed ? 'hidden' : undefined } }), failed && (_jsx("span", { "data-adhere-liquid-glass": '', ...tk.attributes, "aria-hidden": "true", className: `pointer-events-none absolute inset-0 border ${on ? 'border-transparent' : 'border-black/45 dark:border-white/45'}`, style: { ...view.fallback, borderRadius: (radius / BOX) * box, backgroundColor: on ? (view.palette.accent ?? glassTokens.light.accent) : view.palette.well, borderColor: on ? undefined : tk.colorBorder }, children: on && mark }))] }));
    return canvas;
}
/** The check: its stroke draws itself in as the fill arrives. */
const drawCheck = (ctx, progress, cx, cy, b, tokens) => {
    if (progress <= 0.02)
        return;
    const pts = [
        [-0.27, 0.02],
        [-0.08, 0.2],
        [0.29, -0.2],
    ].map(([px, py]) => [cx + px * b, cy + py * b]);
    const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    const l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
    ctx.save();
    ctx.strokeStyle = tokens.check;
    ctx.lineWidth = b * 0.13;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([l1 + l2, l1 + l2]);
    ctx.lineDashOffset = (l1 + l2) * (1 - progress);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.stroke();
    ctx.restore();
};
export function Checkbox({ dir, checked = true, onChange, label: ownLabel, description, theme, color, shape = 'rounded', size, disabled = false, name, swell, }) {
    const Intl = useIntl();
    const label = ownLabel === undefined ? Intl.get('remember_this_device') : ownLabel;
    const tk = useGlassTokens('Checkbox', undefined, theme);
    const id = useId();
    const [on, setOn] = useSyncedState(checked, onChange);
    // Measure relative lengths on the actual checkbox, including root font-size changes.
    const length = size ? tk.dimensions[`box${sizeSuffix[size]}`] : tk.boxSize ?? tk.dimensions.boxMD;
    const relative = typeof length === 'string' && length.endsWith('rem');
    const [boxRef, { width }] = useElementSize(relative);
    const { dir: effectiveDir } = useDirection(dir, boxRef);
    const px = finite(typeof length === 'string' ? parseFloat(length) : length, tk.dimensions.boxMD, 1, 256);
    const box = relative ? width || tk.dimensions.boxMD : tk.pixels(px);
    const cssBox = relative ? `clamp(1px, ${length}, 256px)` : tk.cssLength(px);
    const pressedRef = useRef(false);
    const canvas = useGlassCap({
        box,
        radius: shape === 'circle' ? BOX / 2 : 30,
        on,
        pressed: () => !disabled && pressedRef.current,
        swell: finite(swell, finite(tk.swell, 1.18, 1, 1.4), 1, 1.4),
        color,
        theme,
        drawMark: drawCheck,
        mark: (_jsx("svg", { "data-adhere-liquid-glass": '', ...tk.attributes, viewBox: "0 0 100 100", fill: "none", stroke: tk.checkColor ?? tk.glassPalette?.check ?? tk.colorTextLightSolid ?? '#fff', strokeWidth: "13", strokeLinecap: "round", strokeLinejoin: "round", className: "absolute -inset-px", children: _jsx("path", { d: "M23 52 42 70 79 30" }) })),
    });
    return (_jsxs("div", { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, "data-theme": theme ?? tk.mode, className: "inline-flex items-start gap-3", children: [_jsx(CheckboxControl, { "data-adhere-liquid-glass": '', ...tk.attributes, ref: boxRef, id: id, checked: on, onCheckedChange: (next) => setOn(next === true), disabled: disabled, name: name, onPointerDown: () => (pressedRef.current = true), onPointerUp: () => (pressedRef.current = false), onPointerLeave: () => (pressedRef.current = false), onPointerCancel: () => (pressedRef.current = false), className: `relative shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`, style: { width: cssBox, height: cssBox, borderRadius: shape === 'circle' ? box / 2 : box * 0.3, outlineColor: tk.controlOutline ?? tk.colorPrimary, outlineWidth: tk.cssLength(tk.controlOutlineWidth) }, children: canvas }), label && (_jsxs("label", { "data-adhere-liquid-glass": '', ...tk.attributes, htmlFor: id, className: "relative flex cursor-pointer flex-col justify-center select-none", style: { minHeight: cssBox }, children: [_jsx("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "text-[13px] leading-5 font-medium text-neutral-900 dark:text-white", style: { color: tk.glassPalette?.text ?? tk.colorText }, children: label }), description && _jsx("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "text-[12px] text-neutral-500", style: { color: tk.glassPalette?.textMuted ?? tk.colorTextSecondary }, children: description })] }))] }));
}
export default Checkbox;
