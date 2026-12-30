'use client';
import { createElement as _createElement } from "react";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// GlassTabs — a segmented control whose selection slides as a liquid glass lens.
//
//   const [view, setView] = useState('week')
//   <GlassTabs
//     aria-label="Range"
//     value={view}
//     onValueChange={setView}
//     options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
//   />
//
// Behaviour comes from UI SDK's segmented control: a radiogroup with one tab stop, arrow
// keys that move the selection, and a hidden radio per option so `name` submits with a
// form. Needs @ui-sdk/core and @ui-sdk/react. Colours come from the classes below:
// change `highlightClassName` to recolour the lens. COPY VERBATIM. MIT.
import { useGlassTokens } from "../theme/context.js";
import { DirectionScope, useDirection } from "../theme/direction.js";
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import { GlassLayer } from "./glass-layer.js";
import { GlassLens } from "./glass-lens.js";
import { DEFAULT_SURFACE, useGlassSurface } from "./glass-surface.js";
/** The lens takes the light of a press, not the track under it. */
const TRACK = { pointerLight: false };
/** Over text the track covers what is behind it as GlassCard does, and the labels are a shade stronger. (Not a track in a colour of yours.) */
const COVERED = '[[data-glass-over-text]&]:bg-neutral-100/90 [[data-glass-over-text]&]:backdrop-blur-[3px] dark:[[data-glass-over-text]&]:bg-neutral-900/90';
const LABEL_OVER_TEXT = '[[data-glass-over-text]_&]:not-hover:text-neutral-600 dark:[[data-glass-over-text]_&]:not-hover:text-neutral-300';
const sizes = {
    sm: 'px-3 text-xs gap-1.5 [&_svg]:size-3.5',
    md: 'px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
    lg: 'px-4 text-sm gap-2 [&_svg]:size-4',
};
// Outer corners concentric with the pill items (`item half-height + p-1`).
const stacked = {
    sm: 'rounded-[18px]',
    md: 'rounded-[20px]',
    lg: 'rounded-[24px]',
};
export function GlassTabs({ options, dir, value, onValueChange, orientation = 'horizontal', name, size = 'md', surface, highlightClassName, className = '', ...aria }) {
    const tokens = useGlassTokens('GlassTabs');
    const { dir: effectiveDir } = useDirection(dir);
    // Frosted or hybrid, the track is glass too, and the lens over it bends it.
    const glass = useGlassSurface(surface, highlightClassName || /(^|\s)!?bg-/.test(className) ? 'liquid' : tokens.glassSurface ?? DEFAULT_SURFACE); // (A track or a highlight in a colour of yours is that of `liquid`.)
    const frosted = glass !== 'liquid';
    const highlight = highlightClassName ?? (frosted ? 'bg-black/[0.075] dark:bg-black/[0.34]' : 'bg-white dark:bg-neutral-700');
    const vertical = orientation === 'vertical';
    const height = size === 'sm' ? tokens.dimensions.heightSM : size === 'lg' ? tokens.dimensions.heightLG : tokens.dimensions.heightMD;
    const corners = /(^|\s)!?rounded-/.test(className) ? '' : vertical ? stacked[size] : 'rounded-full';
    return (_jsx(SegmentedControl, { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: effectiveDir, "aria-label": aria['aria-label'], value: value, onValueChange: (next) => {
            if (next !== null)
                onValueChange(next);
        }, orientation: orientation, name: name, "data-glass-host": "", style: { gap: tokens.cssLength(tokens.itemGap) }, className: `relative isolate inline-flex ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 ${corners} ${frosted ? 'bg-white/70 backdrop-blur-md dark:bg-neutral-800/70' : `bg-black/[0.05] dark:bg-white/[0.08] ${/(^|\s)!?bg-/.test(className) ? '' : COVERED}`} p-1 ${className}`, children: _jsxs(DirectionScope, { dir: dir, children: [frosted && _jsx(GlassLayer, { glassTokens: tokens, surface: glass, swell: false, optics: TRACK }), _jsx(GlassLens, { glassTokens: tokens, value: value, orientation: orientation, surface: glass }), options.map((o) => {
                    const selected = o.value === value;
                    return (_createElement(SegmentedControlItem, { "data-adhere-liquid-glass": '', ...tokens.attributes, key: o.value, value: o.value, style: { height: tokens.cssLength(height), paddingInline: tokens.cssLength(tokens.itemPadding), color: selected ? tokens.activeColor ?? tokens.colorPrimary : undefined }, "aria-label": o['aria-label'], className: `relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${sizes[size]} ${frosted
                            ? 'text-neutral-900 dark:text-white'
                            : selected
                                ? 'text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400'
                                : `text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white ${LABEL_OVER_TEXT}`}` },
                        selected && (_jsx("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-highlight": "", style: { backgroundColor: highlightClassName ? undefined : tokens.activeBg ?? tokens.colorPrimaryBg }, className: `absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 ${highlight}` })),
                        o.icon && _jsx("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "relative z-20 flex", children: o.icon }),
                        o.label !== undefined && o.label !== null && o.label !== '' && _jsx("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "relative z-20", children: o.label })));
                })] }) }));
}
export default GlassTabs;
