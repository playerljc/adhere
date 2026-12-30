'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassPopover = GlassPopover;
exports.GlassPopoverTrigger = GlassPopoverTrigger;
exports.GlassPopoverContent = GlassPopoverContent;
exports.GlassPopoverTitle = GlassPopoverTitle;
exports.GlassPopoverDescription = GlassPopoverDescription;
exports.GlassPopoverClose = GlassPopoverClose;
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassPopover — a small surface its button unfolds into, right where the button is. The popover
// grows around the button (`over="edge"`: from its edge), thrown a little way by its own weight
// and coming up into place from below (`from="top"`: down from above),
// then settled. The button lets go of its label, its glass gives way to the card and the
// content fades up and comes into focus inside, moving with the glass. The light the press let in grows with it, and its shadow goes
// along. Closing is a calmer motion of its own: the content fades first, the surface slides back
// into the button, slowing as it lands, and the button's label comes back letter by letter
// (GlassPopup with `opening: 'morph'`, `glass-popup.tsx`).
//
//   <GlassPopover>
//     <GlassPopoverTrigger>Remind me</GlassPopoverTrigger>
//     <GlassPopoverContent>
//       <GlassPopoverTitle>Remind me</GlassPopoverTitle>
//       <GlassPopoverClose onClick={() => remind('1h')}>In an hour</GlassPopoverClose>
//       <GlassPopoverClose onClick={() => remind('tomorrow')}>Tomorrow morning</GlassPopoverClose>
//     </GlassPopoverContent>
//   </GlassPopover>
//
// UI SDK owns the behaviour (the top layer, positioning, focus, Escape, the outside press, ARIA);
// the kit's engine owns the material. Needs @ui-sdk/core and @ui-sdk/react.
// Without WebGL2 it is a plain frosted panel.
const direction_1 = require("../theme/direction");
const context_1 = require("../theme/context");
const popover_1 = require("@ui-sdk/react/popover");
const react_1 = require("react");
const glass_popup_1 = require("./glass-popup");
/**
 * The popover lies over its button, whatever the button's height: UI SDK keeps that height on the
 * content (`--anchor-height`). Edge on edge, it is pulled back by all of it, from whichever side
 * it landed on. Centred, by half of it and then by half of its own height. Always with a
 * transform: UI SDK places the box as if it had none, while a margin it would take for its own
 * error and undo the moment the button moves (a hover's swell), a button's height off.
 */
const OVER = {
    center: glass_popup_1.OVER_CENTER,
    edge: glass_popup_1.OVER_EDGE,
};
function GlassPopover({ children, dir, from = 'bottom', tempo, surface, ...options }) {
    const tokens = (0, context_1.useGlassTokens)('GlassPopover');
    const popup = (0, glass_popup_1.useGlassPopup)({ glassTokens: tokens, opening: 'morph', from, tempo, surface });
    return ((0, jsx_runtime_1.jsx)(popover_1.Popover, { ...options, children: (0, jsx_runtime_1.jsx)(glass_popup_1.PopupDirectionScope, { dir: dir, children: (0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupContext.Provider, { value: popup, children: children }) }) }));
}
/** The button that unfolds into the popover: Select's button, in Button's glass with its light and shadow. */
function GlassPopoverTrigger({ children, className = '', ...triggerProps }) {
    const rest = (0, glass_popup_1.usePopupTriggerProps)(triggerProps);
    const tokens = (0, context_1.useGlassTokens)('GlassPopover', 'GlassPopoverTrigger');
    const popup = (0, react_1.useContext)(glass_popup_1.GlassPopupContext);
    return ((0, jsx_runtime_1.jsxs)(popover_1.PopoverTrigger, { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-host": "", style: { height: tokens.cssLength(tokens.dimensionOverrides?.triggerHeight ?? tokens.controlHeight), borderRadius: tokens.cssLength(tokens.borderRadius) }, className: `inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-[15px] font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 ${className}`, ...rest, children: [popup && (0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupAnchor, { popup: popup }), (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: rest.dir, children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "inline-flex items-center gap-[inherit]", children: (0, glass_popup_1.spellLabel)(children) }) })] }));
}
/** The popover, around its button (`over="edge"`: from its edge) and centred on it unless `align` says otherwise. Its children are yours. Pass `sideOffset` to place it yourself. */
function GlassPopoverContent({ children, className = '', over = 'center', side = 'bottom', align = 'center', sideOffset, dir, arrowPadding, ...rest }) {
    const placement = (0, glass_popup_1.usePopupPlacement)(dir, arrowPadding);
    const tokens = (0, context_1.useGlassTokens)('GlassPopover', 'GlassPopoverContent');
    const popup = (0, react_1.useContext)(glass_popup_1.GlassPopupContext);
    return ((0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: dir, children: (0, jsx_runtime_1.jsxs)(popover_1.PopoverContent, { "data-adhere-liquid-glass": '', ...tokens.attributes, ...placement, "data-glass-popup": "", style: {
                padding: tokens.cssLength(tokens.contentPadding),
                borderRadius: tokens.cssLength(tokens.borderRadius),
                width: tokens.cssLength(tokens.dimensionOverrides?.width),
                maxWidth: `calc(100vw - ${tokens.cssLength(`${2 * tokens.dimensions.viewportInset}px`)})`,
            }, "data-glass-skip": "", side: over === 'center' ? 'bottom' : side, align: align, sideOffset: sideOffset ?? 0, className: `group/glass w-72 rounded-[26px] p-4 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 ${sideOffset === undefined ? OVER[over] : ''} ${className}`, ...rest, children: [popup && (0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupSurface, { popup: popup }), (0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupContext.Provider, { value: null, children: (0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-list": "", className: "flex flex-col gap-3", children: children }) })] }) }));
}
/** Names the popover (an `h2`). */
function GlassPopoverTitle({ className = '', ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassPopover', 'GlassPopoverTitle');
    return (0, jsx_runtime_1.jsx)(popover_1.PopoverTitle, { "data-adhere-liquid-glass": '', ...tokens.attributes, style: { color: tokens.titleColor }, className: `px-1 text-base font-semibold tracking-tight ${className}`, ...rest });
}
/** Says what the popover is for (a `p`). */
function GlassPopoverDescription({ className = '', ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassPopover', 'GlassPopoverDescription');
    return (0, jsx_runtime_1.jsx)(popover_1.PopoverDescription, { "data-adhere-liquid-glass": '', ...tokens.attributes, style: { color: tokens.descriptionColor }, className: `-mt-2 px-1 text-sm leading-relaxed opacity-70 ${className}`, ...rest });
}
/** A button that closes the popover; `onClick` runs as it does. */
function GlassPopoverClose({ variant = 'quiet', className = '', ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassPopover', 'GlassPopoverClose');
    const look = variant === 'solid'
        ? 'bg-neutral-900 text-white hover:bg-neutral-800 group-data-[glass-tone=dark]/glass:bg-white group-data-[glass-tone=dark]/glass:text-neutral-900 group-data-[glass-tone=dark]/glass:hover:bg-neutral-200'
        : 'bg-current/10 hover:bg-current/15';
    return ((0, jsx_runtime_1.jsx)(popover_1.PopoverClose
    // A press lights the surface where it lands, as a choice in a menu does.
    , { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-pick": "", style: { height: tokens.cssLength(tokens.closeSize ?? tokens.dimensionOverrides?.closeSize), backgroundColor: variant === 'solid' ? tokens.colorPrimary : undefined }, className: `inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 [&_svg]:size-4 [&_svg]:shrink-0 ${look} ${className}`, ...rest }));
}
exports.default = GlassPopover;
