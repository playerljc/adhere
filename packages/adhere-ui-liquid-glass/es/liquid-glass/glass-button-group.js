'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// GlassButtonGroup — related actions in one body of liquid glass. The buttons share a single
// lens: point at any of them and the whole body swells, press one and it grows.
//
//   <GlassButtonGroup aria-label="Message">
//     <GlassButtonGroupItem>Archive</GlassButtonGroupItem>
//     <GlassButtonGroupItem>Report</GlassButtonGroupItem>
//     <GlassButtonGroupSeparator />
//     <GlassButtonGroupItem aria-label="More"><Ellipsis /></GlassButtonGroupItem>
//   </GlassButtonGroup>
//
// Nest groups to keep some actions together and some apart: the outer group only spaces them.
//
//   <GlassButtonGroup aria-label="Message">
//     <GlassButtonGroup><GlassButtonGroupItem aria-label="Back"><ArrowLeft /></GlassButtonGroupItem></GlassButtonGroup>
//     <GlassButtonGroup>…Archive, Report…</GlassButtonGroup>
//   </GlassButtonGroup>
//
// An item that is an icon can show its word under the pointer or the keyboard's focus: give it
// the word (`reveal`). The icon stays, the word comes in beside it and the body grows with it.
//
//   <GlassButtonGroupItem reveal="Back"><ArrowLeft /></GlassButtonGroupItem>
//
// The glass is Button's clear glass: it bends the page behind it. A `bg-*` class of your own colours
// it (`className="bg-blue-600 text-white"`). The items are plain
// buttons with no glass of their own: do not put a GlassButton inside.
// The group is a toolbar: one tab stop for all of it, the arrow keys (Home and End too) move
// between its items, and a group nested in it is a `group` of the same toolbar. UI SDK owns
// that (the roving focus, disabled items that stay reachable, ARIA); the kit's engine owns the
// glass. Needs @ui-sdk/core and @ui-sdk/react. COPY VERBATIM. MIT.
import { useGlassTokens } from "../theme/context.js";
import { DirectionScope, useDirection } from "../theme/direction.js";
import { sizeSuffix } from "../theme/formSizes.js";
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from '@ui-sdk/react/toolbar';
import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useRef, useState, } from 'react';
import { GLASS_REVEAL, GlassLayer, GlassReveal, GlassSwap, followGlass } from "./glass-layer.js";
import { DEFAULT_SURFACE, useGlassSurface } from "./glass-surface.js";
import { GlassPopupAnchor, GlassPopupContext } from "./glass-popup.js";
const GroupContext = createContext({ size: 'md', vertical: false });
/** Whether a toolbar is around: the outermost group is the toolbar, the groups in it are its groups. */
const Bar = createContext(false);
/** The group's element: the toolbar itself, or a group of the toolbar it is nested in. */
function Frame({ children, orientation, disabled, loop, dir, ...rest }) {
    const nested = useContext(Bar);
    const { dir: effectiveDir } = useDirection(dir);
    if (nested) {
        return (_jsx(ToolbarGroup, { dir: effectiveDir, disabled: disabled, ...rest, children: _jsx(DirectionScope, { dir: dir, children: children }) }));
    }
    return (_jsx(Toolbar, { dir: effectiveDir, orientation: orientation, disabled: disabled, loop: loop, ...rest, children: _jsx(Bar.Provider, { value: true, children: _jsx(DirectionScope, { dir: dir, children: children }) }) }));
}
// The body: its padding, and its corners when stacked (an item's half height plus the padding,
// so the items sit concentric in the corners). Side by side it is a pill.
const bodies = {
    sm: { pad: 'p-0.5', stacked: 'rounded-[16px]' },
    md: { pad: 'p-1', stacked: 'rounded-[20px]' },
    lg: { pad: 'p-1', stacked: 'rounded-[24px]' },
};
// A separator in a row is half an item tall. (A share of the row's height would be none at all:
// the row has no height of its own to take a share of.)
const rules = { sm: 'h-3.5', md: 'h-4', lg: 'h-5' };
const items = {
    sm: 'h-7 min-w-7 gap-1.5 px-3 text-[13px] [&_svg]:size-3.5',
    md: 'h-8 min-w-8 gap-2 px-3.5 text-sm [&_svg]:size-4',
    lg: 'h-10 min-w-10 gap-2 px-4.5 text-[15px] [&_svg]:size-[18px]',
};
/** How long a word a finger brought stays after the finger has lifted (ms). */
const TOUCH_HOLD = 1200;
// The glass sizes its shadow by its height. A stack is several items tall: bring the shadow
// back to about one item's.
const STACKED = { shadowOffset: 0.35, shadowSoftness: 0.35 };
// Tinted glass with no `bg-*` class of your own is white, in light and dark.
const WHITE = 'bg-white text-neutral-900';
// The look before the glass draws (first paint, and the permanent look without WebGL2).
const fallback = {
    // Text follows the glass's own tone once it draws, so it reads on any backdrop.
    clear: 'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
    tinted: '',
};
export function GlassButtonGroup({ children, orientation = 'horizontal', size = 'md', material: ownMaterial, surface, tint, disabled, loop, tempo, className = '', ...rest }) {
    const tokens = useGlassTokens('GlassButtonGroup');
    const vertical = orientation === 'vertical';
    const coloured = /(^|\s)!?bg-/.test(className);
    const material = ownMaterial ?? (coloured ? 'tinted' : tokens.glassMaterial ?? 'clear');
    // Under a GlassDropdownMenu the group is the menu's anchor: the list swells out of its body.
    const popup = useContext(GlassPopupContext);
    // (A tint of yours is that of `liquid`. Under a menu the menu says which glass.)
    const glass = useGlassSurface(surface, tokens.glassSurface ?? (tint === undefined && tokens.glassTint === undefined && !className.includes('--glass-tint') ? DEFAULT_SURFACE : 'liquid'));
    // A group of groups is only a row (or a stack) with space between them: each inner group
    // is its own body of glass, so some actions sit together and some apart.
    if (Children.toArray(children).some((child) => isValidElement(child) && child.type === GlassButtonGroup)) {
        return (_jsx(Frame, { "data-adhere-liquid-glass": '', ...tokens.attributes, orientation: orientation, disabled: disabled, loop: loop, "data-glass-tempo": tempo ?? tokens.glassTempo, className: `inline-flex shrink-0 gap-2 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${className}`, ...rest, children: children }));
    }
    const white = material === 'tinted' && !coloured ? WHITE : '';
    // Any `rounded-*` class of your own replaces the group's corners.
    const corners = /(^|\s)!?rounded-/.test(className) ? '' : vertical ? bodies[size].stacked : 'rounded-full';
    return (_jsxs(Frame, { "data-adhere-liquid-glass": '', ...tokens.attributes, orientation: orientation, disabled: disabled, loop: loop, "data-glass-host": "", style: white ? { backgroundColor: tokens.colorPrimary, color: tokens.colorTextLightSolid, ...rest.style } : rest.style, "data-glass-tempo": tempo ?? tokens.glassTempo, "data-glass-fill": popup && material === 'tinted' ? '' : undefined, className: `inline-flex shrink-0 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${corners} ${bodies[size].pad} font-semibold whitespace-nowrap select-none ${fallback[material]} ${white} ${className}`, ...rest, children: [popup ? _jsx(GlassPopupAnchor, { popup: popup }) : _jsx(GlassLayer, { glassTokens: tokens, material: material, surface: glass, tint: tint, optics: vertical ? STACKED : undefined }), _jsx(GroupContext.Provider, { value: { size, vertical }, children: children })] }));
}
/** One action of the group: a plain button that lies in the group's glass. */
export function GlassButtonGroupItem({ children, asChild = false, reveal, className = '', type = 'button', dir, ...rest }) {
    const tokens = useGlassTokens('GlassButtonGroup', 'GlassButtonGroupItem');
    const { dir: effectiveDir } = useDirection(dir);
    const { size } = useContext(GroupContext);
    const suffix = sizeSuffix[size];
    const height = tokens.cssLength(tokens.dimensionOverrides?.[`itemHeight${suffix}`]);
    const pad = tokens.itemPadding ?? tokens.dimensionOverrides?.[`itemPadding${suffix}`];
    const gap = tokens.cssLength(tokens.dimensionOverrides?.[`gap${suffix}`]);
    const bar = useContext(Bar);
    // No fill of its own, under the pointer either: the glass answers for the whole group.
    const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full ${items[size]} outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:shrink-0`;
    // An icon whose word comes in beside it (`reveal`): square at rest, with its padding once open
    // (or wherever the page keeps the word shown, `--glass-open`).
    // The body grows with it and the bodies beside it are pushed along, so their glass follows.
    const [open, setOpen] = useState(false);
    const closing = useRef(0);
    useEffect(() => () => clearTimeout(closing.current), []);
    const opening = reveal !== undefined && !asChild;
    const turn = (el, next, after = 0) => {
        clearTimeout(closing.current);
        const go = () => {
            setOpen(next);
            followGlass(el.closest('[role="toolbar"]') ?? el.closest('[data-glass-host]') ?? el);
        };
        if (after)
            closing.current = window.setTimeout(go, after);
        else
            go();
    };
    const { onPointerEnter, onPointerLeave, onFocus, onBlur, style, ...plain } = rest;
    const reach = opening
        ? {
            'aria-label': reveal,
            ...plain,
            style: {
                height, minWidth: height,
                '--glass-gap': tokens.cssLength(`${tokens.dimensions[`gap${suffix}`]}px`),
                paddingInline: `calc(${tokens.cssLength(`${pad ?? tokens.dimensions[`itemPadding${suffix}`]}px`)} * max(var(--glass-open, 0), ${open ? 1 : 0}))`,
                ...style,
            },
            onPointerEnter: (event) => (onPointerEnter?.(event), turn(event.currentTarget, true)),
            // (A finger leaves as it lifts: the word stays a moment, long enough to be read.)
            onPointerLeave: (event) => (onPointerLeave?.(event), turn(event.currentTarget, false, event.pointerType === 'touch' ? TOUCH_HOLD : 0)),
            onFocus: (event) => (onFocus?.(event), event.currentTarget.matches(':focus-visible') && turn(event.currentTarget, true)),
            onBlur: (event) => (onBlur?.(event), turn(event.currentTarget, false)),
        }
        : { ...rest, style: { height, minWidth: height, gap, paddingInline: tokens.cssLength(pad), ...style } };
    const shape = opening ? `transition-[padding] ${GLASS_REVEAL}` : '';
    const face = (_jsx(DirectionScope, { dir: dir, children: opening ? (_jsx(GlassReveal, { word: reveal, shown: open, keep: true, children: children })) : (_jsx(GlassSwap, { children: children })) }));
    // In a group it is an item of the toolbar: the arrow keys reach it, and it holds the tab stop
    // when it was focused last. A link stays a link. (The child's own classes are merged in.)
    if (bar) {
        return (_jsx(ToolbarButton, { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: effectiveDir, render: asChild ? Children.only(children) : undefined, type: type, className: `${classes} ${shape} ${className}`, ...reach, children: asChild ? undefined : face }));
    }
    // On its own, outside any group: a plain button.
    if (asChild) {
        const child = Children.only(children);
        return cloneElement(child, { "data-adhere-liquid-glass": "", ...tokens.attributes, ...reach, dir: child.props.dir ?? effectiveDir, className: `${classes} ${child.props.className ?? ''} ${className}` });
    }
    return (_jsx("button", { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: effectiveDir, type: type, className: `${classes} ${shape} ${className}`, ...reach, children: face }));
}
/** A hairline between two items. It turns with the group. */
export function GlassButtonGroupSeparator({ className = '', dir }) {
    const tokens = useGlassTokens('GlassButtonGroup', 'GlassButtonGroupSeparator');
    const { dir: effectiveDir } = useDirection(dir);
    const { size, vertical } = useContext(GroupContext);
    const bar = useContext(Bar);
    const line = (_jsx("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, role: "separator", dir: effectiveDir, style: { backgroundColor: tokens.separatorColor ?? tokens.colorSplit, height: vertical ? undefined : tokens.cssLength(tokens.dimensions[`itemHeight${sizeSuffix[size]}`] / 2), [vertical ? 'height' : 'width']: tokens.cssLength(tokens.separatorWidth ?? tokens.dimensions.separatorWidth) }, "aria-orientation": vertical ? 'horizontal' : 'vertical', className: `shrink-0 bg-current opacity-20 ${vertical ? 'mx-2.5 my-0.5 h-px' : `mx-0.5 ${rules[size]} w-px`} ${className}` }));
    return bar ? _jsx(ToolbarSeparator, { render: line }) : line;
}
/** Text that is not a button: a unit, a count, a label for the items next to it. */
export function GlassButtonGroupText({ children, className = '', ...rest }) {
    const tokens = useGlassTokens('GlassButtonGroup', 'GlassButtonGroupText');
    const { dir } = useDirection(rest.dir);
    const { size } = useContext(GroupContext);
    const suffix = sizeSuffix[size];
    const height = tokens.cssLength(tokens.dimensionOverrides?.[`itemHeight${suffix}`]);
    const pad = tokens.itemPadding ?? tokens.dimensionOverrides?.[`itemPadding${suffix}`];
    const gap = tokens.cssLength(tokens.dimensionOverrides?.[`gap${suffix}`]);
    return (_jsx("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: dir, className: `inline-flex shrink-0 items-center justify-center ${items[size]} font-medium opacity-70 ${className}`, ...rest, style: { color: tokens.textColor, height, minWidth: height, gap, paddingInline: tokens.cssLength(pad), ...rest.style }, children: _jsx(DirectionScope, { dir: rest.dir, children: children }) }));
}
export default GlassButtonGroup;
