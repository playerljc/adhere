'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassSlideToConfirm = GlassSlideToConfirm;
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassSlideToConfirm — a slide-to-confirm track whose thumb is a liquid glass lens.
// Drag the thumb to the end to run one deliberate action; let go early and it springs back:
//
//   <GlassSlideToConfirm pendingLabel="Sending" successLabel="Sent" onConfirm={send}>
//     Slide to send $240
//   </GlassSlideToConfirm>
//
//   idle      ( › )  Slide to send $240       the thumb rests as clear glass (`hybrid`); the label
//                                             is dim and a band of light keeps crossing it, at
//                                             rest and under the glass alike (`shimmer`)
//   drag      ███═( › )  to send $240         clear glass: it bends the fill and the label
//                                             it passes and stretches with its speed; its
//                                             icon takes the fill's text colour; the fill trails it
//                                             on a bridge that thins as they pull apart,
//                                             and the track swells around it like a membrane.
//                                             The end confirms as the thumb reaches it, finger
//                                             still down; against the start the wall gives a little
//   pending              Sending ((◌))        the track draws in to a ring around the thumb; the
//                                             chevron gives way to a spinner
//   success                 Sent  ( ✓ )       the glass takes the fill's colour and the
//                                             chevron's stroke bends into a check. It stays
//                                             confirmed, unless `resetAfter` is set: then the
//                                             track opens first, the label leaving with its edge,
//                                             and the thumb flies home after it, squashing a little
//                                             as it lands against the start
//
// Keyboard: arrow keys move the thumb in tenths, End confirms, Home returns, and holding
// Space or Enter glides it to the end. Colour the fill with `fillClassName`. Without WebGL2
// or with reduced motion the thumb is a plain white disc that follows the finger. COPY VERBATIM. MIT.
//
// The value, the keys and ARIA are UI SDK's Slider: a native range input, unseen over the whole
// track, takes the focus, and a phone's screen reader moves it with its own gestures. The drag,
// the hold and everything that moves are ours. The value says where the slide was sent (a step, the
// end, back to the start), not every pixel of the way; how far along the thumb is on this frame, in
// per cent, is on the root as `data-glass-value` (`pullPage` of glass-sweep reads it).
const engine_1 = require("../theme/engine");
const context_1 = require("../theme/context");
const direction_1 = require("../theme/direction");
const formSizes_1 = require("../theme/formSizes");
const react_1 = require("react");
const slider_1 = require("@ui-sdk/react/slider");
const dom_snapshot_1 = require("./dom-snapshot");
const glass_layer_1 = require("./glass-layer");
const glass_surface_1 = require("./glass-surface");
const engine_2 = require("./engine");
/** The thumb is designed 80 units tall; the optics are scaled to the slider's 120-unit lens. */
const OPTION_UNITS = 80;
/**
 * A flick confirms too: let go while the thumb still moves forward at least `speed` px per ms
 * (over the last `window` ms of the drag) and is past `from` of the way, and it confirms as if
 * dragged to the end. Slower, or short of `from`, it goes back home.
 */
const FLICK = { speed: 0.6, from: 0.5, window: 80 };
const OPTICS = (OPTION_UNITS * 1.35) / 120;
/** The lens swells evenly while it is held or travels, so the thumb stays round. */
const SWELL = 0.12;
/** Speed stretches the thumb along its travel, like a drop: up to +20 % wide, −12 % tall. */
const STRETCH_W = 0.2;
const STRETCH_H = 0.12;
/** The fill's tail follows the thumb about 90 ms behind and overshoots it by a hair as it lands. */
const TAIL = { omega: 17, zeta: 0.8 };
/** The bridge between the tail and the thumb pinches in by this share of their distance, up to this share of the thumb's radius. */
const NECK_SLOPE = 0.2;
const NECK_PINCH = 0.74;
/** The track swells around the held thumb like a membrane: a bell this share of the track's height tall… */
const BULGE = 0.043;
/** …this many thumb radii wide, growing by up to this share with the thumb's speed… */
const BULGE_REACH = 1.35;
const BULGE_SPEED = 0.8;
/** …on an underdamped spring, so its edge wobbles once as it settles. */
const MEMBRANE = { omega: 24, zeta: 0.32 };
/** A thumb that lands past the end takes the track's end with it, by this share of its way… */
const RUBBER_TRACK = 0.78;
/** Pushed against the start the thumb leans into the wall: the wall gives this share of its way (up to the thumb's inset). */
const WALL_GIVE = 0.75;
/**
 * Landing against the start (not pushed there by a finger) the thumb squashes instead of passing
 * the wall: narrower by this share per thumb width it pushes in, at most this share, and taller
 * by this share of that.
 */
const SQUASH_RATE = 1.15;
const SQUASH = 0.2;
const SQUASH_TALL = 0.6;
/** Confirmed, the thumb's clear glass turns white (and back again) on this spring. */
const WHITEN = { omega: 24, zeta: 1 };
/** With `mirror`, the thumb's mark glows while the glass is clear: a faint white light, just around itself. */
const MARK_GLOW = 'transition-[filter] duration-200 [[data-glass-traveling]_&]:[filter:drop-shadow(0_0_5px_rgb(255_255_255/0.35))]';
/** The fill swells with the track, by this share of the track's bell. */
const FILL_BULGE = 0.8;
/** Holding Space or Enter glides the thumb to the end in this many seconds. */
const HOLD_SECONDS = 0.9;
/** Milliseconds between two idle nudges. */
const HINT_EVERY = 4200;
/**
 * The label's shimmer (motion-primitives' Text Shimmer, at its defaults): the label is dim, and a
 * band of light reaching `spread` px per letter to either side of its middle crosses it in the
 * reading direction every `seconds`, from a quarter of the label's width before it to a quarter past it.
 * The reference moves a gradient clipped to the text, which is painted again on every frame. Here
 * the lit label lies under a mask of the band's shape, and the mask and the label move against each
 * other by `reach` % of the label's width to either side (the `75%` in their classes, where they
 * wait): two transforms, which need no painting.
 */
const SHIMMER = { seconds: 2, spread: 2, reach: 75 };
const bandOf = (letters, spread) => {
    const mask = `linear-gradient(90deg,#0000,#000,#0000) center / ${2 * spread * letters}px 100% no-repeat`;
    return { mask, WebkitMask: mask };
};
/** Once confirmed, the spinner takes the chevron's place when the track is this far drawn in. */
const SPIN_AT = 0.6;
const SPIN = { omega: 18, zeta: 1 };
/** On a success the white disc dissolves into the fill's colour… */
const DISSOLVE = { omega: 40, zeta: 1 };
/** …and the chevron's three points travel to the check's. */
const MORPH = { omega: 20, zeta: 1 };
/**
 * A custom `icon` cannot bend into the check: the two swap in place instead. The one that leaves
 * shrinks to this scale, blurs by this many px and fades, while the other comes in the same way
 * reversed, both at once and in about 0.3 s.
 */
const SWAP = { omega: 30, zeta: 1 };
const SWAP_SCALE = 0.25;
/** Opening again, the dissolved disc stays until the track is this far drawn in, and the thumb waits at the end until it is this close to open. */
const REFORM = 0.75;
const REOPEN = 0.09;
/**
 * As the check appears the thumb swells and settles, as a button does under the pointer: by this
 * share of its width at most, on the button's own two springs (a kick that peaks at about 1 on each).
 */
