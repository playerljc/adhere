'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Switch = Switch;
const jsx_runtime_1 = require("react/jsx-runtime");
// Behaviour (role, keyboard, the hidden input a form reads) comes from UI SDK's switch.
// Needs @ui-sdk/core and @ui-sdk/react.
const switch_1 = require("@ui-sdk/react/switch");
const react_1 = require("react");
const draw_1 = require("./glass/draw");
const physics_1 = require("./glass/physics");
const context_1 = require("../../theme/context");
const direction_1 = require("../../theme/direction");
const intl_1 = require("../../intl");
const formSizes_1 = require("../../theme/formSizes");
const engine_1 = require("../../theme/engine");
const useGlassCanvas_1 = require("./glass/useGlassCanvas");
const shared_1 = require("./shared");
// Design units: a 60-unit-tall track with a 51-unit frosted knob (iOS proportions).
const TRACK = { w: 137, h: 60 };
const KNOB = { w: 81, h: 51 };
const PAD = (TRACK.h - KNOB.h) / 2;
const MARGIN = { x: 60, top: 50, bottom: 130 };
/** A flick: let go while the knob still moves at least `speed` px per ms (over the last `window` ms), and it goes the way it was flicked. */
const FLICK = { speed: 0.11, window: 80 };
function Switch({ dir, checked = false, onChange, label: ownLabel, description, theme, color, size = 'md', labelSide = 'end', disabled = false, name, lensScale: ownScale, refraction, knobBounce, }) {
    const Intl = (0, intl_1.useIntl)();
    const controlRef = (0, react_1.useRef)(null);
    const { dir: effectiveDir, isRTL } = (0, direction_1.useDirection)(dir, controlRef);
    const labelFirst = labelSide === 'start' || labelSide === (isRTL ? 'right' : 'left');
    const label = ownLabel === undefined ? Intl.get('notifications') : ownLabel;
    const tk = (0, context_1.useGlassTokens)('Switch', undefined, theme);
    const view = (0, shared_1.controlTheme)(tk, theme, {
        track: tk.trackColor,
        accent: color ?? tk.checkedColor,
        frostCenter: tk.knobColor ?? tk.glassPalette?.frostCenter ?? '#ffffff',
        frostEdge: tk.knobColor ?? tk.glassPalette?.frostEdge ?? '#e9ebef',
    });
    const lensScale = (0, engine_1.finite)(ownScale, (0, engine_1.finite)(tk.lensScale, 1.55, 0.5, 2), 0.5, 2);
    const full = (0, physics_1.controlOptics)(tk, 26);
    const optics = {
        ...(0, draw_1.scaleOptics)(full, (KNOB.h * lensScale) / 120),
        refraction: (0, engine_1.finite)(refraction, (0, engine_1.finite)(tk.refraction, full.refraction, 0, 500), 0, 500),
        cornerRadius: tk.lensOptics?.cornerRadius === undefined ? 999 : full.cornerRadius,
    };
    const slide = (0, engine_1.tune)({ omega: 15, zeta: 0.7 }, tk.glassPhysics?.springs?.slide);
    const follow = (0, engine_1.tune)({ omega: 40, zeta: 1 }, tk.glassPhysics?.springs?.drag);
    const damping = 1 - (0, engine_1.finite)(knobBounce, (0, engine_1.finite)(tk.knobBounce, 1 - slide.zeta, 0, 0.95), 0, 0.95);
    const transitionDuration = tk.motion === false ? '0ms' : tk.motionDurationMid;
    const id = (0, react_1.useId)();
    const [on, setOn] = (0, shared_1.useSyncedState)(checked, onChange);
    const designHeight = Math.max(1, tk.dimensions[`height${formSizes_1.sizeSuffix[size]}`]);
    const unit = tk.pixels(designHeight) / TRACK.h;
    const w = TRACK.w * unit;
    const h = TRACK.h * unit;
    const travel = TRACK.w - KNOB.w - PAD * 2;
    const sim = (0, react_1.useRef)({
        pos: { x: on ? 1 : 0, v: 0 },
        press: { x: 0, v: 0 },
        pressed: false,
        dragPos: null,
    });
    // One pointer at a time (a second finger changes nothing), and where it has been lately: a flick toggles whatever the knob's place.
    const drag = (0, react_1.useRef)(null);
    const pointerToggled = (0, react_1.useRef)(false);
    (0, react_1.useLayoutEffect)(() => {
        const active = drag.current;
        if (!active)
            return;
        const button = controlRef.current;
        if (button?.hasPointerCapture(active.id))
            button.releasePointerCapture(active.id);
        drag.current = null;
        // Ignore any trailing click from a press begun in the previous direction.
        pointerToggled.current = true;
        const s = sim.current;
        s.pressed = false;
        s.dragPos = null;
        s.pos = { x: on ? 1 : 0, v: 0 };
    }, [isRTL, on]);
    const { canvasRef, failed } = (0, useGlassCanvas_1.useGlassCanvas)({
        ...view,
        width: (TRACK.w + MARGIN.x * 2) * unit,
        height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
        unit,
        step(dt, reduced) {
            const s = sim.current;
            const target = s.dragPos ?? (on ? 1 : 0);
            if (reduced) {
                const changed = s.pos.x !== target || s.press.x !== Number(s.pressed);
                s.pos = { x: target, v: 0 };
                s.press = { x: s.pressed ? 1 : 0, v: 0 };
                return changed;
            }
            // The knob swells into the clear lens while it crosses the track, then settles.
            const travelling = s.dragPos === null && Math.abs(s.pos.x - target) > 0.08;
            const a = s.dragPos !== null ? (0, physics_1.stepSpring)(s.pos, target, follow.omega, follow.zeta, dt) : (0, physics_1.stepSpring)(s.pos, target, slide.omega, damping, dt);
            const b = (0, physics_1.stepSpring)(s.press, s.pressed || travelling ? 1 : 0, view.press.omega, view.press.zeta, dt);
            return a || b;
        },
        draw(bg, _fg, tokens, _theme, paint = (painter, values) => void painter(bg, values)) {
            const s = sim.current;
            paint(draw_1.drawTrack, {
                x: MARGIN.x * unit,
                y: (MARGIN.top + TRACK.h / 2) * unit,
                length: w,
                height: h,
                fillLength: w,
                track: tokens.track,
                accent: tokens.accent,
                accentDeep: view.palette.accentDeep ? tokens.accentDeep : undefined,
                fillOpacity: (0, physics_1.saturate)(s.pos.x),
            });
            const lens = (0, physics_1.pressedLens)(s.press.x, KNOB, { w: KNOB.w * lensScale, h: KNOB.h * lensScale }, 1, optics);
            return {
                ...lens,
                x: MARGIN.x + PAD + KNOB.w / 2 + (isRTL ? 1 - s.pos.x : s.pos.x) * travel,
                y: MARGIN.top + TRACK.h / 2,
                stretchX: 1,
                stretchY: 1,
                shiftX: 0,
            };
        },
    });
    const localX = (e) => {
        const box = e.currentTarget.getBoundingClientRect();
        return isRTL ? box.right - e.clientX : e.clientX - box.left;
    };
    const onPointerDown = (e) => {
        if (disabled || e.button !== 0 || drag.current)
            return;
        pointerToggled.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
        sim.current.pressed = true;
        drag.current = { id: e.pointerId, startX: localX(e), startPos: on ? 1 : 0, moved: false, trail: [{ x: localX(e), t: e.timeStamp }] };
    };
    const onPointerMove = (e) => {
        const d = drag.current;
        if (!d || e.pointerId !== d.id)
            return;
        d.trail.push({ x: localX(e), t: e.timeStamp });
        while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > FLICK.window)
            d.trail.shift();
        const dx = localX(e) - d.startX;
        if (!d.moved && Math.abs(dx) < 3)
            return;
        d.moved = true;
        sim.current.dragPos = (0, physics_1.saturate)(d.startPos + dx / (travel * unit));
    };
    const onPointerUp = (e) => {
        const d = drag.current;
        if (d && e.pointerId !== d.id)
            return;
        drag.current = null;
        const s = sim.current;
        s.pressed = false;
        if (!d)
            return;
        // A disabled switch or a gesture taken by the browser must not toggle.
        if (disabled || e.type === 'pointercancel') {
            s.dragPos = null;
            return;
        }
        const first = d.trail[0];
        const span = e.timeStamp - first.t;
        const speed = span > 0 && span <= FLICK.window * 2 ? (localX(e) - first.x) / span : 0;
        const next = !d.moved ? !on : Math.abs(speed) >= FLICK.speed ? speed > 0 : (s.dragPos ?? 0) > 0.5;
        s.dragPos = null;
        pointerToggled.current = true;
        setOn(next);
    };
    // Pointer presses toggle on pointerup. Keyboard and label clicks use onCheckedChange.
    const control = ((0, jsx_runtime_1.jsxs)(switch_1.Switch, { "data-adhere-liquid-glass": '', ...tk.attributes, ref: controlRef, id: id, checked: on, onCheckedChange: (next, details) => {
            if (!pointerToggled.current || details.event?.detail === 0)
                return setOn(next);
            pointerToggled.current = false;
            details.cancel();
        }, disabled: disabled, name: name, onPointerDown: onPointerDown, onPointerMove: onPointerMove, onPointerUp: onPointerUp, onPointerCancel: onPointerUp, className: `relative shrink-0 cursor-pointer touch-none rounded-full disabled:cursor-not-allowed disabled:opacity-40 ${shared_1.focusRing}`, style: { width: tk.cssLength(designHeight * TRACK.w / TRACK.h), height: tk.cssLength(designHeight), outlineColor: tk.controlOutline ?? tk.colorPrimary, outlineWidth: tk.cssLength(tk.controlOutlineWidth) }, children: [(0, jsx_runtime_1.jsx)("canvas", { "data-adhere-liquid-glass": '', ...tk.attributes, ref: canvasRef, "aria-hidden": "true", className: "pointer-events-none absolute", style: {
                    left: -MARGIN.x * unit,
                    top: -MARGIN.top * unit,
                    width: (TRACK.w + MARGIN.x * 2) * unit,
                    height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
                    visibility: failed ? 'hidden' : undefined,
                } }), failed && ((0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, "aria-hidden": "true", className: "pointer-events-none absolute inset-0 overflow-hidden rounded-full bg-[#c6c5c9] dark:bg-[#34353b]", style: { backgroundColor: view.palette.track }, children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "absolute inset-0 motion-safe:transition-opacity motion-safe:duration-200", style: { background: view.fill, opacity: on ? 1 : 0, transitionDuration } }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "absolute rounded-full border border-black/10 bg-white motion-safe:transition-transform motion-safe:duration-200", style: { ...view.fallback, left: PAD * unit, top: PAD * unit, width: KNOB.w * unit, height: KNOB.h * unit, transform: `translateX(${on !== isRTL ? travel * unit : 0}px)`, background: view.knob, transitionDuration } })] }))] }));
    if (!label)
        return (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, "data-theme": view.mode, className: "inline-flex", children: control });
    return ((0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tk.attributes, dir: effectiveDir, "data-theme": view.mode, className: `inline-flex items-center gap-3 ${labelFirst ? 'flex-row-reverse' : ''}`, children: [control, (0, jsx_runtime_1.jsxs)("label", { "data-adhere-liquid-glass": '', ...tk.attributes, htmlFor: id, className: "relative flex cursor-pointer flex-col select-none", children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "text-[13px] font-medium text-neutral-900 dark:text-white", style: { color: view.palette.text }, children: label }), description && (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tk.attributes, className: "text-[12px] text-neutral-500", style: { color: view.palette.textMuted }, children: description })] })] }));
}
exports.default = Switch;
