'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassCard = GlassCard;
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassCard — a card made of glass. Your content sits on it, the glass softens or bends what
// lies behind the card, and answers it, so the text stays readable.
//
//   <GlassCard className="w-64 p-5">…</GlassCard>                              // frosted glass
//   <GlassCard surface="clear" className="w-64 p-5">…</GlassCard>              // clear glass: sharp, bent at the rim
//   <GlassCard tintAmount="tinted" className="w-64 p-5">…</GlassCard>          // frostier (or "clear", or 0–1)
//   <GlassCard tintColor="#0088ffb3" className="w-64 p-5">…</GlassCard>        // coloured glass
//   <GlassCard live className="size-44 p-4">…</GlassCard>                      // something moves behind it
//   <GlassCard surface="liquid" className="w-64 p-5">…</GlassCard>             // the kit's own glass
//   <GlassCard material="tinted" className="bg-sky-500 p-5 text-white">…</GlassCard>
//
// The glass takes the card's corners (rounded-[28px] unless you bring a `rounded-*` class)
// and stays still under the pointer: a card holds content, it is not a button. Size and
// padding are yours, with classes. COPY VERBATIM. MIT — https://github.com/bilalgursen/liquid-glass
const components_1 = require("../theme/components");
const context_1 = require("../theme/context");
const direction_1 = require("../theme/direction");
const react_1 = require("react");
const glass_layer_1 = require("./glass-layer");
const glass_surface_1 = require("./glass-surface");
// The numbers of `frosted` and `clear` are in glass-surface.tsx. Those of `liquid`: the rim pulls the backdrop towards the centre by 6.5% of the viewport,
// fading as (1 − d / (0.7 × half))^12, so the bend stays close to the edge; then a 3 px frost over
// the bent picture, 1.5 times as saturated, under an 85% white tint (62% of rgb(40 40 40) on a dark
// page). Light glass draws no line at its edge. Dark glass has a white line at 45% just inside its
// rim, 0.95 px wide, and a 0.1 px black outline at 17% on its very edge (DARK, below). The dark
// tint, the frost and the saturation are those of Glisse's glass (github.com/0kzh/glisse, MIT);
// the white tint is heavier than its 60%, so what is on a light card reads over any colour. No
// colour split, no light. The drop shadow is CSS (SHADOW, below), two soft layers under the card,
// so it reads the same at every card size.
const CARD_OPTICS = {
    bendMode: 'radial',
    // Light glass has neither line: their colours and widths stay, so a `borderAlpha` or an
    // `outlineAlpha` of yours is all it takes to draw one.
    borderColor: '#000000',
    borderAlpha: 0,
    borderWidth: 0.95,
    outlineColor: '#000000',
    outlineAlpha: 0,
    outlineWidth: 0.1,
    frostMix: 1,
    frostEdge: 1,
    saturation: 1.5,
    refraction: 1,
    bendDepth: 0.7,
    bendCurve: 12,
    dispersion: 0,
    magnify: 0,
    light: 0,
    cursorLight: false,
    shadow: 0,
};
const shadow = (offset, blur) => `0 calc(var(--lg-unit, 1px) * ${offset}) calc(var(--lg-unit, 1px) * ${blur}) rgba(0, 0, 0, 0.08)`;
const TINT = 0.85;
/** Dark glass: its own tint colour and cover, a white line just inside the rim and a faint black outline on the very edge. */
const DARK = { tintColor: '#282828', tint: 0.62, borderColor: '#ffffff', borderAlpha: 0.45, outlineColor: '#000000', outlineAlpha: 0.17 };
const BLUR = 3;
// The look before the glass draws (first paint, and the permanent look without WebGL2):
// the same tint, frost and line in CSS, through --glass-card-tint (-dark) and --glass-card-blur.
const fallback = {
    // Text follows the glass's own tone once it draws, so it reads on any backdrop.
    clear: 'border border-transparent bg-white/(--glass-card-tint) text-neutral-900 backdrop-blur-(--glass-card-blur) backdrop-saturate-150 dark:border-white/45 dark:bg-[#282828]/(--glass-card-tint-dark) dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
    tinted: '',
};
const AMOUNT = { clear: 0, default: 0.5, tinted: 1 };
function GlassCard({ children, material: ownMaterial, surface: instanceSurface, tintAmount: ownAmount, tintColor: ownColor, adaptive: ownAdaptive, tint: ownTint, blur: ownBlur, live = false, optics: ownOptics, className = '', style, ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassCard');
    const { dir } = (0, direction_1.useDirection)(rest.dir);
    const material = ownMaterial ?? tokens.glassMaterial ?? 'clear';
    const ownSurface = instanceSurface ?? tokens.surface;
    const tintAmount = ownAmount ?? tokens.tintAmount ?? 'default';
    const tintColor = ownColor ?? tokens.tintColor ?? tokens.glassTintColor;
    const adaptive = ownAdaptive ?? tokens.adaptive ?? true;
    const tint = ownTint ?? tokens.glassTint;
    const optics = (0, react_1.useMemo)(() => (0, components_1.componentOptics)(CARD_OPTICS, tokens, ownOptics), [tokens, ownOptics]);
    // (A tint, a frost or optics of yours are those of `liquid`.)
    const around = (0, glass_surface_1.useGlassSurface)(ownSurface === 'clear' ? undefined : ownSurface, tokens.glassSurface ?? (tint === undefined && ownBlur === undefined && tokens.glassBlur === undefined && !optics ? 'frosted' : 'liquid'));
    const surface = ownSurface === 'clear' ? ownSurface : around;
    const made = { amount: typeof tintAmount === 'number' ? tintAmount : AMOUNT[tintAmount], color: tintColor, adaptive };
    const blur = ownBlur ?? tokens.glassBlur ?? BLUR;
    // Rounded unless you bring your own corners: any `rounded-*` class replaces the default
    // (the stylesheet's order, not the class order, would otherwise decide which one wins).
    const corners = /(^|\s)!?rounded-/.test(className) ? '' : 'rounded-[28px]';
    const look = {
        '--glass-card-tint': `${Math.min(1, Math.max(0, tint ?? TINT)) * 100}%`,
        '--glass-card-tint-dark': `${Math.min(1, Math.max(0, tint ?? DARK.tint)) * 100}%`,
        '--glass-card-blur': tokens.cssLength(`${Math.max(0, blur)}px`),
    };
    // Yours over the card's own. Dark glass has its own tint, line and outline; a `tint`, a line or
    // outline colour, or a line or outline opacity of yours applies to it too.
    const glass = (0, react_1.useMemo)(() => ({
        ...CARD_OPTICS,
        ...optics,
        dark: {
            tintColor: DARK.tintColor,
            tint: tint ?? DARK.tint,
            borderColor: optics?.borderColor ?? DARK.borderColor,
            borderAlpha: optics?.borderAlpha ?? DARK.borderAlpha,
            outlineColor: optics?.outlineColor ?? DARK.outlineColor,
            outlineAlpha: optics?.outlineAlpha ?? DARK.outlineAlpha,
            ...optics?.dark,
        },
    }), [optics, tint]);
    return ((0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-host": "", className: `${corners} ${fallback[material]} ${className}`, style: { ...look, borderRadius: corners ? tokens.cssLength(tokens.borderRadius) : undefined, ...style }, ...rest, dir: rest.dir ?? dir, children: [(0, jsx_runtime_1.jsx)(glass_layer_1.GlassLayer, { glassTokens: tokens, material: material, surface: surface, darkSurface: surface === 'hybrid' ? 'liquid' : undefined, look: made, tint: tint ?? TINT, blur: blur, live: live, swell: false, optics: glass }), ((surface !== 'frosted' && surface !== 'clear') || material !== 'clear') && ((0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: `pointer-events-none absolute inset-0 rounded-[inherit] ${surface === 'hybrid' && material === 'clear' ? 'hidden dark:block [[data-glass-tone=dark]>&]:block [[data-glass-tone=light]>&]:hidden' : ''}`, style: { zIndex: -2, boxShadow: tokens.boxShadow ? 'var(--lg-box-shadow)' : `${shadow(tokens.dimensions.shadowOffset, tokens.dimensions.shadowBlur)}, ${shadow(tokens.dimensions.outerShadowOffset, tokens.dimensions.outerShadowBlur)}` } })), (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: rest.dir, children: children })] }));
}
exports.default = GlassCard;