const POP = 0.12;
const POP_KICK_X = 29;
const POP_KICK_Y = 18.7;
/** The track counts as drawn in around the thumb from here on (0–1 of the way): a success shows only then. */
const DRAWN = 0.99;
/** The track draws into the thumb, and opens out of it again, in one glide that does not rebound. */
const DRAW = { omega: 13.4, zeta: 1 };
/** Once the track is open again the thumb flies home, quicker than an early release springs back. */
const HOME = { omega: 22, zeta: 0.75 };
// Track height, thumb (inset 4 px), the fill's box (8 px taller on both sides than the thumb),
// and the boxes that keep both copies of the label aligned.
const sizes = {
    sm: { host: 'h-10 text-[13px] [&_svg]:size-4', thumb: 'size-8', fill: 'h-12 w-8' },
    md: { host: 'h-12 text-sm [&_svg]:size-[18px]', thumb: 'size-10', fill: 'h-14 w-10' },
    lg: { host: 'h-14 text-[15px] [&_svg]:size-5', thumb: 'size-12', fill: 'h-16 w-12' },
    xl: { host: 'h-24 text-[20px] [&_svg]:size-8', thumb: 'size-[88px]', fill: 'h-[104px] w-[88px]' },
};
const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };
// The thumb's mark is one stroke of three points: a chevron at 0, a check at 1.
const CHEVRON = [9.5, 5.5, 16, 12, 9.5, 18.5];
const CHECK = [4.5, 12.75, 10.5, 18.75, 19.5, 5.25];
const markPath = (k, rtl) => {
    // Mirror the starting arrow only. The final check always retains its normal shape.
    const p = CHEVRON.map((from, i) => +(0, engine_2.lerp)(rtl && i % 2 === 0 ? 24 - from : from, CHECK[i], k).toFixed(2));
    return `M${p[0]} ${p[1]}L${p[2]} ${p[3]}L${p[4]} ${p[5]}`;
};
const Spinner = () => ((0, jsx_runtime_1.jsx)("svg", { ...svg, strokeWidth: "2.5", "data-glass-spin": "", children: (0, jsx_runtime_1.jsx)("path", { d: "M21 12a9 9 0 1 1-6.22-8.56" }) }));
function GlassSlideToConfirm({ dir, children, onConfirm, onConfirmError, pendingLabel, successLabel, errorLabel, threshold = 0.9, resetAfter = 0, hint = true, shimmer = true, icon, size = 'md', fillClassName: customFill, fill = true, mirror = false, disabled = false, className = '', }) {
    const tokens = (0, context_1.useGlassTokens)('GlassSlideToConfirm');
    const s = sizes[size];
    const dims = tokens.dimensions;
    const diameter = Math.max(1, tokens.thumbSize ?? dims[`thumb${formSizes_1.sizeSuffix[size]}`]);
    const pad = Math.max(0, dims.inset);
    const inset = tokens.cssLength(pad);
    const thumb = tokens.cssLength(diameter);
    const height = tokens.cssLength(diameter + 2 * pad);
    const clipPath = `inset(${tokens.cssLength(`${2 * pad}px`)} 0 round 999px)`;
    const fillClassName = customFill ?? 'bg-[#3291FF] text-white';
    const fillStyle = customFill ? undefined : { backgroundColor: tokens.colorPrimary, color: tokens.colorTextLightSolid };
    const motion = (0, react_1.useMemo)(() => ({
        physics: (0, engine_2.resolvePhysics)(tokens.glassPhysics),
        faces: (0, glass_surface_1.resolveFace)(tokens.glassFace),
        tail: (0, engine_1.tune)(TAIL, tokens.tailSpring),
        membrane: (0, engine_1.tune)(MEMBRANE, tokens.membraneSpring),
        whiten: (0, engine_1.tune)(WHITEN, tokens.whitenSpring),
        draw: (0, engine_1.tune)(DRAW, tokens.drawSpring),
        home: (0, engine_1.tune)(HOME, tokens.returnSpring),
    }), [tokens]);
    const [state, setState] = (0, react_1.useState)('idle');
    const [failed, setFailed] = (0, react_1.useState)(false);
    // Where the slide was sent, for UI SDK's Slider: a key's step, 100 once confirmed, 0 at home.
    const [value, setValue] = (0, react_1.useState)(0);
    // Swaps animate only after the first slide, never on page load.
    const [touched, setTouched] = (0, react_1.useState)(false);
    const rootRef = (0, react_1.useRef)(null);
    const { dir: effectiveDir, isRTL } = (0, direction_1.useDirection)(dir, rootRef);
    const canvasRef = (0, react_1.useRef)(null);
    const controller = (0, react_1.useRef)(null);
    const alive = (0, react_1.useRef)(true);
    const lastStatus = (0, react_1.useRef)('');
    const toIdle = (didFail) => {
        setState('idle');
        setFailed(didFail);
        controller.current?.unlock();
    };
    const run = async () => {
        setTouched(true);
        setFailed(false);
        setState('pending');
        try {
            await onConfirm();
            if (alive.current)
                setState('success');
        }
        catch (error) {
            if (alive.current)
                toIdle(true);
            onConfirmError?.(error);
        }
    };
    const text = failed ? (errorLabel ?? children) : children;
    // Only the instruction shimmers: not an error, nor the label of a disabled slide.
    const shimmers = tokens.motion !== false && shimmer && !failed && !disabled;
    // What the gesture reads: always the latest props, without rebuilding the glass.
    // The glass the thumb rests as: under `<GlassSurfaceProvider surface="liquid">` it is the white one.
    const rests = (0, glass_surface_1.useGlassSurface)(undefined, tokens.glassSurface ?? glass_surface_1.DEFAULT_SURFACE);
    const live = (0, react_1.useRef)({ run, threshold, hint, disabled, state, fill, mirror, shimmers, rests, tokens, motion, clipPath, isRTL });
    live.current = { run, threshold, hint, disabled, state, fill, mirror, shimmers, rests, tokens, motion, clipPath, isRTL };
    (0, react_1.useEffect)(() => {
        alive.current = true;
        return () => {
            alive.current = false;
        };
    }, []);
    // The thumb's marks are driven by springs: a new state starts them. The shimmer is looked at again too.
    (0, react_1.useLayoutEffect)(() => controller.current?.wake(), [state, shimmers, disabled, tokens, isRTL]);
    (0, react_1.useEffect)(() => {
        if (state !== 'success' || !resetAfter)
            return;
        const id = setTimeout(() => toIdle(false), resetAfter);
        return () => clearTimeout(id);
    }, [state, resetAfter]);
    (0, react_1.useEffect)(() => {
        const root = rootRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!root || !canvas || !ctx)
            return;
        const part = (name) => root.querySelector(`[data-glass-slide="${name}"]`);
        const track = part('track');
        const bed = part('bed');
        const label = part('label');
        const fill = part('fill');
        const copy = part('copy');
        const status = part('status');
        const thumb = part('thumb');
        const disc = part('disc');
        const done = part('done');
        const mark = part('mark');
        const glyph = part('glyph');
        const spinner = part('spinner');
        const check = part('check');
        if (!track || !bed || !label || !fill || !copy || !status || !thumb || !disc || !done || !mark || !spinner || !check)
            return;
        // The default chevron bends into the check; a custom `icon` fades to it instead.
        const ink = mark.querySelector('[data-glass-slide="ink"]');
        const checkPath = check.querySelector('path');
        let engine = (0, engine_2.getGlassEngine)();
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        // Geometry (CSS px): track width and height, thumb diameter and inset, the thumb's travel.
        // Keep progress, spring velocities and drag distances in logical inline coordinates.
        let rtl = live.current.isRTL;
        let W = 0;
        let h = 0;
        let d = 0;
        let pad = 0;
        let travel = 1;
        let color = [1, 1, 1];
        /** The fill's colour: the glass takes it on a success. */
        let fillColor = [0.2, 0.57, 1];
        let surface = [1, 1, 1];
        /** The track lies on a dark page: the resting glass is dark, with a white icon. */
        let dark = false;
        // The gesture. `locked`: the thumb's home is the end (the action is running or done).
        let input = 'none';
        let locked = live.current.state !== 'idle';
        let arrived = locked;
        // Opening again: the track opens first, the thumb waits at the end.
        let reopening = false;
        let dragGoal = 0;
        let grab = 0;
        /** The one pointer a drag follows (a second finger changes nothing), and where it has been lately: for a flick. */
        let finger = -1;
        let trail = [];
        let hold = 0;
        let keyValue = 0;
        let nudged = false;
        let lensOn = false;
        let valueNow = '';
        const x = { x: 0, v: 0 };
        // The fill's tail: it trails the thumb both ways. Ahead of it the thumb pulls a thinning
        // bridge; on the way back the tail is absorbed after the thumb has passed.
        const tail = { x: 0, v: 0 };
        let stretchX = 1;
        let stretchY = 1;
        let shown = 0;
        // The membrane: how far the track is pushed outward around the held thumb (0…1 and a wobble).
        const swell = { x: 0, v: 0 };
        let margin = 8;
        let rim = 8;
        let shaped = false;
        let fillVeil = '';
        // The thumb is flying home after the track opened again.
        let homing = false;
        let bulged = false;
        const press = { x: 0, v: 0 };
        /** What the thumb rests as: 0 = clear glass (idle), 1 = white (the action is running or done). */
        const white = { x: locked || live.current.rests === 'liquid' ? 1 : 0, v: 0 };
        const collapse = { x: locked ? 1 : 0, v: 0 };
        // The thumb's marks: the spinner's share, the disc dissolved into the fill, chevron (0) to check (1).
        const spin = { x: 0, v: 0 };
        const dissolve = { x: 0, v: 0 };
        const morph = { x: 0, v: 0 };
        const swap = { x: 0, v: 0 };
        // The swell that greets the check, wider and taller on springs of their own.
        const popX = { x: 0, v: 0 };
        const popY = { x: 0, v: 0 };
        let greeted = live.current.state === 'success';
        let marks = '';
        // The label's shimmer: its band runs while the label shows (not once the track has drawn in,
        // nor out of view, nor with reduced motion).
        let faded = false;
        let shimmering = false;
        let bands = [];
        const syncShimmer = () => {
            const band = part('band');
            const lit = band?.firstElementChild;
            const on = !!band && !!lit && live.current.shimmers && view.visible && !faded && !reduced.matches;
            if (on === shimmering)
                return;
            shimmering = on;
            bands.forEach((one) => one.cancel());
            bands = [];
            if (!on || !band || !lit)
                return;
            // The band and the lit label under it move against each other: the label stays where it is.
            const reach = rtl ? -SHIMMER.reach : SHIMMER.reach;
            const to = `translateX(${reach}%)`;
            const from = `translateX(${-reach}%)`;
            const timing = { duration: SHIMMER.seconds * 1000, iterations: Infinity };
            bands = [band.animate({ transform: [from, to] }, timing), lit.animate({ transform: [to, from] }, timing)];
        };
        /**
         * The spinner turns from the moment the slide is on the page, so that it comes in already
         * turning. Nobody sees it before the action runs, but the browser draws a frame for every step
         * of an animation, seen or not. So until then it goes at a rate of 0, still running as far as
         * the page can tell (no event says it ended); back at full rate and given the start it had, it
         * is where it would have been. `null`: to be told again (a slide that was not displayed begins
         * it anew when it is).
         */
        let turning = null;
        const turn = (on) => {
            turning = on;
            for (const one of spinner.firstElementChild?.getAnimations?.() ?? [])
                one.ready.then(() => {
                    const began = one.startTime;
                    one.playbackRate = on ? 1 : 0;
                    one.startTime = began;
                }, () => { });
        };
        /**
         * The band in the glass's picture of the track. The picture cannot see a mask, so the band is
         * left out of it and painted here: the lit label, cut to where the band is now, and only ahead
         * of the fill, which covers the label behind the thumb.
         *
         * The lit label itself is the same on every frame: only the band moves over it. So its picture
         * is taken once, kept (`litPicture`), and copied out for each frame before the band's shape is
         * cut from the copy. It is taken again when anything it is drawn from changes: its size, its
         * text, its colour or font, the page's language, a font that has loaded, or the colours read
         * again (a theme). On a thumb that is dragged this is one picture of the track a frame, not two.
         */
        let scratch = null;
        let litPicture = null;
        let litKey = '';
        const forgetLit = () => void (litKey = '');
        const paintBand = (back, origin) => {
            const band = shimmering ? part('band') : null;
            const lit = band?.firstElementChild;
            if (!band || !lit)
                return;
            const at = lit.getBoundingClientRect();
            const lane = band.getBoundingClientRect();
            const wide = Math.ceil(at.width);
            const tall = Math.ceil(at.height);
            const pen = (scratch ??= document.createElement('canvas')).getContext('2d');
            const ink = (litPicture ??= document.createElement('canvas')).getContext('2d');
            if (!pen || !ink || !wide || !tall)
                return;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            scratch.width = Math.ceil(wide * dpr);
            scratch.height = Math.ceil(tall * dpr);
            const look = getComputedStyle(lit);
            // (Its size in whole px: the box it is read from moves with the band, and its width wavers in the fourth decimal as it does.)
            const key = `${wide}|${tall}|${dpr}|${lit.textContent}|${look.color}|${look.font}|${look.letterSpacing}|${look.textTransform}|${look.direction}|${document.documentElement.lang}`;
            if (key !== litKey) {
                litKey = key;
                litPicture.width = scratch.width;
                litPicture.height = scratch.height;
                ink.setTransform(dpr, 0, 0, dpr, 0, 0);
                (0, dom_snapshot_1.drawDom)(ink, lit, { origin: at });
            }
            pen.drawImage(litPicture, 0, 0);
            pen.setTransform(dpr, 0, 0, dpr, 0, 0);
            const mid = lane.left + lane.width / 2 - at.left;
            const half = SHIMMER.spread * (lit.textContent ?? '').length;
            const light = pen.createLinearGradient(mid - half, 0, mid + half, 0);
            light.addColorStop(0, 'rgba(0,0,0,0)');
            light.addColorStop(0.5, '#000');
            light.addColorStop(1, 'rgba(0,0,0,0)');
            pen.globalCompositeOperation = 'destination-in';
            pen.fillStyle = light;
            pen.fillRect(0, 0, wide, tall);
            back.save();
            if (fillVeil !== 'hidden') {
                const bounds = fill.getBoundingClientRect();
                const ahead = (rtl ? bounds.left : bounds.right) - origin.left;
                back.beginPath();
                back.rect(ahead, -1e4, rtl ? -2e4 : 2e4, 2e4);
                back.clip();
            }
            back.globalAlpha = Number(label.style.opacity || 1);
            back.drawImage(scratch, at.left - origin.left, at.top - origin.top, wide, tall);
            back.restore();
        };
        const measure = () => {
            rested = false;
            W = root.offsetWidth;
            h = root.offsetHeight;
            d = thumb.offsetWidth;
            pad = (h - d) / 2;
            travel = Math.max(1, W - h);
            margin = Math.max(0, -bed.offsetTop);
            rim = Math.max(0, pad - fill.offsetTop);
            root.style.setProperty('--glass-slide-ink', getComputedStyle(fill).color);
            copy.style.width = `${W - h}px`;
            if (arrived && input === 'none')
                x.x = tail.x = travel;
            if (engine) {
                const c = engine.resolveColor(getComputedStyle(disc).backgroundColor);
                color = [c[0], c[1], c[2]];
                const f = engine.resolveColor(getComputedStyle(done).backgroundColor);
                fillColor = [f[0], f[1], f[2]];
                const page = engine.resolveColor((0, engine_2.surfaceColorOf)(root.parentElement));
                surface = [page[0], page[1], page[2]];
                dark = 0.2126 * page[0] + 0.7152 * page[1] + 0.0722 * page[2] <= 0.5;
                root.dataset.glassTone = dark && live.current.rests !== 'liquid' ? 'dark' : 'light';
            }
        };
        /** Writes the springs to the DOM: thumb, fill, both labels, the retreating track. */
        const write = () => {
            const p = (0, engine_2.clamp)(x.x / travel);
            const c = (0, engine_2.clamp)(collapse.x);
            const off = c * travel;
            const r = d / 2;
            // Landing against the start the thumb squashes into the wall; a finger only leans it in.
            const push = input === 'drag' ? 0 : Math.max(0, -x.x);
            const squash = Math.min((0, engine_2.clamp)(live.current.tokens.squash ?? SQUASH, 0, 0.9), (SQUASH_RATE * push) / d);
            // Where the thumb sits: past the start it leans in only as far as its squashed edge stays inside the track.
            const at = Math.max(x.x, -(pad + r * squash));
            shown = at;
            // The fill starts at the thumb's squashed edge, so its cap stays under the disc.
            const back = Math.min(0, shown + r * squash);
            // In the fill's own box: where the tail's cap and the thumb sit.
            const tailAt = Math.max(0, tail.x - off - back);
            const headAt = Math.max(0, shown - off - back);
            const gap = headAt - tailAt;
            const shift = 12 * p;
            const speed = (0, engine_2.clamp)(Math.abs(x.v) / (22 * d));
            // Against the start the wall gives a little; past the end the track stretches after the thumb.
            const { pixels, dimensions } = live.current.tokens;
            const overflow = pixels(dimensions.overflow);
            const lead = Math.min(overflow, WALL_GIVE * Math.min(pad, Math.max(0, -at)));
            const stretch = Math.min(overflow, RUBBER_TRACK * Math.max(0, at - travel));
            stretchX = (1 + STRETCH_W * speed) * (1 - squash) * (1 + POP * popX.x);
            stretchY = (1 - STRETCH_H * speed) * (1 + SQUASH_TALL * squash) * (1 + POP * popY.x);
            disc.style.scale = Math.abs(stretchX - 1) > 0.004 || Math.abs(stretchY - 1) > 0.004 ? `${stretchX.toFixed(3)} ${stretchY.toFixed(3)}` : '';
            const fade = String(+((1 - 0.7 * p) * (1 - (0, engine_2.smooth)(0, 1 / 3, c))).toFixed(3));
            // The membrane: how far the held thumb pushes the track outward, and how wide that bell is.
            const amp = Math.max(0, swell.x) * BULGE * h * (1 + BULGE_SPEED * speed);
            const reach = (BULGE_REACH * d) / 2;
            const sign = rtl ? -1 : 1;
            const fillWidth = Math.max(tailAt, headAt) + d;
            thumb.style.translate = `${(sign * shown).toFixed(2)}px`;
            track.style.insetInlineStart = `${(off - lead).toFixed(2)}px`;
            track.style.insetInlineEnd = `${(-stretch).toFixed(2)}px`;
            fill.style.translate = `${(sign * (off + back)).toFixed(2)}px`;
            fill.style.width = `${fillWidth.toFixed(2)}px`;
            // The fill's outline: the tail's pill and the thumb's disc, joined by a bridge that thins as
            // they pull apart. Its long edges rise with the track's bell, a little less.
            const lift = amp * FILL_BULGE;
            if (gap > 0.5 || lift > 0.02) {
                // Reflect the clip outline in its own box, never the text or the captured page.
                const px = (offset) => rtl ? fillWidth - offset : offset;
                const a = tailAt + r;
                const b = headAt + r;
                const rise = (at) => lift * Math.exp(-(((at - b) / reach) ** 2));
                const steps = Math.max(1, Math.round((a - r) / 6));
                let upper = '';
                let lower = '';
                for (let i = 0; i <= steps; i++) {
                    const at = r + ((a - r) * i) / steps;
                    const up = rise(at);
                    upper += `L${px(at).toFixed(1)} ${(rim - up).toFixed(2)}`;
                    lower = `L${px(at).toFixed(1)} ${(rim + d + up).toFixed(2)}${lower}`;
                }
                let end = a;
                let over = '';
                let under = '';
                if (gap > 0.5) {
                    const neck = live.current.tokens.neck;
                    const waist = Math.min((neck?.slope ?? NECK_SLOPE) * gap, (0, engine_2.clamp)(neck?.pinch ?? NECK_PINCH) * r);
                    const mid = px(a + gap / 2).toFixed(1);
                    const top = (rim + waist).toFixed(2);
                    const low = (rim + d - waist).toFixed(2);
                    over = `C${mid} ${top} ${mid} ${top} ${px(b).toFixed(1)} ${(rim - rise(b)).toFixed(2)}`;
                    under = `C${mid} ${low} ${mid} ${low} ${px(a).toFixed(1)} ${(rim + d + rise(a)).toFixed(2)}`;
                    end = b;
                }
                const first = rise(r);
                const last = rise(end);
                const cap = (by) => `A${r} ${(r + by).toFixed(2)} 0 0 ${rtl ? 0 : 1} `;
                fill.style.clipPath = `path('M${px(r)} ${(rim - first).toFixed(2)}${upper}${over}${cap(last)}${px(end).toFixed(1)} ${(rim + d + last).toFixed(2)}${under}${lower}${cap(first)}${px(r)} ${(rim - first).toFixed(2)}Z')`;
                shaped = true;
            }
            else if (shaped) {
                fill.style.clipPath = live.current.clipPath;
                shaped = false;
            }
            // Lying only under the thumb, the fill would just fringe its edge: under the flat disc it
            // waits hidden, and under the glass it shows only as far as the glass is clear, so the
            // frosting lens never rims itself in blue. It comes out over its first few pixels of reach.
            const out = Math.max(tailAt, headAt) - 0.5;
            // A bare track (`fill={false}`) never shows it.
            const show = live.current.fill ? (0, engine_2.lerp)(lensOn ? (0, engine_2.clamp)(press.x) : 0, 1, (0, engine_2.clamp)(out / Math.max(0.01, pixels(dimensions.fillShown)))) : 0;
            const veil = show < 0.01 ? 'hidden' : show > 0.99 ? '' : String(+show.toFixed(3));
            if (veil !== fillVeil) {
                fillVeil = veil;
                fill.style.visibility = veil === 'hidden' ? 'hidden' : '';
                fill.style.opacity = veil === 'hidden' ? '' : veil;
            }
            // The track's outline: a pill whose long edges rise in a bell around the thumb.
            const width = W - off + lead + stretch;
            if (amp > 0.02 && width - h > 1) {
                const R = h / 2;
                const distance = pad + shown + d / 2 - off + lead;
                const centre = rtl ? width - distance : distance;
                const rise = (at) => amp * Math.exp(-(((at - centre) / reach) ** 2));
                const steps = Math.max(2, Math.round((width - h) / 6));
                let upper = '';
                let lower = '';
                for (let i = 0; i <= steps; i++) {
                    const at = R + ((width - h) * i) / steps;
                    const up = rise(at);
                    upper += `L${at.toFixed(1)} ${(margin - up).toFixed(2)}`;
                    lower = `L${at.toFixed(1)} ${(margin + h + up).toFixed(2)}${lower}`;
                }
                const start = rise(R);
                const end = rise(width - R);
                const cap = (by) => `A${R} ${(R + by).toFixed(2)} 0 0 1 `;
                bed.style.clipPath = `path('M${R} ${(margin - start).toFixed(2)}${upper}${cap(end)}${(width - R).toFixed(1)} ${(margin + h + end).toFixed(2)}${lower}${cap(start)}${R} ${(margin - start).toFixed(2)}Z')`;
                bulged = true;
            }
            else if (bulged) {
                bed.style.clipPath = live.current.clipPath;
                bulged = false;
            }
            label.style.translate = `${(sign * shift).toFixed(2)}px`;
            label.style.opacity = fade;
            faded = +fade < 0.01;
            // The copy on the fill stays exactly over the label, wherever the fill starts.
            copy.style.translate = `${(sign * (shift - off - back)).toFixed(2)}px`;
            copy.style.opacity = fade;
            status.style.opacity = String(+(0, engine_2.smooth)(0.5, 1, c).toFixed(3));
            const s = +(0, engine_2.clamp)(spin.x).toFixed(3);
            const u = +(0, engine_2.clamp)(dissolve.x).toFixed(3);
            const k = +(0, engine_2.clamp)(morph.x).toFixed(3);
            // How far the check has taken the icon's place.
            const v = +(0, engine_2.clamp)(swap.x).toFixed(3);
            const next = `${s} ${u} ${k} ${v} ${lensOn} ${rtl}`;
            if (next !== marks) {
                marks = next;
                // Without the glass the success colour comes in a little ahead of the disc's fading, and
                // leaves a little after it. With the glass, the glass itself takes the fill's colour.
                done.style.opacity = lensOn ? '0' : String(+Math.sqrt(u).toFixed(3));
                // The grey track gives way under it, so no grey rim shows around the disc.
                bed.style.opacity = u > 0 ? String(+(1 - u).toFixed(3)) : '';
                // Left to its classes until it dissolves, so the glass can still hide it.
                disc.style.opacity = u > 0 && !lensOn ? String(+(1 - u).toFixed(3)) : '';
                mark.style.opacity = String(+((1 - s) * (1 - v)).toFixed(3));
                spinner.style.opacity = String(s);
                check.style.opacity = String(+((1 - s) * v).toFixed(3));
                if (ink && checkPath) {
                    const d = markPath(k, rtl);
                    ink.setAttribute('d', d);
                    checkPath.setAttribute('d', d);
                }
                else if (glyph) {
                    // A custom icon and the check swap in place: one shrinks, blurs and fades as the other comes in.
                    const leave = v > 0 && v < 1;
                    glyph.style.scale = leave ? String(+(0, engine_2.lerp)(1, SWAP_SCALE, v).toFixed(3)) : '';
                    glyph.style.filter = leave ? `blur(${+(pixels(dimensions.swapBlur) * v).toFixed(2)}px)` : '';
                    check.style.scale = leave ? String(+(0, engine_2.lerp)(SWAP_SCALE, 1, v).toFixed(3)) : '';
                    check.style.filter = leave ? `blur(${+(pixels(dimensions.swapBlur) * (1 - v)).toFixed(2)}px)` : '';
                }
            }
            const now = String(Math.round(p * 100));
            if (now !== valueNow)
                root.setAttribute('data-glass-value', (valueNow = now));
        };
        const stopLens = () => {
            if (!lensOn)
                return;
            lensOn = false;
            press.x = press.v = 0;
            delete root.dataset.glassMoving;
            delete root.dataset.glassTraveling;
            view.dirty = true;
        };
        const startLens = () => {
            if (lensOn || !engine || !view.visible || reduced.matches)
                return;
            measure();
            lensOn = true;
        };
        const commit = () => {
            locked = true;
            input = 'none';
            setValue(100);
            root.style.cursor = '';
        };
        /**
         * The track's box on screen, read at the start of a frame the glass is drawn on, before this
         * frame writes the thumb, the track and the fill: read in `lens` after those writes, it made the
         * browser lay the page out again on every frame of a slide. Nothing written here moves the
         * track itself (its parts are absolute and translated), so it is the box `lens` would read.
         */
        let early = null;
        let active = false;
        /**
         * The last step moved nothing and every spring is where it was going: until something it reads
         * changes (whoever changes it calls `wake` or `measure`, and a render makes a new `live`), a step
         * would write to the page what is there already. The engine steps every glass of the page on
         * every frame of any of them.
         */
        let rested = false;
        let read = null;
        let calm = false;
        const tick = (dt, still) => {
            early = active && lensOn ? root.getBoundingClientRect() : null;
            active = step(dt, still || live.current.tokens.motion === false);
            return active;
        };
        /** One step of every spring. Driven by the glass engine, or by our own loop without WebGL2. */
        const step = (dt, still) => {
            if (rested && live.current === read && still === calm)
                return false;
            read = live.current;
            calm = still;
            let goal = locked ? travel : 0;
            if (input === 'drag') {
                // The finger may pass the start: the thumb follows it there ever less. It never passes
                // the end, which confirms as it is reached (`onMove`).
                goal = dragGoal < 0 ? (pad * dragGoal) / (d / 2 - dragGoal) : Math.min(dragGoal, travel);
            }
            else if (input === 'keys')
                goal = keyValue * travel;
            else if (input === 'hold') {
                hold = still ? 1 : Math.min(1, hold + dt / HOLD_SECONDS);
                goal = hold * travel;
                if (hold >= 1)
                    commit();
            }
            let moving = false;
            if (still) {
                x.x = tail.x = goal;
                x.v = tail.v = swell.x = swell.v = 0;
                white.x = locked || live.current.rests === 'liquid' ? 1 : 0;
                white.v = 0;
                stopLens();
            }
            else {
                const following = input === 'drag' || input === 'hold';
                if (input !== 'none')
                    homing = false;
                const a = (0, engine_2.stepSpring)(x, goal, following ? read.motion.physics.springs.drag : homing ? read.motion.home : read.motion.physics.springs.slide, dt);
                if (!a)
                    homing = false;
                // The lens stays clear until it is within 6 % of the thumb's width from its target.
                const open = lensOn && (following || Math.abs(x.x - goal) > d * 0.06);
                const b = lensOn && (0, engine_2.stepSpring)(press, open ? 1 : 0, read.motion.physics.springs.press, dt);
                if (lensOn) {
                    // While the lens is clear the icon is written in the fill's text colour. On a bare track
                    // the clear glass shows the page itself, so a thumb that has landed keeps that colour
                    // until the lens is half frosted over: the icon then never sits dark on dark glass.
                    const landing = locked && input === 'none' && !live.current.fill && press.x > 0.5;
                    if (!open && !landing)
                        delete root.dataset.glassTraveling;
                    else if ('glassMoving' in root.dataset)
                        root.dataset.glassTraveling = '';
                }
                const c = (0, engine_2.stepSpring)(tail, x.x, read.motion.tail, dt);
                const e = (0, engine_2.stepSpring)(swell, following ? 1 : 0, read.motion.membrane, dt);
                const f = (0, engine_2.stepSpring)(white, locked || live.current.rests === 'liquid' ? 1 : 0, read.motion.whiten, dt);
                moving = a || b || c || e || f;
            }
            // The thumb reached the end: the action starts and the track draws into the thumb.
            if (locked && !arrived && !reopening && Math.abs(x.x - travel) <= d * 0.06) {
                arrived = true;
                nudged = true;
                live.current.run();
            }
            const target = arrived ? 1 : 0;
            let closing = false;
            if (still) {
                collapse.x = target;
                collapse.v = 0;
            }
            else
                closing = (0, engine_2.stepSpring)(collapse, target, read.motion.draw, dt);
            // The track is open again: the thumb goes home.
            let freed = false;
            if (reopening && collapse.x <= REOPEN) {
                reopening = locked = false;
                freed = homing = true;
            }
            const now = live.current.state;
            // A success shows once the track has drawn in around the thumb, however soon it came: the
            // glass takes the fill's colour and the icon turns into the check only then.
            const confirmed = now === 'success' && input === 'none' && collapse.x > DRAWN;
            // The check's first frame kicks the swell, once per success.
            if (confirmed && !greeted && !still) {
                popX.v += POP_KICK_X;
                popY.v += POP_KICK_Y;
                // The thumb is lit as it swells, as a button is by a press (the engine's rule, above GLOW).
                engine?.light(view, { on: disc, press: true, brief: true });
            }
            greeted = confirmed;
            const spinGoal = now === 'pending' && collapse.x > SPIN_AT ? 1 : 0;
            // Opening again, the disc forms back once the track has let go of the thumb.
            const dissolveGoal = confirmed || (now !== 'success' && dissolve.x > 0.5 && collapse.x > REFORM) ? 1 : 0;
            const morphGoal = confirmed ? 1 : 0;
            let marking = false;
            if (still) {
                spin.x = spinGoal;
                dissolve.x = swap.x = dissolveGoal;
                morph.x = morphGoal;
                popX.x = popY.x = 0;
                spin.v = dissolve.v = morph.v = swap.v = popX.v = popY.v = 0;
            }
            else {
                // The spinner comes in softly and leaves as fast as the disc dissolves.
                const a = (0, engine_2.stepSpring)(spin, spinGoal, spinGoal ? SPIN : DISSOLVE, dt);
                const b = (0, engine_2.stepSpring)(dissolve, dissolveGoal, DISSOLVE, dt);
                const c = (0, engine_2.stepSpring)(morph, morphGoal, MORPH, dt);
                // The default chevron bends into the check as the disc dissolves; a custom icon swaps with it at its own pace.
                const e = (0, engine_2.stepSpring)(swap, dissolveGoal, ink ? DISSOLVE : SWAP, dt);
                const f = (0, engine_2.stepSpring)(popX, 0, read.motion.physics.springs.hoverX, dt);
                const g = (0, engine_2.stepSpring)(popY, 0, read.motion.physics.springs.hoverY, dt);
                marking = a || b || c || e || f || g;
            }
            const turns = now === 'pending' || spin.x > 0;
            if (turns !== turning)
                turn(turns);
            write();
            syncShimmer();
            // While the glass is clear over a shimmering label, its picture is taken on every frame: the band moves in it.
            const glinting = shimmering && lensOn && press.x > 0.05;
            const going = moving || closing || marking || freed || glinting || (input === 'hold' && !still);
            rested = !going;
            return going;
        };
        let raf = 0;
        let last = 0;
        const loop = (now) => {
            raf = 0;
            const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
            last = now;
            if (tick(dt, reduced.matches))
                raf = requestAnimationFrame(loop);
            else
                last = 0;
        };
        const wake = () => {
            rested = false;
            if (engine)
                engine.wake();
            else if (!raf)
                raf = requestAnimationFrame(loop);
        };
        const view = {
            get physics() { return live.current.motion.physics; },
            get scopeId() { return live.current.tokens.scopeId; },
            get motion() { return live.current.tokens.motion; },
            canvas,
            ctx,
            dirty: false,
            visible: false,
            step: tick,
            lens: (refresh) => {
                if (!lensOn || !engine)
                    return null;
                // A theme switch (or anything else that asks for the colours again): the thumb is glass at
                // rest too, so it re-reads its own colour, the fill's and the page's here.
                if (refresh) {
                    measure();
                    forgetLit();
                }
                const p = (0, engine_2.clamp)(press.x, -0.12, 1.15);
                const pc = (0, engine_2.clamp)(press.x);
                // At rest it is the kit's clear glass (`hybrid`), which gives way to the held lens; white only once confirmed.
                const pale = (0, engine_2.clamp)(white.x);
                const frost = (1 - pc) * pale;
                const open = Math.max(pc, 1 - pale);
                const share = Math.min((1 - pc) * (1 - pale), 0.9999);
                const { rests } = live.current;
                const face = share > 0.002 && rests !== 'liquid' ? (0, glass_surface_1.faceOf)(rests, d, d, dark, false, 0.5, live.current.motion.faces) : undefined;
                if (face) {
                    face.share = share;
                    face.frost = live.current.motion.faces.FROSTED.frost;
                }
                // Room for the thumb's shadow on either side: its far, soft part reaches about 0.6 of the
                // thumb's width past its edge while it is held, and the canvas fades out over its last 14 px.
                // A thumb that ended in success is lit past its edge (the engine's halo, which fades over
                // some 70 px): the canvas keeps that much more room, or the light would be cut off square
                // a little above the thumb. It is made as the slide ends, not as the success shows: a
                // canvas that changes size takes its picture of the page again, and that must not be the
                // frame the thumb swells on.
                const spill = live.current.state !== 'idle' ? 72 : 0;
                const padX = Math.round(d * 0.75 + 12) + live.current.tokens.pixels(live.current.tokens.dimensions.overflow) + spill;
                const padTop = Math.round(d * 0.3 + 6) + spill;
                const padBottom = Math.round(d * 1.1 + 8) + spill;
                const box = early ?? root.getBoundingClientRect();
                early = null;
                const centre = pad + shown + d / 2;
                const cx = rtl ? W - centre : centre;
                const gl = engine;
                return {
                    left: -padX,
                    top: -padTop,
                    width: W + 2 * padX,
                    height: h + padTop + padBottom,
                    unit: d / OPTION_UNITS,
                    cx: padX + cx,
                    cy: padTop + h / 2,
                    hx: (d / 2) * (1 + SWELL * p) * stretchX,
                    hy: (d / 2) * (1 + SWELL * p) * stretchY,
                    radius: 999,
                    bodyX: 0,
                    bevel: (0, engine_2.lerp)(OPTION_UNITS * 0.42, 62 * OPTICS, pc),
                    shadow: 0.12 * (0, engine_2.lerp)(0.55, 1, pc) * (live.current.tokens.glassShadow ?? 1),
                    shadowSoftness: 34 * OPTICS * (0, engine_2.lerp)(0.6, 1, pc),
                    shadowOffset: 22 * OPTICS * (0, engine_2.lerp)(0.5, 1, pc),
                    strength: 1,
                    face,
                    color: (0, engine_2.mixRgb)(color, fillColor, (0, engine_2.clamp)(dissolve.x)),
                    surface,
                    edgeClear: 0,
                    refraction: {
                        // What lies beneath the thumb: the track, the label and the fill.
                        paint: (back) => {
                            back.translate(padX, padTop);
                            (0, dom_snapshot_1.drawDom)(back, root, {
                                origin: box,
                                skip: (el) => el === canvas || el === thumb || el.dataset.glassSlide === 'band',
                                onStale: () => {
                                    view.dirty = true;
                                    gl.wake();
                                },
                            });
                            paintBand(back, box);
                        },
                        refract: (0, engine_2.lerp)(6, 37, open) * OPTICS * (0, engine_2.lerp)(0.06, 1, open) * (live.current.tokens.glassRefraction ?? 1),
                        magnify: 0.12 * pc,
                        dispersion: (live.current.tokens.glassDispersion ?? 0.12) * open,
                        blurCenter: (0, engine_2.lerp)(0.35, 4, frost),
                        blurEdge: (0, engine_2.lerp)(2.2, 4, frost),
                        frost,
                        // The track is painted whole on every frame the thumb moves, and the thumb reads only
                        // what lies around it: only that part is uploaded.
                        part: true,
                    },
                    cursorLight: true,
                    pointerLight: true,
                    // With `mirror`, what the thumb's rim mirrors while it is held (clear): the page around the track.
                    reflection: live.current.mirror
                        ? {
                            height: d,
                            paint: (around, reach) => {
                                (0, dom_snapshot_1.drawAround)(around, document.body, { left: box.left - padX, top: box.top - padTop, width: W + 2 * padX, height: h + padTop + padBottom }, reach, {
                                    skip: (el) => el === canvas || el === thumb || el.hasAttribute('data-glass-skip'),
                                    onStale: () => {
                                        view.dirty = true;
                                        gl.wake();
                                    },
                                });
                            },
                        }
                        : undefined,
                    screenX: box.left + cx,
                    screenY: box.top + h / 2,
                };
            },
            // The flat disc hides only once the lens has drawn its first frame. The icon takes the
            // fill's text colour only while the glass is held or travels, never at rest.
            drawn: () => {
                if (!lensOn || 'glassMoving' in root.dataset)
                    return;
                rested = false;
                root.dataset.glassMoving = '';
                if (input !== 'none' || press.x > 0.05)
                    root.dataset.glassTraveling = '';
            },
            // The GPU context is gone: the plain disc takes over, on our own loop.
            lost: () => {
                engine = null;
                stopLens();
                wake();
            },
        };
        const usable = () => !locked && !root.hasAttribute('data-disabled') && live.current.state === 'idle';
        const localX = (e) => {
            const box = root.getBoundingClientRect();
            return rtl ? box.right - e.clientX : e.clientX - box.left;
        };
        const onMove = (e) => {
            if (input !== 'drag' || e.pointerId !== finger)
                return;
            dragGoal = localX(e) - grab;
            const t = e.timeStamp;
            trail.push({ x: dragGoal, t });
            while (trail.length > 2 && t - trail[0].t > FLICK.window)
                trail.shift();
            // The end confirms by itself, without waiting for the finger to lift: a touch that ends
            // in a system gesture or outside the window may never send its `pointerup`.
            if (dragGoal >= travel)
                commit();
            wake();
        };
        const onUp = (e) => {
            if (input !== 'drag' || e.pointerId !== finger)
                return;
            finger = -1;
            root.style.cursor = '';
            const way = (0, engine_2.clamp)(dragGoal, 0, travel) / travel;
            const first = trail[0];
            const speed = first && e.timeStamp - first.t > 0 && e.timeStamp - first.t <= FLICK.window * 2 ? (dragGoal - first.x) / (e.timeStamp - first.t) : 0;
            trail = [];
            if (e.type === 'pointerup' && (way >= live.current.threshold || (way >= FLICK.from && speed >= FLICK.speed)))
                commit();
            else {
                input = 'none';
                setValue(0);
            }
            wake();
        };
        const onDown = (e) => {
            if (e.button !== 0 || input === 'drag' || !usable())
                return;
            const at = localX(e);
            const start = pad + x.x;
            // Only the thumb starts a slide: a press elsewhere on the track does nothing.
            if (at < start - 10 || at > start + d + 10)
                return;
            nudged = true;
            // The press focuses the slider, as one on a native range does (the browser would focus what is under it).
            e.preventDefault();
            // Focus given by a script counts as the keyboard's in some browsers: this keeps its outline away.
            root.dataset.touched = '';
            root.querySelector('input')?.focus({ preventScroll: true });
            input = 'drag';
            finger = e.pointerId;
            grab = at - x.x;
            dragGoal = x.x;
            trail = [{ x: x.x, t: e.timeStamp }];
            // Keeps the slide alive when the finger leaves the track (a scripted pointer cannot be captured).
            try {
                root.setPointerCapture(e.pointerId);
            }
            catch { }
            root.style.cursor = 'grabbing';
            startLens();
            wake();
        };
        // The first key pressed anywhere brings the focus outline back.
        const onAnyKey = () => void delete root.dataset.touched;
        // The arrow keys, Page Up and Down, Home and End are the Slider's (`sendTo`): these two are ours.
        const onKeyDown = (e) => {
            if (e.key !== ' ' && e.key !== 'Enter')
                return;
            // Never the browser's either: Enter in an input submits the form around it.
            e.preventDefault();
            if (!usable() || input === 'drag' || e.repeat)
                return;
            nudged = true;
            input = 'hold';
            hold = (0, engine_2.clamp)(x.x / travel);
            startLens();
            wake();
        };
        const letGo = () => {
            if (input !== 'hold' && input !== 'keys')
                return;
            input = 'none';
            setValue(0);
            wake();
        };
        const onKeyUp = (e) => {
            if (input === 'hold' && (e.key === ' ' || e.key === 'Enter'))
                letGo();
        };
        controller.current = {
            sendTo: (next) => {
                if (!usable() || input === 'drag')
                    return false;
                nudged = true;
                keyValue = next / 100;
                input = next > 0 ? 'keys' : 'none';
                if (next >= 100)
                    commit();
                startLens();
                wake();
                return true;
            },
            unlock: () => {
                if (!locked)
                    return;
                // The track opens first; the thumb waits at the end and then goes home as it is,
                // a white disc: the glass opens only under a finger.
                arrived = false;
                reopening = true;
                input = 'none';
                setValue(0);
                wake();
            },
            wake: () => {
                const flipped = rtl !== live.current.isRTL;
                if (flipped) {
                    rtl = live.current.isRTL;
                    bands.forEach((one) => one.cancel());
                    bands = [];
                    shimmering = false;
                    early = null;
                    forgetLit();
                    view.dirty = true;
                }
                if ((live.current.disabled || flipped) && !arrived && !reopening) {
                    if (finger !== -1 && root.hasPointerCapture(finger))
                        root.releasePointerCapture(finger);
                    finger = -1;
                    trail = [];
                    root.style.cursor = '';
                    input = 'none';
                    setValue(0);
                    locked = false;
                    if (flipped) {
                        x.x = x.v = tail.x = tail.v = dragGoal = 0;
                        swell.x = swell.v = press.x = press.v = 0;
                    }
                }
                if (flipped) {
                    measure();
                    write();
                }
                syncShimmer();
                wake();
            },
        };
        root.addEventListener('pointerdown', onDown);
        root.addEventListener('pointermove', onMove);
        root.addEventListener('pointerup', onUp);
        root.addEventListener('pointercancel', onUp);
        root.addEventListener('keydown', onKeyDown);
        document.addEventListener('keydown', onAnyKey, true);
        root.addEventListener('keyup', onKeyUp);
        root.addEventListener('focusout', letGo);
        const io = new IntersectionObserver((entries) => {
            // One call can carry several changes, oldest first: the last one is where the glass is now.
            view.visible = entries[entries.length - 1].isIntersecting;
            // The thumb is glass at rest too: clear, then white and the fill's colour once confirmed.
            if (view.visible) {
                startLens();
                view.dirty = true;
                wake();
            }
            syncShimmer();
        });
        io.observe(root);
        const ro = new ResizeObserver(() => {
            measure();
            write();
            turning = null;
            if (lensOn)
                view.dirty = true;
            wake();
        });
        ro.observe(root);
        // A font that has loaded draws the lit label anew: its kept picture is taken again on the next frame drawn.
        document.fonts?.addEventListener('loadingdone', forgetLit);
        // The idle nudge: a small push the spring returns, until the thumb has been touched.
        const nudge = setInterval(() => {
            if (nudged || live.current.tokens.motion === false || !live.current.hint || !usable() || input !== 'none' || !view.visible || reduced.matches || document.hidden)
                return;
            x.v = 8 * d;
            wake();
        }, HINT_EVERY);
        measure();
        write();
        // The glass the thumb rests as (see `parts` on GlassView), and the clear glass it is while it is held.
        view.parts = live.current.rests === 'liquid' ? [] : ['face', 'lit'];
        engine?.add(view);
        engine?.prepare([]);
        return () => {
            engine?.remove(view);
            cancelAnimationFrame(raf);
            clearInterval(nudge);
            bands.forEach((one) => one.cancel());
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            io.disconnect();
            ro.disconnect();
            document.fonts?.removeEventListener('loadingdone', forgetLit);
            root.removeEventListener('pointerdown', onDown);
            root.removeEventListener('pointermove', onMove);
            root.removeEventListener('pointerup', onUp);
            root.removeEventListener('pointercancel', onUp);
            root.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('keydown', onAnyKey, true);
            root.removeEventListener('keyup', onKeyUp);
            root.removeEventListener('focusout', letGo);
            root.style.cursor = '';
            delete root.dataset.glassMoving;
            delete root.dataset.glassTraveling;
            root.style.removeProperty('--glass-slide-ink');
            controller.current = null;
        };
    }, []);
    const swap = touched ? { 'data-glass-in': '' } : {};
    const statusText = state === 'pending' ? (pendingLabel ?? '') : state === 'success' ? (successLabel ?? '') : '';
    // The last status stays written while the track opens again, so it leaves with the track's edge.
    if (statusText)
        lastStatus.current = statusText;
    const centered = 'absolute flex items-center justify-center overflow-hidden px-2';
    const stacked = 'absolute inset-0 flex items-center justify-center opacity-0';
    return ((0, jsx_runtime_1.jsxs)(slider_1.Slider, { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: rootRef, dir: effectiveDir, value: value, onValueChange: (next, details) => {
            if (controller.current?.sendTo(next))
                setValue(next);
            else
                details.cancel();
        }, step: 10, largeStep: 20, readOnly: state !== 'idle', disabled: disabled, format: statusText ? () => statusText : undefined, "aria-busy": state === 'pending', "data-glass-host": "", "data-glass-value": "0", style: { height }, "data-state": state, className: `relative isolate block w-full cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full font-medium whitespace-nowrap text-neutral-600 select-none not-data-[touched]:has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#3291FF] data-[readonly]:cursor-default data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 dark:text-neutral-300 ${s.host} ${className}`, children: [(0, jsx_runtime_1.jsx)(glass_layer_1.GlassStyles, {}), (0, jsx_runtime_1.jsx)(slider_1.SliderThumb, { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-label": children, "data-glass-skip": "", className: "pointer-events-none inset-0! m-0! size-full [translate:none]!" }), (0, jsx_runtime_1.jsx)("canvas", { ref: canvasRef, "aria-hidden": true, style: { position: 'absolute', zIndex: 30, maxWidth: 'none', pointerEvents: 'none', width: 0, height: 0 } }), (0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-slide": "track", className: "absolute inset-0", children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "bed", className: "absolute inset-x-0 -inset-y-2 rounded-full bg-black/[0.06] dark:bg-white/[0.1]", style: { clipPath, insetBlock: tokens.cssLength(-2 * pad), backgroundColor: tokens.trackColor } }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "done", style: fillStyle, className: `absolute inset-0 rounded-full opacity-0 ${fillClassName}` }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "status", style: { insetInlineEnd: '100%' }, className: "absolute top-0 flex h-full items-center pe-3 text-neutral-900 opacity-0 dark:text-white", children: (0, jsx_runtime_1.jsx)("span", { ...swap, children: lastStatus.current }, lastStatus.current) })] }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-slide": "label", style: { insetInlineStart: height, insetInlineEnd: 0, color: failed ? tokens.colorError : tokens.hintColor }, className: `${centered} inset-y-0 ${failed ? 'text-red-600 dark:text-red-400' : ''}`, children: shimmers ? (
                // The label dim, and over it the same label lit, under a mask shaped like the band of light.
                // Both wait off the label until the shimmer runs.
                (0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "relative", children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, style: { color: tokens.hintColor }, className: "motion-safe:text-neutral-400 dark:motion-safe:text-neutral-500", children: text }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "band", className: "absolute inset-0 [transform:translateX(-75%)] text-black motion-reduce:hidden dark:text-white", style: bandOf(text.length, tokens.pixels(SHIMMER.spread)), children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "absolute inset-0 [transform:translateX(75%)]", children: text }) })] })) : (text) }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-slide": "fill", className: `absolute overflow-hidden rounded-full ${s.fill} ${fillClassName}`, style: { ...fillStyle, clipPath, top: tokens.cssLength(-pad), insetInlineStart: inset, width: thumb, height: tokens.cssLength(diameter + 4 * pad) }, children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "copy", style: { height, insetInlineStart: tokens.cssLength(diameter + pad), top: inset }, className: centered, children: text }) }), (0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-slide": "thumb", style: { width: thumb, height: thumb, top: inset, insetInlineStart: inset }, className: `absolute z-40 flex items-center justify-center text-neutral-900 transition-colors duration-150 ${fill ? '[[data-glass-traveling]_&]:text-[color:var(--glass-slide-ink)]' : 'dark:[[data-glass-traveling]_&]:text-white'} [[data-glass-moving][data-state=idle][data-glass-tone=dark]:not([data-glass-traveling])_&]:text-white [&_svg]:shrink-0 ${s.thumb}`, children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "disc", className: `absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.14),0_3px_8px_rgb(0_0_0/0.12)] [[data-glass-moving]_&]:opacity-0` }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "mark", className: `relative flex ${mirror ? MARK_GLOW : ''}`, children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "glyph", className: "flex", children: icon != null ? (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: dir, children: icon }) : ((0, jsx_runtime_1.jsx)("svg", { "data-adhere-liquid-glass": '', ...tokens.attributes, ...svg, strokeWidth: "2.25", className: "[[data-glass-value]:not([data-glass-moving])_&]:text-[#171717]", children: (0, jsx_runtime_1.jsx)("path", { "data-glass-slide": "ink", d: markPath(0, isRTL) }) })) }) }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "spinner", className: stacked, children: (0, jsx_runtime_1.jsx)(Spinner, {}) }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-slide": "check", className: `${stacked} text-[color:var(--glass-slide-ink)]`, children: (0, jsx_runtime_1.jsx)("svg", { ...svg, strokeWidth: icon ? 2.5 : 2.25, children: (0, jsx_runtime_1.jsx)("path", { d: markPath(1, isRTL) }) }) })] }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, role: "status", className: "sr-only", children: statusText || (failed ? (errorLabel ?? '') : '') })] }));
}
exports.default = GlassSlideToConfirm;
