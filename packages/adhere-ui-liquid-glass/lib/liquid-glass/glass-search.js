'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEARCH = exports.SEARCH_QUICK = void 0;
exports.GlassSearch = GlassSearch;
const react_1 = require("react");
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassSearch — a search field that looks in several layers at once (apps, files, people: whatever
// you name) and opens into its results, one body of liquid glass throughout.
//
//   empty, waited on   [ Search          ] (A) (F) (P)   the layers bud off its end as droplets
//   typing             [ no|tes — Apps              ]    they melt back in; the best match completes the text
//   results            [ notes                      ]    the field grows down into the list, and the
//                      | Apps  Files  People        |    layers that answered line up as chips
//                      | Notes                      |
//
//   <GlassSearch
//     label="Search"
//     placeholder="Search"
//     layers={[
//       { value: 'apps', label: 'Apps', icon: <Grid />, items: [{ value: 'notes', label: 'Notes' }] },
//       { value: 'files', label: 'Files', icon: <Folder />, search: (query, signal) => findFiles(query, signal) },
//     ]}
//     onAction={(item, layer) => open(layer.value, item.value)}
//   />
//
// Typing looks in every layer and ranks what it finds; a layer with `search` answers when its
// promise settles, and its results join the list then. Press a droplet or a chip and the field
// looks in that layer alone (it shows in the field; Backspace in the empty field lets it go).
// Tab or the forward arrow (← in RTL) takes the completion, Enter runs the highlighted result, Escape empties the field.
// Once a chosen result's `onAction` has settled, the field empties.
// Left empty for `layersAfter` ms under focus or the pointer, the field lets its layers out: up to
// four bud off as droplets, as many as leave the field room to type in (the rest show as chips
// once there are results). Each droplet's icon rides with it and comes into focus as it lands.
// A placeholder that does not fit the field (it is at its narrowest with the droplets out) flows
// through it without end, as a marquee does.
// `arrive` plays the field's arrival when it mounts (out of a blur, a little large): for a field
// that is summoned, in a dialog or on a shortcut.
//
// UI SDK's Command owns the behaviour (the listbox, the highlight and arrow keys, Enter, the
// announcements, ARIA); the kit's engine owns the material. The field is a surface, droplets
// included: a press lights it where it lands and nothing is pulled. Needs @ui-sdk/core and
// @ui-sdk/react. Without WebGL2 it is a plain frosted field with round buttons at its end.
// COPY VERBATIM. MIT — https://github.com/bilalgursen/liquid-glass
const engine_1 = require("../theme/engine");
const components_1 = require("../theme/components");
const direction_1 = require("../theme/direction");
const context_1 = require("../theme/context");
const intl_1 = require("../intl");
const formSizes_1 = require("../theme/formSizes");
const command_1 = require("@ui-sdk/react/command");
const react_2 = require("react");
const engine_2 = require("./engine");
const glass_layer_1 = require("./glass-layer");
const glass_surface_1 = require("./glass-surface");
// The field is 48 px tall and so are its droplets. The engine draws four droplets at most.
const DROPLETS = 4;
/**
 * The field's own timing and measures, read on every render (the droplets' motion itself is the
 * engine's: BUD and SPRINGS.bud* in engine.ts). These values are the look: do not tune them casually.
 */
/**
 * The quick tempo (`tempo="quick"`, GlassTempo in engine.ts): Emil Kowalski's time for a list that
 * opens. Critically damped, the field is within 2% of its results by 250 ms and shut by 200 (about
 * 640 ms and 1.6 s by default); the text's room follows the droplets over 250 ms and 200.
 */
exports.SEARCH_QUICK = {
    opening: { mass: 1, stiffness: 545, damping: 47 },
    closing: { mass: 1, stiffness: 841, damping: 58 },
    rowMs: 250,
    rowBackMs: 200,
};
exports.SEARCH = {
    /** The gap between droplets, and between the field and the first one (px). */
    gap: formSizes_1.formSizes.GlassSearch.dropletGap,
    /** The field keeps at least this much of itself (px) when its droplets are out: fewer come out of a narrow one. */
    bodyMin: formSizes_1.formSizes.GlassSearch.bodyMin,
    /**
     * The field growing into its results, and shutting over them: its height rides a spring with
     * some weight. More `mass` makes it slower to start and to stop (and, past what `damping`
     * holds, it swings past its place before it settles); more `stiffness` pulls it there harder;
     * more `damping` calms it. Shutting is the softer of the two, so an emptied field never snaps.
     */
    opening: { mass: 7, stiffness: 586, damping: 132 },
    closing: { mass: 4, stiffness: 307, damping: 132 },
    /** Typed in while its droplets are out, the field takes them back in first: it opens this much later (ms). */
    meltMs: 91,
    /** The text's own room follows the field's end: over this long as the droplets come out (ms), and this long as they go back in. */
    rowMs: 500,
    rowBackMs: 248,
    /**
     * A droplet's icon rides with its droplet and comes in as it lands: it begins to show once the
     * droplet is `iconFrom` of the way out (0–1) and is all there at `iconTo`. On the way it fades
     * up, grows from its own centre (from `iconScale` × its size) and clears out of `iconBlur` px
     * of blur. Each droplet has its own way out, so the icons come in order.
     */
    iconFrom: 0.7,
    iconTo: 0.99,
    iconScale: 0.4,
    iconBlur: formSizes_1.formSizes.GlassSearch.iconBlur,
    /** A placeholder too long for the field flows through it at this speed (px a second), its two copies this far apart (px). */
    flowSpeed: 44,
    flowGap: formSizes_1.formSizes.GlassSearch.flowGap,
    /** With `arrive`: the field comes in over this long (ms), from this much larger (×). */
    arriveMs: 149,
    arriveScale: 1.1,
};
const ARRIVE_CSS = `
@keyframes glass-search-in{from{opacity:0;scale:var(--glass-search-from,1.1);filter:blur(calc(4 * var(--lg-unit, 1px)))}}
[data-glass-arrive]{animation:glass-search-in var(--glass-search-ms,149ms) cubic-bezier(.2,.9,.3,1.12)}
@keyframes glass-search-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-arrive]{animation:glass-search-fade .15s ease-out}}
`;
// The field's own glass, under yours: Button's glass with a frosted face that takes only a
// quarter of the kit's light (inner shading, the reflection across the top, the caustic), a
// hairline of dark on its very edge, and vivid colour through it. Inside that hairline its rim is
// a button's: no line of its own, only the light. The rim
// keeps its light, which leans towards the pointer as it moves around the field: that is why
// `light` stays as it is and only the face's shares are turned down. Its shadow is Card's: as
// soft, as deep and as faint, whatever the field's own height (Card casts its in CSS; here the
// glass casts it, so it follows the droplets too), and it begins right at the field's edge.
const OPTICS = {
    outlineColor: '#000000',
    outlineAlpha: 0.13,
    outlineWidth: 0.85,
    inner: 0.25,
    reflection: 0.25,
    caustic: 0.25,
    rim: 0.75,
    mirror: 0.25,
    saturation: 2,
    shadow: 1.74,
    shadowSoftness: 4.17,
    shadowOffset: 1.82,
    shadowFlush: true,
};
// The look before the glass draws (first paint, and the permanent look without WebGL2).
const fallback = {
    // Text follows the glass's own tone once it draws, so it reads on any backdrop.
    clear: 'border border-black/10 bg-white/70 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
    tinted: '',
};
const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const Lens = () => ((0, jsx_runtime_1.jsxs)("svg", { "data-adhere-liquid-glass": '', ...svg, className: "size-[18px] shrink-0 opacity-60", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "11", cy: "11", r: "7" }), (0, jsx_runtime_1.jsx)("path", { d: "m20 20-3.5-3.5" })] }));
// Letters compare without case or accents (ç = c, İ = i), so "sik" finds "Şikâyet".
const fold = (text) => text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .toLowerCase();
/** How well a result answers what was typed: 0 = not at all. The start of the label counts most, then the start of a word, then anywhere, then a keyword. */
function rank(item, typed) {
    if (!typed)
        return 1;
    const text = fold(item.label);
    if (text.startsWith(typed))
        return 5;
    if (text.split(/[\s\-_./]+/).some((word) => word.startsWith(typed)))
        return 4;
    if (text.includes(typed))
        return 3;
    if (item.keywords?.some((word) => fold(word).includes(typed)))
        return 2;
    return 0;
}
function GlassSearch(props) {
    return ((0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: props.dir, children: (0, jsx_runtime_1.jsx)(GlassSearchField, { ...props }) }));
}
function GlassSearchField({ layers, label, placeholder, onAction, onQueryChange, defaultLayer = null, onLayerChange, layersAfter = 2000, arrive = false, empty: ownEmpty, limit = 50, material: ownMaterial, surface, tint: ownTint, blur: ownBlur, optics, tempo, className = '', }) {
    const Intl = (0, intl_1.useIntl)();
    const empty = ownEmpty === undefined ? Intl.get('no_results') : ownEmpty;
    const tokens = (0, context_1.useGlassTokens)('GlassSearch');
    const material = ownMaterial ?? tokens.glassMaterial ?? 'clear';
    const { dimensions: dims, pixels, cssLength } = tokens;
    const MELT_MS = exports.SEARCH.meltMs;
    const GAP = pixels(dims.dropletGap);
    const BODY_MIN = pixels(dims.bodyMin);
    const row = (0, react_2.useRef)(null);
    const [measured, setMeasured] = (0, react_2.useState)(0);
    const designHeight = tokens.dimensionOverrides?.height ?? tokens.controlHeight ?? dims.height;
    const fieldHeight = cssLength(designHeight);
    // The host grows with its results. Only the stationary input row gives the true resting height.
    const HEIGHT = measured || pixels(typeof designHeight === 'number' ? designHeight : dims.height);
    const fade = cssLength(`${dims.flowFade}px`);
    const maskImage = `linear-gradient(to right, transparent, #000 ${fade}, #000 calc(100% - ${fade}), transparent)`;
    const maxHeight = `min(${cssLength(`${dims.resultsMaxHeight}px`)}, 60vh)`;
    const quick = (0, glass_layer_1.useGlassTempo)(tempo ?? tokens.glassTempo) === 'quick';
    const time = (0, react_2.useMemo)(() => {
        const defaults = quick ? exports.SEARCH_QUICK : exports.SEARCH;
        const bounds = { mass: [0.05, 100], stiffness: [1, 5000], damping: [0.05, 500] };
        return {
            opening: (0, engine_1.tune)(defaults.opening, tokens.opening, bounds),
            closing: (0, engine_1.tune)(defaults.closing, tokens.closing, bounds),
            rowMs: tokens.motion === false ? 0 : tokens.rowMs ?? defaults.rowMs,
            rowBackMs: tokens.motion === false ? 0 : tokens.rowBackMs ?? defaults.rowBackMs,
        };
    }, [quick, tokens]);
    // Yours over the field's own.
    // (A tint, a frost or optics of yours are those of `liquid`.)
    const made = (0, glass_surface_1.useGlassSurface)(surface, tokens.glassSurface ?? (ownTint === undefined && ownBlur === undefined && !optics && tokens.glassTint === undefined && tokens.glassBlur === undefined && !tokens.optics ? glass_surface_1.DEFAULT_SURFACE : 'liquid'));
    const tint = ownTint ?? tokens.glassTint ?? 0.74;
    const blur = ownBlur ?? tokens.glassBlur ?? 3.5;
    const glass = (0, react_2.useMemo)(() => {
        const tuned = (0, components_1.componentOptics)(OPTICS, tokens, optics);
        return { ...OPTICS, ...tuned, dark: { ...OPTICS.dark, ...tuned?.dark } };
    }, [tokens, optics]);
    const [controller] = (0, react_2.useState)(command_1.createCommandController);
    const [query, setQuery] = (0, react_2.useState)('');
    const revision = (0, react_2.useRef)(0);
    const [layer, setLayer] = (0, react_2.useState)(defaultLayer);
    const chosen = layers.find((l) => l.value === layer) ?? null;
    // Looking: something is typed, or one layer is chosen (it lists what it has).
    const active = query !== '' || chosen !== null;
    const pick = (next) => {
        revision.current++;
        setLayer(next);
        onLayerChange?.(next);
        controller.focus();
    };
    const type = (next) => {
        revision.current++;
        setQuery(next);
        onQueryChange?.(next);
    };
    // Layers that answer later. What one sent last stays listed until its next answer arrives.
    const [remote, setRemote] = (0, react_2.useState)({});
    const [waiting, setWaiting] = (0, react_2.useState)(0);
    const layersRef = (0, react_2.useRef)(layers);
    layersRef.current = layers;
    (0, react_2.useEffect)(() => {
        if (!active) {
            setRemote({});
            return;
        }
        const asked = layersRef.current.filter((l) => l.search && (!layer || l.value === layer));
        if (!asked.length)
            return;
        const abort = new AbortController();
        let live = true;
        setWaiting(asked.length);
        for (const l of asked) {
            Promise.resolve()
                .then(() => l.search(query, abort.signal))
                .then((items) => live && setRemote((before) => ({ ...before, [l.value]: items })), () => { })
                .finally(() => live && setWaiting((n) => n - 1));
        }
        return () => {
            live = false;
            abort.abort();
            setWaiting(0);
        };
    }, [query, layer, active]);
    const { rows, answered } = (0, react_2.useMemo)(() => {
        if (!active)
            return { rows: [], answered: new Set() };
        const typed = fold(query.trim());
        const seen = new Set();
        const found = [];
        for (const l of layers) {
            if (chosen && l !== chosen)
                continue;
            const own = (l.items ?? []).map((item) => ({ item, score: rank(item, typed) }));
            // A layer that searched for itself has matched already: its results are only ranked.
            const sent = (remote[l.value] ?? []).map((item) => ({ item, score: Math.max(1, rank(item, typed)) }));
            for (const { item, score } of [...own, ...sent]) {
                const key = `${l.value}:${item.value}`;
                if (score <= 0 || seen.has(key))
                    continue;
                seen.add(key);
                found.push({ key, item, layer: l, score });
            }
        }
        // The best first; equals keep the layers' order. Every layer that answered is named, also one whose results the limit left out.
        return { rows: found.sort((a, b) => b.score - a.score).slice(0, Math.max(1, limit)), answered: new Set(found.map((row) => row.layer)) };
    }, [active, query, layers, chosen, remote, limit]);
    // The layers that answered, as chips: a press narrows the search to one.
    const chips = (0, react_2.useMemo)(() => (chosen ? [] : layers.filter((l) => answered.has(l))), [chosen, layers, answered]);
    const top = rows[0];
    // The best match completes what is typed, when it begins with it.
    const completion = top && query && query.length < 32 && top.item.label.length > query.length && fold(top.item.label.slice(0, query.length)) === fold(query) ? top.item.label.slice(query.length) : '';
    const loading = waiting > 0;
    const open = active && (rows.length > 0 || !loading);
    // Closing, the results stay in the glass until it has shut over them: the edge cuts them, they do not fade.
    const [was, setWas] = (0, react_2.useState)(open);
    const [leaving, setLeaving] = (0, react_2.useState)(false);
    if (was !== open) {
        setWas(open);
        setLeaving(!open);
    }
    const last = (0, react_2.useRef)({ rows, chips, root: !chosen });
    if (open)
        last.current = { rows, chips, root: !chosen };
    const shown = open ? { rows, chips, root: !chosen } : last.current;
    // The results' own height: the field grows by it. And the field's width: it decides how many droplets fit.
    const body = (0, react_2.useRef)(null);
    const [bodyHeight, setBodyHeight] = (0, react_2.useState)(0);
    const [width, setWidth] = (0, react_2.useState)(0);
    (0, react_2.useEffect)(() => {
        const el = body.current;
        const host = el?.closest('[data-glass-host]');
        if (!el || !host)
            return;
        const rest = row.current;
        const ro = new ResizeObserver(() => {
            if (rest)
                setMeasured(parseFloat(getComputedStyle(rest).height) || 0);
            setBodyHeight(el.offsetHeight);
            setWidth(host.offsetWidth);
        });
        ro.observe(el);
        if (rest)
            ro.observe(rest);
        ro.observe(host);
        return () => ro.disconnect();
    }, []);
    // The layers bud off once the empty field has been waited on, under focus or the pointer.
    const [focused, setFocused] = (0, react_2.useState)(false);
    const [hovered, setHovered] = (0, react_2.useState)(false);
    const [rested, setRested] = (0, react_2.useState)(false);
    // As many droplets as leave the field room to type in; fewer than two are none (the chips still name every layer).
    const fit = Math.min(DROPLETS, Math.floor((width - BODY_MIN) / (HEIGHT + GAP)));
    const droplets = layers.length > 1 && fit > 1 ? layers.slice(0, fit) : [];
    const waitable = (focused || hovered) && !active && droplets.length > 0;
    (0, react_2.useEffect)(() => {
        if (!waitable) {
            setRested(false);
            return;
        }
        const id = setTimeout(() => setRested(true), Math.max(0, layersAfter));
        return () => clearTimeout(id);
    }, [waitable, layersAfter]);
    const apart = waitable && rested;
    const room = droplets.length * (HEIGHT + GAP);
    // How far an icon is into focus (0–1 once clamped), from how far out its droplet is.
    const focus = `(var(--glass-drop-out, 1) - ${exports.SEARCH.iconFrom}) / ${Math.max(0.01, exports.SEARCH.iconTo - exports.SEARCH.iconFrom)}`;
    // The droplets on their way back in: the body is still short of its end, so the field waits for it before it opens.
    const [wasApart, setWasApart] = (0, react_2.useState)(apart);
    const [melting, setMelting] = (0, react_2.useState)(false);
    if (wasApart !== apart) {
        setWasApart(apart);
        setMelting(!apart);
    }
    (0, react_2.useEffect)(() => {
        if (!melting)
            return;
        const id = setTimeout(() => setMelting(false), MELT_MS);
        return () => clearTimeout(id);
    }, [melting, MELT_MS]);
    // The field's height rides a spring (SEARCH.opening / SEARCH.closing): it grows into its
    // results once the droplets are back in, and shuts over them. Written straight to the host,
    // frame by frame, on the engine's frame (before the glass draws, so the glass has the host's
    // size of that same frame); the glass follows the host's size. Once shut, the results it kept
    // are let go. Open, a new count of results (typing) gives the field its new height at once: a
    // key is pressed many times, and the field would glide under every one of them.
    const host = (0, react_2.useRef)(null);
    const { dir, isRTL } = (0, direction_1.useDirection)(undefined, host);
    const clip = (0, react_2.useRef)(null);
    const tall = (0, react_2.useRef)({ x: HEIGHT, v: 0 });
    const goal = HEIGHT + (open && !melting ? bodyHeight : 0);
    (0, react_2.useEffect)(() => {
        const el = host.current;
        const inside = clip.current;
        if (!el || !inside)
            return;
        const spring = tall.current;
        const land = () => {
            spring.x = goal;
            spring.v = 0;
            el.style.height = inside.style.height = `${goal}px`;
            el.dispatchEvent(new Event('glass-measure'));
            if (!open)
                setLeaving(false);
        };
        if ((!open && !leaving) || tokens.motion === false || matchMedia('(prefers-reduced-motion: reduce)').matches)
            return land();
        // Already open and at rest, or open and the results are gone: the new height at once.
        const growing = Math.abs(spring.v) > 0.5;
        if (open && !growing && spring.x > HEIGHT + 0.5)
            return land();
        const advance = (dt) => {
            const { mass, stiffness, damping } = open ? time.opening : time.closing;
            const m = Math.max(0.05, mass);
            const k = Math.max(1, stiffness);
            const moving = (0, engine_2.stepSpring)(spring, goal, { omega: Math.sqrt(k / m), zeta: Math.max(0.05, damping) / (2 * Math.sqrt(k * m)) }, Math.min(dt, 1 / 30));
            // What cuts the results stays a frame behind the host, so they never show past the glass
            // on a frame the glass is late for.
            inside.style.height = el.style.height;
            // A swing past the shut field is held just short of it: the field never thins to a line.
            el.style.height = `${Math.max(HEIGHT * 0.85, spring.x).toFixed(2)}px`;
            el.dispatchEvent(new Event('glass-measure'));
            if (!moving)
                land();
            return moving;
        };
        let done = false;
        const engine = (0, engine_2.getGlassEngine)();
        if (engine) {
            const release = engine.drive((dt) => !done && advance(dt));
            return () => {
                done = true;
                release();
            };
        }
        // Without the engine (no WebGL2: a plain field), on frames of its own.
        let raf = 0;
        let last = 0;
        const tick = (now) => {
            const dt = last ? (now - last) / 1000 : 1 / 60;
            last = now;
            if (advance(dt))
                raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [goal, open, leaving, time, HEIGHT, tokens.motion]);
    // The placeholder is the field's own text (not the input's), so one too long for the field can
    // flow through it: measured against the room the text has, which narrows as the droplets come out.
    const room2 = (0, react_2.useRef)(null);
    const sizer = (0, react_2.useRef)(null);
    const [flow, setFlow] = (0, react_2.useState)(0);
    (0, react_2.useEffect)(() => {
        const box = room2.current;
        const text = sizer.current;
        if (!box || !text)
            return;
        const measure = () => setFlow(text.offsetWidth > box.clientWidth + 0.5 ? text.offsetWidth : 0);
        const ro = new ResizeObserver(measure);
        ro.observe(box);
        ro.observe(text);
        return () => ro.disconnect();
    }, []);
    const onKeyDown = (e) => {
        if (e.nativeEvent.isComposing || e.keyCode === 229)
            return;
        const input = e.currentTarget;
        const atEnd = input.selectionStart === query.length && input.selectionEnd === query.length;
        if (completion && top && ((e.key === 'Tab' && !e.shiftKey) || (e.key === (isRTL ? 'ArrowLeft' : 'ArrowRight') && atEnd))) {
            e.preventDefault();
            type(top.item.label);
        }
        else if (e.key === 'Backspace' && !query && chosen) {
            e.preventDefault();
            pick(null);
        }
        else if (e.key === 'Escape' && (query || chosen)) {
            e.preventDefault();
            if (query)
                type('');
            else
                pick(null);
        }
    };
    // A press on the field's own glass (not on a button or a result) goes to the text.
    const onPointerDown = (e) => {
        if (e.target instanceof Element && e.target.closest('button, input, [role="option"]'))
            return;
        e.preventDefault();
        controller.focus();
    };
    const line = (row, rootList) => ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: "grid size-7 shrink-0 place-items-center [&_svg]:size-5", children: row.item.icon ?? row.layer.icon }), (0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "min-w-0 flex-1", children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "block truncate text-[15px] leading-5 font-medium", children: row.item.label }), row.item.description && (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "block truncate text-xs leading-4 opacity-60", children: row.item.description })] }), rootList && (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "shrink-0 pe-1 text-xs opacity-50", children: row.layer.label })] }));
    const rowClass = 'flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-1.5 outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-current/10 data-[pending]:opacity-60';
    // The layers are searched and ranked here: UI SDK keeps every result it is given.
    return ((0, jsx_runtime_1.jsxs)(command_1.Command, { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: dir, pendingAnnouncement: Intl.get('loading'), controller: controller, query: query, onQueryChange: type, filter: false, status: loading ? 'loading' : 'idle', onAction: (value) => {
            const row = rows.find((r) => r.key === value);
            if (!row)
                return;
            const selected = ++revision.current;
            const result = onAction?.(row.item, row.layer);
            // The result is found: the field empties once its action has settled (a failed one keeps the text).
            Promise.resolve(result).then(() => {
                if (selected === revision.current)
                    type('');
            }, () => { });
            return result;
        }, onFocus: () => setFocused(true), onBlur: (e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false), onPointerEnter: (e) => e.pointerType === 'mouse' && setHovered(true), onPointerLeave: () => setHovered(false), "data-glass-arrive": arrive ? '' : undefined, style: { height: fieldHeight, width: /(^|\s)!?w-/.test(className) ? undefined : cssLength(tokens.dimensionOverrides?.width), ...(arrive ? { '--glass-search-from': exports.SEARCH.arriveScale, '--glass-search-ms': `${exports.SEARCH.arriveMs}ms` } : {}) }, className: `relative h-12 w-80 max-w-full ${open || leaving ? 'z-20' : ''} ${className}`, children: [arrive && ((0, jsx_runtime_1.jsx)("style", { href: "liquid-glass-search", precedence: "default", children: ARRIVE_CSS })), (0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: host, "data-glass-host": "", "data-state": open ? 'open' : 'closed', onPointerDown: onPointerDown, className: `group/glass absolute inset-x-0 top-0 h-12 cursor-text rounded-[24px] text-[16px] ${fallback[material]}`, children: [(0, jsx_runtime_1.jsx)(glass_layer_1.GlassLayer, { glassTokens: tokens, material: material, surface: made, tint: tint, blur: blur, swell: false, droplet: apart ? 'apart' : 'merged', restHeight: HEIGHT, optics: glass }), (0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: clip, className: "absolute inset-x-0 top-0 h-12 overflow-hidden rounded-[inherit]", children: [(0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: row, className: "flex h-12 items-center gap-2.5 ps-4 transition-[padding] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", style: { height: fieldHeight, paddingInlineEnd: apart ? room + GAP : cssLength(dims.endPadding), transitionDuration: `${apart ? time.rowMs : time.rowBackMs}ms` }, children: [(0, jsx_runtime_1.jsx)(Lens, {}), chosen && ((0, jsx_runtime_1.jsxs)("button", { "data-adhere-liquid-glass": '', ...tokens.attributes, type: "button", "aria-label": chosen.label, "aria-pressed": "true", onClick: () => pick(null), className: "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-current/10 pe-2.5 ps-2 text-[13px] font-medium outline-none select-none hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-3.5 [&_svg]:shrink-0", children: [chosen.icon, chosen.label] })), (0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: room2, className: "relative h-full min-w-0 flex-1", children: [(0, jsx_runtime_1.jsx)(command_1.CommandInput, { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-label": label, render: (0, jsx_runtime_1.jsx)("input", { "aria-expanded": open }), placeholder: placeholder, onKeyDown: onKeyDown, autoComplete: "off", autoCorrect: "off", spellCheck: false, enterKeyHint: "search", className: "relative h-full w-full bg-transparent font-medium outline-none placeholder:text-transparent" }), placeholder && ((0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: "pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre text-current/50", style: flow && !query ? { maskImage, WebkitMaskImage: maskImage } : undefined, children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: sizer, className: "invisible absolute", children: placeholder }), query ? null : flow ? ((0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-marquee": "", className: "flex w-max", style: { '--glass-marquee-duration': `${((flow + pixels(dims.flowGap)) / Math.max(1, pixels(tokens.flowSpeed ?? exports.SEARCH.flowSpeed))).toFixed(2)}s` }, children: [0, 1].map((half) => ((0, jsx_runtime_1.jsx)("span", { style: { paddingInlineEnd: cssLength(dims.flowGap) }, children: placeholder }, half))) })) : (placeholder)] })), completion && ((0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: "pointer-events-none absolute inset-0 flex items-center overflow-hidden font-medium whitespace-pre", children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "invisible", children: query }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "rounded-[5px] bg-current/15", children: completion }), (0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "truncate font-normal opacity-50", children: [" \u2014 ", top.layer.label] })] }))] }), open && top && !melting && ((0, react_1.createElement)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, key: top.key, "aria-hidden": true, className: "grid size-6 shrink-0 place-items-center [&_svg]:size-5" }, top.item.icon ?? top.layer.icon))] }), (0, jsx_runtime_1.jsxs)("div", { ref: body, style: { backgroundColor: tokens.resultBg }, children: [(open || leaving) && (0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: `mx-4 h-px bg-current/10 transition-opacity duration-200 ease-out ${open ? 'opacity-100' : 'opacity-0'}` }), (open || leaving) && shown.chips.length > 1 && ((0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "flex gap-1.5 overflow-x-auto px-3 pt-2.5 [scrollbar-width:none]", children: shown.chips.map((l) => ((0, react_1.createElement)("button", { "data-adhere-liquid-glass": '', ...tokens.attributes, key: l.value, type: "button", "data-glass-pick": "", "aria-pressed": "false", tabIndex: open ? 0 : -1, onClick: () => pick(l.value), className: "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-current/10 pe-2.5 ps-2 text-[13px] font-medium whitespace-nowrap outline-none select-none hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-3.5 [&_svg]:shrink-0" },
                                            l.icon,
                                            l.label))) })), (0, jsx_runtime_1.jsx)(command_1.CommandList, { "data-adhere-liquid-glass": '', ...tokens.attributes, style: { maxHeight }, className: `overflow-y-auto overscroll-contain outline-none ${open && rows.length ? 'p-1.5' : ''}`, children: open &&
                                            rows.map((row) => ((0, react_1.createElement)(command_1.CommandItem, { "data-adhere-liquid-glass": '', ...tokens.attributes, key: row.key, value: row.key, label: row.item.label, disabled: row.item.disabled, "data-glass-item": "", className: rowClass }, line(row, shown.root)))) }), leaving && shown.rows.length > 0 && ((0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, style: { maxHeight }, className: "overflow-hidden p-1.5", children: shown.rows.map((row, i) => ((0, react_1.createElement)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, key: row.key, "data-highlighted": i === 0 ? '' : undefined, className: rowClass }, line(row, shown.root)))) })), open && !loading && rows.length === 0 && ((0, jsx_runtime_1.jsx)(command_1.CommandEmpty, { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "px-4 py-6 text-center text-sm opacity-60", children: empty }))] })] }), droplets.map((l, i) => ((0, react_1.createElement)("button", { "data-adhere-liquid-glass": '', ...tokens.attributes, key: l.value, type: "button", "data-glass-drop": "", "aria-label": l.label, title: l.label, "aria-pressed": "false", "aria-hidden": !apart || undefined, tabIndex: apart ? 0 : -1, onClick: () => pick(l.value), style: { width: HEIGHT, height: HEIGHT, insetInlineEnd: (droplets.length - 1 - i) * (HEIGHT + GAP), translate: 'var(--glass-drop-x, 0px) 0', scale: 'var(--glass-drop-size, 1)' }, className: `absolute top-0 grid size-12 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-5 ${apart ? '' : 'pointer-events-none [[data-glass-host]:not([data-glass-ready])_&]:opacity-0'}` },
                        (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-fallback": "", className: "absolute inset-0 -z-10 rounded-full border border-black/10 bg-white/70 backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70" }),
                        (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: "grid place-items-center", style: { opacity: `clamp(0, ${focus}, 1)`, scale: `calc(${exports.SEARCH.iconScale} + ${1 - exports.SEARCH.iconScale} * clamp(0, ${focus}, 1))`, filter: `blur(calc((1 - clamp(0, ${focus}, 1)) * ${cssLength(`${dims.iconBlur}px`)}))` }, children: l.icon }))))] })] }));
}
exports.default = GlassSearch;
