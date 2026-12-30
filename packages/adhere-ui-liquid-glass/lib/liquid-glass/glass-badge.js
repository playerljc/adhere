'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassBadge = GlassBadge;
const react_1 = require("react");
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassBadge — a small tinted glass drop with text flowing through it ("New ▪ New ▪ …").
// The text is drawn beneath the glass, so the rim bends the letters as they pass; what
// sits behind the badge (a card corner) shows through, softly blurred.
//
//   <div className="relative">
//     <Card />
//     <GlassBadge className="absolute -top-2 -right-2">New</GlassBadge>
//   </div>
//
// Colour: the badge's own CSS background (default blue) and text colour. Hovering the
// badge's positioned parent speeds the flow up. Reduced motion: still, centred text.
// Without WebGL2 a CSS marquee runs instead. COPY VERBATIM. MIT.
const context_1 = require("../theme/context");
const direction_1 = require("../theme/direction");
const react_2 = require("react");
const dom_snapshot_1 = require("./dom-snapshot");
const glass_layer_1 = require("./glass-layer");
const engine_1 = require("./engine");
const OPTION_UNITS = 80;
const OPTICS = (OPTION_UNITS * 1.35) / 120;
const HOVER_SPEED = 3.5;
const HOVER_ACCEL = 1.6;
function GlassBadge({ children, dotColor: ownDot, speed: ownSpeed, tint: ownTint, className = '', dir }) {
    const tokens = (0, context_1.useGlassTokens)('GlassBadge');
    const dotColor = ownDot ?? tokens.dotColor;
    const speed = tokens.motion === false ? 0 : ownSpeed ?? Math.max(0, tokens.speed ?? 0.4);
    const tint = ownTint ?? tokens.glassTint ?? 0.82;
    const hoverSpeed = tokens.hoverSpeed ?? HOVER_SPEED;
    const acceleration = tokens.hoverAcceleration ?? HOVER_ACCEL;
    const canvasRef = (0, react_2.useRef)(null);
    const { dir: effectiveDir, direction, isRTL } = (0, direction_1.useDirection)(dir, canvasRef);
    (0, react_2.useEffect)(() => {
        const canvas = canvasRef.current;
        const host = canvas?.parentElement;
        const ctx = canvas?.getContext('2d');
        const engine = (0, engine_1.getGlassEngine)();
        if (!canvas || !host || !ctx || !engine)
            return;
        let w = 0;
        let h = 0;
        let surface = [1, 1, 1];
        let paint = 'blue';
        let ink = 'white';
        let dot = 'white';
        let font = '600 12px sans-serif';
        let offset = 0;
        let still = false;
        let rate = 1;
        let hovered = false;
        const snap = { canvas: document.createElement('canvas'), small: document.createElement('canvas'), stale: true, at: 0 };
        const measure = () => {
            w = host.offsetWidth;
            h = host.offsetHeight;
            const s = engine.resolveColor((0, engine_1.surfaceColorOf)(host.parentElement));
            surface = [s[0], s[1], s[2]];
            const had = 'glassReady' in host.dataset;
            if (had)
                delete host.dataset.glassReady;
            const st = getComputedStyle(host);
            const p = engine.resolveColor(st.backgroundColor);
            if (had)
                host.dataset.glassReady = '';
            paint = (0, engine_1.rgbCss)([p[0], p[1], p[2]]);
            ink = st.color;
            dot = dotColor ?? st.color;
            font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
            snap.stale = true;
        };
        const view = {
            physics: (0, engine_1.resolvePhysics)(tokens.glassPhysics),
            scopeId: tokens.scopeId,
            motion: tokens.motion,
            canvas,
            ctx,
            dirty: true,
            visible: false,
            step: (dt, reduced) => {
                still = reduced || speed === 0;
                if (still || !view.visible)
                    return false;
                rate += ((hovered ? hoverSpeed : 1) - rate) * Math.min(1, dt * acceleration);
                offset += dt * speed * rate;
                return true;
            },
            lens: (refresh) => {
                if (refresh || !w)
                    measure();
                if (w < 2 || h < 2)
                    return null;
                const padX = 6;
                const padTop = 8;
                const padBottom = Math.round(h * 0.9 + 6);
                const box = host.getBoundingClientRect();
                return {
                    left: -padX,
                    top: -padTop,
                    width: w + 2 * padX,
                    height: h + padTop + padBottom,
                    unit: h / OPTION_UNITS,
                    cx: padX + w / 2,
                    cy: padTop + h / 2,
                    hx: w / 2,
                    hy: h / 2,
                    radius: 999,
                    bodyX: 0,
                    bevel: OPTION_UNITS * 0.42,
                    shadow: 0.1 * (tokens.glassShadow ?? 1),
                    shadowSoftness: 30 * OPTICS,
                    shadowOffset: 12 * OPTICS,
                    strength: 1,
                    color: surface,
                    surface,
                    edgeClear: 0,
                    refraction: {
                        paint: (back) => {
                            const dpr = back.getTransform().a;
                            back.translate(padX, padTop);
                            // What sits behind the badge, painted at a quarter resolution: a cheap blur.
                            const now = performance.now();
                            const W = back.canvas.width;
                            const H = back.canvas.height;
                            if (snap.stale || now - snap.at > 500) {
                                snap.stale = false;
                                snap.at = now;
                                const sw = Math.max(1, Math.round(W / 4));
                                const sh = Math.max(1, Math.round(H / 4));
                                snap.small.width = sw;
                                snap.small.height = sh;
                                const sc = snap.small.getContext('2d');
                                if (sc) {
                                    sc.setTransform(dpr / 4, 0, 0, dpr / 4, (padX * dpr) / 4, (padTop * dpr) / 4);
                                    sc.fillStyle = (0, engine_1.rgbCss)(surface);
                                    sc.fillRect(-padX, -padTop, W, H);
                                    const root = host.offsetParent ?? document.body;
                                    (0, dom_snapshot_1.drawDom)(sc, root, {
                                        origin: { left: box.left, top: box.top },
                                        region: { left: box.left - padX, top: box.top - padTop, right: box.right + padX, bottom: box.bottom + padBottom },
                                        skip: (el) => el === host,
                                        onStale: () => {
                                            snap.stale = true;
                                            view.dirty = true;
                                            engine.wake();
                                        },
                                    });
                                }
                            }
                            back.save();
                            back.setTransform(1, 0, 0, 1, 0, 0);
                            back.imageSmoothingQuality = 'high';
                            back.drawImage(snap.small, 0, 0, W, H);
                            back.restore();
                            back.globalAlpha = tint;
                            back.fillStyle = paint;
                            back.fillRect(-padX, -padTop, w + 2 * padX, h + padTop + padBottom);
                            back.globalAlpha = 1;
                            back.font = font;
                            back.direction = direction;
                            back.textBaseline = 'middle';
                            back.fillStyle = ink;
                            const mid = h / 2 + 0.5;
                            if (still) {
                                back.textAlign = 'center';
                                back.fillText(children, w / 2, mid);
                                return;
                            }
                            const dotSize = tokens.pixels(tokens.dimensions.dotSize);
                            const padding = tokens.pixels(tokens.dimensions.textPadding) + dotSize / 2;
                            const tw = Math.max(1, back.measureText(children).width + 2 * padding);
                            back.textAlign = 'start';
                            for (let x = -((offset % 1) * tw) - tw; x < w + tw; x += tw) {
                                const dotX = isRTL ? w - x : x;
                                back.fillStyle = ink;
                                back.fillText(children, dotX + (isRTL ? -padding : padding), mid);
                                back.fillStyle = dot;
                                back.fillRect(dotX - dotSize / 2, mid - dotSize / 2, dotSize, dotSize);
                            }
                        },
                        refract: 22 * OPTICS * (tokens.glassRefraction ?? 1),
                        magnify: 0.1,
                        dispersion: tokens.glassDispersion ?? 0.12,
                        blurCenter: 0,
                        blurEdge: 2.2,
                        frost: 0,
                    },
                    cursorLight: true,
                    pointerLight: true,
                    // What the rim of a clear badge mirrors: the page around it. A badge in its own
                    // colour (`tint` above a clear button's 0.6) mirrors nothing.
                    reflection: tint > 0.6
                        ? undefined
                        : {
                            height: h,
                            paint: (around, reach) => {
                                (0, dom_snapshot_1.drawAround)(around, document.body, { left: box.left - padX, top: box.top - padTop, width: w + 2 * padX, height: h + padTop + padBottom }, reach, {
                                    skip: (el) => el === host || el.hasAttribute('data-glass-skip'),
                                    onStale: dirty,
                                });
                            },
                        },
                    screenX: box.left + w / 2,
                    screenY: box.top + h / 2,
                };
            },
            drawn: () => {
                host.dataset.glassReady = '';
            },
            lost: () => {
                delete host.dataset.glassReady;
            },
        };
        const dirty = () => {
            view.dirty = true;
            engine.wake();
        };
        const io = new IntersectionObserver((entries) => {
            // One call can carry several changes, oldest first: the last one is where the glass is now.
            view.visible = entries[entries.length - 1].isIntersecting;
            dirty();
        });
        io.observe(host);
        const ro = new ResizeObserver(dirty);
        ro.observe(host);
        const parent = host.offsetParent;
        if (parent)
            ro.observe(parent);
        const enter = (e) => {
            if (e.pointerType === 'mouse')
                hovered = true;
        };
        const leave = () => {
            hovered = false;
        };
        parent?.addEventListener('pointerenter', enter);
        parent?.addEventListener('pointerleave', leave);
        view.parts = [];
        engine.add(view);
        return () => {
            engine.remove(view);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            io.disconnect();
            ro.disconnect();
            parent?.removeEventListener('pointerenter', enter);
            parent?.removeEventListener('pointerleave', leave);
            delete host.dataset.glassReady;
        };
    }, [children, dotColor, speed, tint, hoverSpeed, acceleration, tokens, direction, isRTL]);
    return ((0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: effectiveDir, "data-glass-host": "", style: { backgroundColor: tokens.colorPrimary, color: tokens.colorTextLightSolid, ['--glass-badge-height']: tokens.cssLength(`${tokens.dimensions.height}px`), ['--glass-badge-width']: tokens.cssLength(`${tokens.dimensions.width}px`) }, className: `pointer-events-none inline-flex h-(--glass-badge-height) w-(--glass-badge-width) items-center overflow-visible rounded-full bg-[#3291FF] text-xs leading-none font-semibold tracking-[-0.01em] [:where(&)]:text-white ${className}`, children: [(0, jsx_runtime_1.jsx)(glass_layer_1.GlassStyles, {}), (0, jsx_runtime_1.jsx)("canvas", { ref: canvasRef, "aria-hidden": true, style: { position: 'absolute', maxWidth: 'none', pointerEvents: 'none', width: 0, height: 0 } }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "sr-only", children: children }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-fallback": "", className: "flex w-full overflow-hidden rounded-full [mask-image:linear-gradient(to_right,transparent,#000_18%,#000_82%,transparent)] motion-reduce:hidden", children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-marquee": "", style: { animationDuration: speed && (tokens.speed !== undefined || ownSpeed !== undefined) ? `${1 / speed}s` : undefined, animationPlayState: speed ? undefined : 'paused' }, className: "flex w-max shrink-0 items-center", children: Array.from({ length: 4 }, (_, i) => ((0, react_1.createElement)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, key: i, className: "flex items-center" },
                        (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "px-1", style: { paddingInline: tokens.cssLength(tokens.dimensions.textPadding) }, children: children }),
                        (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "size-1", style: { background: dotColor ?? 'currentColor', width: tokens.cssLength(tokens.dimensions.dotSize), height: tokens.cssLength(tokens.dimensions.dotSize) } })))) }) }), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-fallback": "", className: "hidden w-full text-center motion-reduce:block", children: children })] }));
}
exports.default = GlassBadge;
