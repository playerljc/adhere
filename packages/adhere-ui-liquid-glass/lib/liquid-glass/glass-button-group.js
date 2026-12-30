'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassButtonGroup = GlassButtonGroup;
exports.GlassButtonGroupItem = GlassButtonGroupItem;
exports.GlassButtonGroupSeparator = GlassButtonGroupSeparator;
exports.GlassButtonGroupText = GlassButtonGroupText;
const jsx_runtime_1 = require("react/jsx-runtime");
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
const context_1 = require("../theme/context");
const direction_1 = require("../theme/direction");
const formSizes_1 = require("../theme/formSizes");
const toolbar_1 = require("@ui-sdk/react/toolbar");
const react_1 = require("react");
const glass_layer_1 = require("./glass-layer");
const glass_surface_1 = require("./glass-surface");
const glass_popup_1 = require("./glass-popup");
const GroupContext = (0, react_1.createContext)({ size: 'md', vertical: false });
/** Whether a toolbar is around: the outermost group is the toolbar, the groups in it are its groups. */
const Bar = (0, react_1.createContext)(false);
/** The group's element: the toolbar itself, or a group of the toolbar it is nested in. */
function Frame({ children, orientation, disabled, loop, dir, ...rest }) {
    const nested = (0, react_1.useContext)(Bar);
    const { dir: effectiveDir } = (0, direction_1.useDirection)(dir);
    if (nested) {
        return ((0, jsx_runtime_1.jsx)(toolbar_1.ToolbarGroup, { dir: effectiveDir, disabled: disabled, ...rest, children: (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: dir, children: children }) }));
    }
    return ((0, jsx_runtime_1.jsx)(toolbar_1.Toolbar, { dir: effectiveDir, orientation: orientation, disabled: disabled, loop: loop, ...rest, children: (0, jsx_runtime_1.jsx)(Bar.Provider, { value: true, children: (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: dir, children: children }) }) }));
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
function GlassButtonGroup({ children, orientation = 'horizontal', size = 'md', material: ownMaterial, surface, tint, disabled, loop, tempo, className = '', ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassButtonGroup');
    const vertical = orientation === 'vertical';
    const coloured = /(^|\s)!?bg-/.test(className);
    const material = ownMaterial ?? (coloured ? 'tinted' : tokens.glassMaterial ?? 'clear');
    // Under a GlassDropdownMenu the group is the menu's anchor: the list swells out of its body.
    const popup = (0, react_1.useContext)(glass_popup_1.GlassPopupContext);
    // (A tint of yours is that of `liquid`. Under a menu the menu says which glass.)
    const glass = (0, glass_surface_1.useGlassSurface)(surface, tokens.glassSurface ?? (tint === undefined && tokens.glassTint === undefined && !className.includes('--glass-tint') ? glass_surface_1.DEFAULT_SURFACE : 'liquid'));
    // A group of groups is only a row (or a stack) with space between them: each inner group
    // is its own body of glass, so some actions sit together and some apart.
    if (react_1.Children.toArray(children).some((child) => (0, react_1.isValidElement)(child) && child.type === GlassButtonGroup)) {
        return ((0, jsx_runtime_1.jsx)(Frame, { "data-adhere-liquid-glass": '', ...tokens.attributes, orientation: orientation, disabled: disabled, loop: loop, "data-glass-tempo": tempo ?? tokens.glassTempo, className: `inline-flex shrink-0 gap-2 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${className}`, ...rest, children: children }));
    }
    const white = material === 'tinted' && !coloured ? WHITE : '';
    // Any `rounded-*` class of your own replaces the group's corners.
    const corners = /(^|\s)!?rounded-/.test(className) ? '' : vertical ? bodies[size].stacked : 'rounded-full';
    return ((0, jsx_runtime_1.jsxs)(Frame, { "data-adhere-liquid-glass": '', ...tokens.attributes, orientation: orientation, disabled: disabled, loop: loop, "data-glass-host": "", style: white ? { backgroundColor: tokens.colorPrimary, color: tokens.colorTextLightSolid, ...rest.style } : rest.style, "data-glass-tempo": tempo ?? tokens.glassTempo, "data-glass-fill": popup && material === 'tinted' ? '' : undefined, className: `inline-flex shrink-0 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${corners} ${bodies[size].pad} font-semibold whitespace-nowrap select-none ${fallback[material]} ${white} ${className}`, ...rest, children: [popup ? (0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupAnchor, { popup: popup }) : (0, jsx_runtime_1.jsx)(glass_layer_1.GlassLayer, { glassTokens: tokens, material: material, surface: glass, tint: tint, optics: vertical ? STACKED : undefined }), (0, jsx_runtime_1.jsx)(GroupContext.Provider, { value: { size, vertical }, children: children })] }));
}
/** One action of the group: a plain button that lies in the group's glass. */
function GlassButtonGroupItem({ children, asChild = false, reveal, className = '', type = 'button', dir, ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassButtonGroup', 'GlassButtonGroupItem');
    const { dir: effectiveDir } = (0, direction_1.useDirection)(dir);
    const { size } = (0, react_1.useContext)(GroupContext);
    const suffix = formSizes_1.sizeSuffix[size];
    const height = tokens.cssLength(tokens.dimensionOverrides?.[`itemHeight${suffix}`]);
    const pad = tokens.itemPadding ?? tokens.dimensionOverrides?.[`itemPadding${suffix}`];
    const gap = tokens.cssLength(tokens.dimensionOverrides?.[`gap${suffix}`]);
    const bar = (0, react_1.useContext)(Bar);
    // No fill of its own, under the pointer either: the glass answers for the whole group.
    const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full ${items[size]} outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:shrink-0`;
    // An icon whose word comes in beside it (`reveal`): square at rest, with its padding once open
    // (or wherever the page keeps the word shown, `--glass-open`).
    // The body grows with it and the bodies beside it are pushed along, so their glass follows.
    const [open, setOpen] = (0, react_1.useState)(false);
    const closing = (0, react_1.useRef)(0);
    (0, react_1.useEffect)(() => () => clearTimeout(closing.current), []);
    const opening = reveal !== undefined && !asChild;
    const turn = (el, next, after = 0) => {
        clearTimeout(closing.current);
        const go = () => {
            setOpen(next);
            (0, glass_layer_1.followGlass)(el.closest('[role="toolbar"]') ?? el.closest('[data-glass-host]') ?? el);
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
    const shape = opening ? `transition-[padding] ${glass_layer_1.GLASS_REVEAL}` : '';
    const face = ((0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: dir, children: opening ? ((0, jsx_runtime_1.jsx)(glass_layer_1.GlassReveal, { word: reveal, shown: open, keep: true, children: children })) : ((0, jsx_runtime_1.jsx)(glass_layer_1.GlassSwap, { children: children })) }));
    // In a group it is an item of the toolbar: the arrow keys reach it, and it holds the tab stop
    // when it was focused last. A link stays a link. (The child's own classes are merged in.)
    if (bar) {
        return ((0, jsx_runtime_1.jsx)(toolbar_1.ToolbarButton, { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: effectiveDir, render: asChild ? react_1.Children.only(children) : undefined, type: type, className: `${classes} ${shape} ${className}`, ...reach, children: asChild ? undefined : face }));
    }
    // On its own, outside any group: a plain button.
    if (asChild) {
        const child = react_1.Children.only(children);
        return (0, react_1.cloneElement)(child, { "data-adhere-liquid-glass": "", ...tokens.attributes, ...reach, dir: child.props.dir ?? effectiveDir, className: `${classes} ${child.props.className ?? ''} ${className}` });
    }
    return ((0, jsx_runtime_1.jsx)("button", { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: effectiveDir, type: type, className: `${classes} ${shape} ${className}`, ...reach, children: face }));
}
/** A hairline between two items. It turns with the group. */
function GlassButtonGroupSeparator({ className = '', dir }) {
    const tokens = (0, context_1.useGlassTokens)('GlassButtonGroup', 'GlassButtonGroupSeparator');
    const { dir: effectiveDir } = (0, direction_1.useDirection)(dir);
    const { size, vertical } = (0, react_1.useContext)(GroupContext);
    const bar = (0, react_1.useContext)(Bar);
    const line = ((0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, role: "separator", dir: effectiveDir, style: { backgroundColor: tokens.separatorColor ?? tokens.colorSplit, height: vertical ? undefined : tokens.cssLength(tokens.dimensions[`itemHeight${formSizes_1.sizeSuffix[size]}`] / 2), [vertical ? 'height' : 'width']: tokens.cssLength(tokens.separatorWidth ?? tokens.dimensions.separatorWidth) }, "aria-orientation": vertical ? 'horizontal' : 'vertical', className: `shrink-0 bg-current opacity-20 ${vertical ? 'mx-2.5 my-0.5 h-px' : `mx-0.5 ${rules[size]} w-px`} ${className}` }));
    return bar ? (0, jsx_runtime_1.jsx)(toolbar_1.ToolbarSeparator, { render: line }) : line;
}
/** Text that is not a button: a unit, a count, a label for the items next to it. */
function GlassButtonGroupText({ children, className = '', ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassButtonGroup', 'GlassButtonGroupText');
    const { dir } = (0, direction_1.useDirection)(rest.dir);
    const { size } = (0, react_1.useContext)(GroupContext);
    const suffix = formSizes_1.sizeSuffix[size];
    const height = tokens.cssLength(tokens.dimensionOverrides?.[`itemHeight${suffix}`]);
    const pad = tokens.itemPadding ?? tokens.dimensionOverrides?.[`itemPadding${suffix}`];
    const gap = tokens.cssLength(tokens.dimensionOverrides?.[`gap${suffix}`]);
    return ((0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: dir, className: `inline-flex shrink-0 items-center justify-center ${items[size]} font-medium opacity-70 ${className}`, ...rest, style: { color: tokens.textColor, height, minWidth: height, gap, paddingInline: tokens.cssLength(pad), ...rest.style }, children: (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: rest.dir, children: children }) }));
}
exports.default = GlassButtonGroup;
