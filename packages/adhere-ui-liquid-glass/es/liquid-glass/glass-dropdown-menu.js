'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// GlassDropdownMenu — a menu of actions that is one body of liquid glass with the control that
// opens it: the list swells out of the control, holds on by a neck that thins and snaps, and
// closes by the same motion played backwards (GlassPopup, `glass-popup.tsx`).
//
//   <GlassDropdownMenu>
//     <GlassDropdownMenuTrigger>Options</GlassDropdownMenuTrigger>
//     <GlassDropdownMenuContent>
//       <GlassDropdownMenuItem onSelect={rename}>Rename</GlassDropdownMenuItem>
//       <GlassDropdownMenuSeparator />
//       <GlassDropdownMenuItem destructive onSelect={remove}>Delete</GlassDropdownMenuItem>
//     </GlassDropdownMenuContent>
//   </GlassDropdownMenu>
//
// Out of a button group: wrap the group and the content, and put the trigger on one of its
// items with `asChild`. The whole group is then the anchor, and the list takes its colour.
//
//   <GlassDropdownMenu>
//     <GlassButtonGroup>
//       <GlassButtonGroupItem>Snooze</GlassButtonGroupItem>
//       <GlassDropdownMenuTrigger asChild>
//         <GlassButtonGroupItem aria-label="More"><Ellipsis /></GlassButtonGroupItem>
//       </GlassDropdownMenuTrigger>
//     </GlassButtonGroup>
//     <GlassDropdownMenuContent>…</GlassDropdownMenuContent>
//   </GlassDropdownMenu>
//
// UI SDK owns the behaviour (keyboard, typeahead, focus, the top layer, positioning, ARIA); the
// kit's engine owns the material. Needs @ui-sdk/core and @ui-sdk/react.
// Without WebGL2 it is a plain frosted list.
import { DirectionScope } from "../theme/direction.js";
import { useGlassTokens } from "../theme/context.js";
import { useIntl } from "../intl.js";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@ui-sdk/react/menu';
import { Children, cloneElement, createContext, isValidElement, useContext } from 'react';
import { GlassPopupAnchor, GlassPopupContext, GlassPopupSurface, OVER_CENTER, OVER_EDGE, spellLabel, PopupDirectionScope, useGlassPopup, usePopupPlacement, usePopupTriggerProps } from "./glass-popup.js";
/** Where this menu lies over its control, if it does. */
const OverContext = createContext(undefined);
export function GlassDropdownMenu({ children, dir, over, from = 'top', tempo, surface, ...options }) {
    const Intl = useIntl();
    const tokens = useGlassTokens('GlassDropdownMenu');
    const popup = useGlassPopup({ glassTokens: tokens, opening: over ? 'morph' : 'stretch', from, tempo, surface });
    return (_jsx(Menu, { pendingAnnouncement: Intl.get('loading'), ...options, children: _jsx(OverContext.Provider, { value: over, children: _jsx(PopupDirectionScope, { dir: dir, children: _jsx(GlassPopupContext.Provider, { value: popup, children: children }) }) }) }));
}
/** The control that opens the menu: a glass button of its own, or with `asChild` your own element inside a GlassButtonGroup. */
export function GlassDropdownMenuTrigger({ children, asChild = false, className = '', ...triggerProps }) {
    const rest = usePopupTriggerProps(triggerProps);
    const tokens = useGlassTokens('GlassDropdownMenu', 'GlassDropdownMenuTrigger');
    const popup = useContext(GlassPopupContext);
    const over = useContext(OverContext);
    if (asChild || !popup)
        return _jsx(MenuTrigger, { render: Children.only(children), ...rest });
    return (_jsxs(MenuTrigger, { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-host": "", style: { height: tokens.cssLength(tokens.dimensionOverrides?.triggerHeight ?? tokens.controlHeight), borderRadius: tokens.cssLength(tokens.borderRadius) }, className: `inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-sm font-semibold whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 ${className}`, ...rest, children: [_jsx(GlassPopupAnchor, { popup: popup }), _jsx(DirectionScope, { dir: rest.dir, children: _jsx("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "inline-flex items-center gap-[inherit]", children: over ? spellLabel(children) : children }) })] }));
}
/** The list, centred on its control unless `align` says otherwise. Its children are items and separators; they arrive one after another (with `over`, together). */
export function GlassDropdownMenuContent({ children, className = '', sideOffset, align = 'center', dir, arrowPadding, ...rest }) {
    const placement = usePopupPlacement(dir, arrowPadding);
    const tokens = useGlassTokens('GlassDropdownMenu', 'GlassDropdownMenuContent');
    const popup = useContext(GlassPopupContext);
    const over = useContext(OverContext);
    const centered = over === 'center';
    return (_jsx(DirectionScope, { dir: dir, children: _jsxs(MenuContent, { "data-adhere-liquid-glass": '', ...tokens.attributes, ...placement, "data-glass-popup": "", style: { padding: tokens.cssLength(tokens.contentPadding), borderRadius: tokens.cssLength(tokens.borderRadius), minWidth: tokens.cssLength(tokens.dimensionOverrides?.minWidth) }, "data-glass-skip": "", sideOffset: sideOffset ?? (over ? 0 : tokens.pixels(tokens.dimensions.sideOffset)), align: align, className: `group/glass min-w-44 rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 ${over && sideOffset === undefined ? (centered ? OVER_CENTER : OVER_EDGE) : ''} ${className}`, ...rest, ...(centered ? { side: 'bottom' } : null), children: [popup && _jsx(GlassPopupSurface, { popup: popup }), _jsx("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-list": "", className: "flex flex-col", children: Children.toArray(children).map((child, i) => isValidElement(child) ? cloneElement(child, { style: { '--glass-i': i, ...child.props.style } }) : child) })] }) }));
}
/** An action. Pressing it runs `onSelect` and closes the menu. `destructive` paints it red. */
export function GlassDropdownMenuItem({ className = '', ...rest }) {
    const tokens = useGlassTokens('GlassDropdownMenu', 'GlassDropdownMenuItem');
    return (_jsx(MenuItem, { "data-adhere-liquid-glass": '', ...tokens.attributes, className: `relative flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-current/10 data-[destructive]:text-red-600 group-data-[glass-tone=dark]/glass:data-[destructive]:text-red-400 [&_svg]:size-4 [&_svg]:shrink-0 ${className}`, ...rest, style: { height: tokens.cssLength(tokens.itemHeight ?? tokens.dimensionOverrides?.itemHeight), ...rest.style } }));
}
/** A hairline between items. */
export function GlassDropdownMenuSeparator({ className = '', style, dir }) {
    const tokens = useGlassTokens('GlassDropdownMenu', 'GlassDropdownMenuSeparator');
    return _jsx(MenuSeparator, { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: dir, "data-glass-item": "", style: { backgroundColor: tokens.separatorColor ?? tokens.colorSplit, ...style }, className: `mx-3.5 my-1 h-px shrink-0 bg-current/15 ${className}` });
}
export default GlassDropdownMenu;
