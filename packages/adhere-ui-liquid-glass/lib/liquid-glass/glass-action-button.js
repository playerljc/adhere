'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassActionButton = GlassActionButton;
const react_1 = require("react");
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassActionButton — a button for one async action, whose arrow is a separate glass droplet.
// Press it and the droplet melts into the body (the kit's one gooey effect) and stays merged
// while the action runs and after it succeeds:
//
//   idle      [ Deploy ]  ( → )      the arrow floats apart as a droplet
//   pending   [ Deploying     ◌ ]    merged; a spinner turns where the arrow was
//   success   [ Deployed      ✓ ]    still merged; a check draws itself in, and the glass
//                                    swells, stretching the label with it. It
//                                    stays swollen until the label is in, waits, then lets go
//
//   <GlassActionButton
//     material="tinted"
//     className="bg-neutral-900 text-white"
//     pendingLabel="Deploying"
//     successLabel="Deployed"
//     onAction={deploy}            // return the promise: pending lasts until it settles
//   >
//     Deploy
//   </GlassActionButton>
//
// If the action throws, the droplet splits off again, `errorLabel` takes the label's place until the next press and `onActionError` is called.
// `resetAfter` (ms) splits it off again after a success; by default it stays merged.
// Change `resetKey` to split it off yourself ("Start over"): the button stays mounted, so
// the droplet springs out and the label morphs back instead of snapping.
// A label that is plain text changes letter by letter, each coming out of a blur and the dark;
// any other label rises in as one piece.
//
// `sweep` is for the one action that turns the whole page (Publish, Pay, Sign in): when it
// succeeds a wave of colour gathers where it will leave from (the top of the screen, unless
// `from` says otherwise), drawing the page a little towards it, and crosses the screen with the
// next page behind it. It is `sweepPage` of glass-sweep.ts, called from the button, which is left
// as it is, live, all the while:
//
//   <GlassActionButton
//     pendingLabel="Publishing"
//     successLabel="Published"
//     onAction={publish}                                   // what the page waits on
//     sweep={{ change: () => router.push('/published') }}  // what turns it; `from` and `colors` too
//   >
//     Publish
//   </GlassActionButton>
//
// After glimm's "Publish" demo (glimm.dev, MIT, Noman Ijaz), the one captioned "Click Publish":
// its button calls the page effect with the button's middle (`at`; here it is where the band
// comes from, as `sweepFrom` gives it), the request (`work`) and the route change (`change`), and shows "Publishing" and a spinner meanwhile. That effect is the one
// glass-sweep.ts is ported from, so nothing of it is written again here: this file hands the
// sweep its own action as the work, and lands its success inside the change.
//
// The button itself is UI SDK's: it refuses a press while the action runs, says it is busy and
// keeps the focus. The droplet, the labels, the success and what is announced are the kit's.
// Needs @ui-sdk/core and @ui-sdk/react.
// Without WebGL2 it is a plain button with a divider. COPY VERBATIM. MIT.
const context_1 = require("../theme/context");
const direction_1 = require("../theme/direction");
const formSizes_1 = require("../theme/formSizes");
const button_1 = require("@ui-sdk/react/button");
const react_2 = require("react");
const react_dom_1 = require("react-dom");
const glass_layer_1 = require("./glass-layer");
const glass_surface_1 = require("./glass-surface");
const glass_sweep_1 = require("./glass-sweep");
// The droplet is as tall as the button. Apart, the body keeps 1.625 × that free at its end
// (droplet + gap); merged, just the icon's slot (below). The difference is a spacer that springs
// closed (a child, so the glass re-reading the host's colours never cuts its transition).
const sizes = {
    sm: { host: 'h-8 ps-4 text-[13px]', drop: 'size-8 [&_svg]:size-3.5' },
    md: { host: 'h-10 ps-5 text-sm', drop: 'size-10 [&_svg]:size-4' },
    lg: { host: 'h-12 ps-6 text-[15px]', drop: 'size-12 [&_svg]:size-[18px]' },
};
// Merged, the icon is no longer a droplet of its own: it sits by the label as an icon in a
// button does. What is drawn of it ends 5/6 of the left padding from the edge (16 → 13,
// 20 → 17, 24 → 20: a round end needs less room beside an icon than beside text) and starts a
// third of the left padding after the label. `merged` is that slot, measured on the icon's box
// (what is drawn sits an eighth of it inside); the icon moves this far in from the droplet's centre.
const fallback = {
    // Text follows the glass's own tone once it draws, so it reads on any backdrop.
    clear: 'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
    tinted: '',
};
// Letter by letter: each letter takes 0.25s on a strong ease-out (Emil Kowalski's timing) and
// starts 0.01s after the one before it, whatever the page's tempo.
const LETTER = { duration: 0.25, gap: 0.01 };
// A label in one piece takes 0.25s (glass-in, at the quick tempo the host always has); the check has drawn itself 0.54s in (glass-draw).
const RISE = 0.25;
const CHECK = 0.54;
// On a success the glass stays swollen until the label and the check are in, and this much longer (seconds).
const SUCCESS_WAIT = 0.6;
const LETTERS_CSS = `
@keyframes glass-letter{from{opacity:0;filter:blur(calc(10 * var(--lg-unit, 1px))) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-letter]{animation:glass-fade .15s ease-out both}}
`;
// The label's box fades out at its edges instead of cutting what is in it (a letter's blur).
function labelMask(edge) {
    const fade = (to) => `linear-gradient(${to},transparent,#000 ${edge},#000 calc(100% - ${edge}),transparent)`;
    const maskImage = `${fade('to right')},${fade('to bottom')}`;
    return { maskImage, maskComposite: 'intersect', WebkitMaskImage: maskImage, WebkitMaskComposite: 'source-in' };
}
// When the action succeeds the glass swells once (GlassLayer's `pulse`): the label and the icon stretch with it.
const BEND = { scale: 'var(--glass-bend, 1)' };
const ease = 'duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none';
const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
// Optically centred: the head carries the weight, so the arrow sits one unit left of the
// box centre and reads as centred in the droplet.
const Arrow = ({ size, rtl }) => ((0, jsx_runtime_1.jsxs)("svg", { ...svg, style: { width: size, height: size, transform: rtl ? 'scaleX(-1)' : undefined }, strokeWidth: "2", children: [(0, jsx_runtime_1.jsx)("path", { d: "M4 12h14" }), (0, jsx_runtime_1.jsx)("path", { d: "m11 5 7 7-7 7" })] }));
const Spinner = () => ((0, jsx_runtime_1.jsx)("svg", { ...svg, strokeWidth: "2.5", "data-glass-spin": "", children: (0, jsx_runtime_1.jsx)("path", { d: "M21 12a9 9 0 1 1-6.22-8.56" }) }));
const Check = () => ((0, jsx_runtime_1.jsx)("svg", { ...svg, strokeWidth: "2.5", children: (0, jsx_runtime_1.jsx)("path", { "data-glass-draw": "", d: "M4.5 12.75l6 6 9-13.5" }) }));
function GlassActionButton({ children, onAction, onActionError, pendingLabel, successLabel, errorLabel, resetAfter = 0, resetKey, icon, sweep = false, material: ownMaterial, surface, size = 'md', tint, className = '', type = 'button', style, ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassActionButton');
    const material = ownMaterial ?? tokens.glassMaterial ?? 'clear';
    const s = sizes[size];
    const suffix = formSizes_1.sizeSuffix[size];
    const dims = tokens.dimensions;
    const height = tokens.cssLength(tokens.dimensionOverrides?.[`height${suffix}`]
        ?? (size === 'sm' ? tokens.controlHeightSM : size === 'lg' ? tokens.controlHeightLG : undefined)
        ?? tokens.controlHeight ?? dims[`height${suffix}`]);
    const apart = dims[`apart${suffix}`];
    const merged = dims[`merged${suffix}`];
    // (A tint of yours is that of `liquid`.)
    const glass = (0, glass_surface_1.useGlassSurface)(surface, tokens.glassSurface ?? (tint === undefined && tokens.glassTint === undefined && !className.includes('--glass-tint') ? glass_surface_1.DEFAULT_SURFACE : 'liquid'));
    const [state, setState] = (0, react_2.useState)('idle');
    // The last action failed: the idle label gives way to `errorLabel` until the next press.
    const [failed, setFailed] = (0, react_2.useState)(false);
    // Swaps animate only after the first press, never on page load.
    const [touched, setTouched] = (0, react_2.useState)(false);
    const [labelWidth, setLabelWidth] = (0, react_2.useState)();
    // Counts the successes: each one makes the glass swell once (GlassLayer's `pulse`).
    const [landed, setLanded] = (0, react_2.useState)(0);
    const sizer = (0, react_2.useRef)(null);
    const { dir, isRTL } = (0, direction_1.useDirection)(rest.dir, sizer);
    const alive = (0, react_2.useRef)(true);
    const label = state === 'pending' ? (pendingLabel ?? children) : state === 'success' ? (successLabel ?? children) : failed ? (errorLabel ?? children) : children;
    // The label's width springs to fit the new text (the sizer holds it, unclipped).
    (0, react_2.useEffect)(() => {
        const el = sizer.current;
        if (!el)
            return;
        const ro = new ResizeObserver(() => setLabelWidth(el.offsetWidth));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    (0, react_2.useEffect)(() => {
        alive.current = true;
        return () => {
            alive.current = false;
        };
    }, []);
    (0, react_2.useEffect)(() => {
        if (state !== 'success' || !resetAfter)
            return;
        const id = setTimeout(() => setState('idle'), resetAfter);
        return () => clearTimeout(id);
    }, [state, resetAfter]);
    // A new `resetKey` returns to idle from wherever the button is. The action that was
    // running is not cancelled, but its result no longer reaches the button.
    const runId = (0, react_2.useRef)(0);
    // Ends the wait UI SDK's Button was given for the running action.
    const release = (0, react_2.useRef)(undefined);
    const lastKey = (0, react_2.useRef)(resetKey);
    (0, react_2.useEffect)(() => {
        if (Object.is(lastKey.current, resetKey))
            return;
        lastKey.current = resetKey;
        runId.current++;
        release.current?.();
        setState('idle');
        setFailed(false);
    }, [resetKey]);
    // UI SDK's Button waits on the promise this returns. It is not the action's own: with `sweep`
    // the button stays pending until the page has turned, and a new `resetKey` ends the wait early.
    const press = (event) => {
        // (Pending, the Button refuses the press itself; done, it is refused here, a form's submit too.)
        if (state !== 'idle')
            return event.preventDefault();
        const host = event.currentTarget;
        return new Promise((done) => {
            release.current = done;
            run(host);
        });
    };
    const run = (host) => {
        const id = ++runId.current;
        const current = () => alive.current && id === runId.current;
        setTouched(true);
        setFailed(false);
        setState('pending');
        // (An action that throws at once fails as one whose promise rejects does.)
        const work = new Promise((done) => done(onAction()));
        const land = () => {
            if (!current())
                return;
            setState('success');
            setLanded((n) => n + 1);
            release.current?.();
        };
        const fail = (error) => {
            if (current()) {
                setState('idle');
                setFailed(true);
                release.current?.();
            }
            onActionError?.(error);
        };
        const turn = sweep === true ? {} : sweep || null;
        if (!turn)
            return void work.then(land, fail);
        // The page turns on the success: it lands inside the sweep's change, with the caller's own,
        // so that it is behind the band and not ahead of it. The updates are flushed there and then:
        // the new page has to be there when the change returns.
        const change = () => {
            if (!current())
                return;
            let turned;
            (0, react_dom_1.flushSync)(() => {
                land();
                turned = turn.change?.();
            });
            return turned;
        };
        // A failed action lets the page go by itself (`sweepPage` does that); the button is told here.
        // Clear glass shows the page, so the ring crosses it as it crosses the page: kept clear of the
        // ring, as a filled button is, it would be a hole of the page's colour in the band.
        const from = (0, glass_sweep_1.sweepFrom)(host, turn.from ?? turn.tune?.from, tokens);
        if (material === 'clear')
            from.under = null;
        if ((0, glass_sweep_1.sweepPage)({ ...from, colors: turn.colors, tune: turn.tune, work, change }, tokens))
            work.catch(fail);
        else
            work.then(change, fail);
    };
    const swap = touched ? { 'data-glass-in': '' } : {};
    // Plain text changes letter by letter: each letter is its own element, in a queue.
    const spelled = typeof label === 'string' && !isRTL && !/\p{Script=Arabic}/u.test(label);
    // How long the success swell holds: the label's own entrance (the check's, if longer), then the wait.
    const duration = tokens.motion === false ? 0 : tokens.swapDuration;
    const ink = state === 'pending' ? tokens.pendingColor : state === 'success' ? tokens.successColor ?? tokens.colorSuccess : failed ? tokens.errorColor ?? tokens.colorError : undefined;
    const entrance = !touched ? 0 : spelled ? (duration === undefined ? LETTER.duration : duration / 1000) + LETTER.gap * Math.max(0, Array.from(label).length - 1) : RISE;
    const swollen = Math.max(entrance, touched ? CHECK : 0) + SUCCESS_WAIT;
    // The status at the end announces changes in the button's own words.
    const button = ((0, jsx_runtime_1.jsxs)(button_1.Button, { "data-adhere-liquid-glass": '', ...tokens.attributes, type: type, "data-glass-host": "", "data-glass-tempo": tokens.glassTempo ?? 'quick', "data-state": state, "aria-disabled": state !== 'idle' || undefined, pendingAnnouncement: "", onClick: press, style: {
            height,
            paddingInlineEnd: tokens.cssLength(merged),
            ...(material === 'tinted' && !/(^|\s)!?bg-/.test(className) ? { backgroundColor: tokens.colorPrimary, color: tokens.colorTextLightSolid } : {}),
            ...(ink && { color: ink }),
            ...(duration !== undefined && { '--glass-letter-time': `${duration}ms`, '--glass-swap-time': `${duration}ms` }),
            ...style,
        }, className: `inline-flex shrink-0 cursor-pointer items-center rounded-full font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-default data-disabled:cursor-not-allowed data-disabled:opacity-40 ${s.host} ${fallback[material]} ${className}`, ...rest, dir: rest.dir ?? dir, children: [(0, jsx_runtime_1.jsx)(glass_layer_1.GlassLayer, { glassTokens: tokens, material: material, surface: glass, tint: tint, droplet: state === 'idle' ? 'apart' : 'merged', pulse: landed, pulseHold: swollen }), (0, jsx_runtime_1.jsx)("style", { href: "liquid-glass-letters", precedence: "default", children: LETTERS_CSS }), (0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: `relative -m-4 box-content inline-flex overflow-hidden p-4 transition-[width] ${ease}`, style: { width: labelWidth, ...labelMask(tokens.cssLength(`${dims.labelFade}px`)), ...BEND }, children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: sizer, className: "invisible absolute", children: label }), spelled ? ((0, jsx_runtime_1.jsx)("span", { children: Array.from(label, (char, i) => ((0, jsx_runtime_1.jsx)("span", { ...(touched ? { 'data-glass-letter': '' } : {}), style: { '--glass-c': i }, children: char }, i))) }, state)) : ((0, jsx_runtime_1.jsx)("span", { ...swap, children: label }, state))] }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: `shrink-0 transition-[width] ${ease}`, style: { width: state === 'idle' ? tokens.cssLength(apart - merged) : 0 } }), state === 'idle' && ((0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-fallback": "", className: "pointer-events-none absolute inset-y-2 w-px bg-current opacity-20", style: { insetInlineEnd: height } })), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-drop": "", className: `pointer-events-none absolute top-0 end-0 flex items-center justify-center transition-[translate] [&_svg]:shrink-0 ${ease} ${s.drop}`, style: { ...BEND, height, width: height, translate: state === 'idle' ? undefined : tokens.cssLength(`${isRTL ? dims.mergedShift : -dims.mergedShift}px`) }, children: (0, react_1.createElement)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, key: state, className: "flex", ...swap }, state === 'pending' ? (0, jsx_runtime_1.jsx)(Spinner, {}) : state === 'success' ? (0, jsx_runtime_1.jsx)(Check, {}) : (icon ?? (0, jsx_runtime_1.jsx)(Arrow, { rtl: isRTL, size: tokens.cssLength(tokens.arrowSize) }))) }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "sr-only", children: children }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, role: "status", className: "sr-only", children: state === 'pending' ? (pendingLabel ?? '') : state === 'success' ? (successLabel ?? '') : failed ? (errorLabel ?? '') : '' })] }));
    return (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: rest.dir, children: button });
}
exports.default = GlassActionButton;
