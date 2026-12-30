'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassMenu = GlassMenu;
exports.GlassMenuTrigger = GlassMenuTrigger;
exports.GlassMenuContent = GlassMenuContent;
exports.GlassMenuItem = GlassMenuItem;
exports.GlassMenuCheckboxItem = GlassMenuCheckboxItem;
exports.GlassMenuRadioGroup = GlassMenuRadioGroup;
exports.GlassMenuRadioItem = GlassMenuRadioItem;
exports.GlassMenuGroup = GlassMenuGroup;
exports.GlassMenuLabel = GlassMenuLabel;
exports.GlassMenuShortcut = GlassMenuShortcut;
exports.GlassMenuSeparator = GlassMenuSeparator;
exports.GlassMenuSub = GlassMenuSub;
exports.GlassMenuSubTrigger = GlassMenuSubTrigger;
exports.GlassMenuSubContent = GlassMenuSubContent;
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassMenu — a menu its button grows into. The button's glass is the menu: pressed, its outline
// is thrown towards where the menu lies (below, above or beside it), swells into it, lands a
// little past it and settles; the label goes, and the items come into focus under the glass.
// Closing, it shrinks back into the button, and a close turned round half way carries on from
// where it is (GlassPopup with `opening: 'grow'`, `glass-popup.tsx`; the motion is MENU in `engine.ts`).
//
//   <GlassMenu>
//     <GlassMenuTrigger aria-label="More" className="w-12 px-0"><Ellipsis /></GlassMenuTrigger>
//     <GlassMenuContent align="end">
//       <GlassMenuItem onSelect={save}>Save to library</GlassMenuItem>
//       <GlassMenuCheckboxItem value="pinned" checked={pinned} onCheckedChange={setPinned}>Pinned</GlassMenuCheckboxItem>
//       <GlassMenuSeparator />
//       <GlassMenuSub>
//         <GlassMenuSubTrigger>Move to</GlassMenuSubTrigger>
//         <GlassMenuSubContent>
//           <GlassMenuItem>Archive</GlassMenuItem>
//         </GlassMenuSubContent>
//       </GlassMenuSub>
//       <GlassMenuItem destructive onSelect={remove}>Delete</GlassMenuItem>
//     </GlassMenuContent>
//   </GlassMenu>
//
// Out of a button group: wrap the group and the content, and put the trigger on one of its items
// with `asChild`. The whole group's glass then grows into the menu.
//
//   <GlassMenu>
//     <GlassButtonGroup>
//       <GlassMenuTrigger asChild>
//         <GlassButtonGroupItem aria-label="More"><Ellipsis /></GlassButtonGroupItem>
//       </GlassMenuTrigger>
//     </GlassButtonGroup>
//     <GlassMenuContent align="end">…</GlassMenuContent>
//   </GlassMenu>
//
// `side` and `align` on the content say where the menu lies; the glass finds its own way there.
// Groups with a label, checkbox and radio items, shortcuts and submenus are parts of it.
// UI SDK owns the behaviour (keyboard, typeahead, focus, submenus, the top layer, positioning,
// ARIA); the kit's engine owns the material. Needs @ui-sdk/core and @ui-sdk/react.
// Without WebGL2 it is a plain frosted list.
const direction_1 = require("../theme/direction");
const context_1 = require("../theme/context");
const intl_1 = require("../intl");
const menu_1 = require("@ui-sdk/react/menu");
const react_1 = require("react");
const glass_card_1 = require("./glass-card");
const glass_popup_1 = require("./glass-popup");
const glass_surface_1 = require("./glass-surface");
/** One row of the menu: an action, a checkbox, a radio or the trigger of a submenu. */
const ROW = 'relative flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-current/10 [&_svg]:size-4 [&_svg]:shrink-0';
/** The surface's own words: the menu's, and a submenu's. */
const SURFACE = 'min-w-44 rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900';
const icon = { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
function GlassMenu({ children, dir, tempo, surface, ...options }) {
    const Intl = (0, intl_1.useIntl)();
    const tokens = (0, context_1.useGlassTokens)('GlassMenu');
    const popup = (0, glass_popup_1.useGlassPopup)({ glassTokens: tokens, opening: 'grow', tempo, surface });
    return ((0, jsx_runtime_1.jsx)(menu_1.Menu, { pendingAnnouncement: Intl.get('loading'), ...options, children: (0, jsx_runtime_1.jsx)(glass_popup_1.PopupDirectionScope, { dir: dir, children: (0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupContext.Provider, { value: popup, children: children }) }) }));
}
/**
 * The button whose glass becomes the menu. Round it for a single icon (`className="w-12 px-0"`, with an `aria-label`).
 * With `asChild`, an item of a GlassButtonGroup inside the GlassMenu: the group's glass is the one that grows.
 */
function GlassMenuTrigger({ children, asChild = false, className = '', ...triggerProps }) {
    const rest = (0, glass_popup_1.usePopupTriggerProps)(triggerProps);
    const tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuTrigger');
    const popup = (0, react_1.useContext)(glass_popup_1.GlassPopupContext);
    if (asChild || !popup)
        return (0, jsx_runtime_1.jsx)(menu_1.MenuTrigger, { render: react_1.Children.only(children), ...rest });
    return ((0, jsx_runtime_1.jsxs)(menu_1.MenuTrigger, { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-host": "", style: { height: tokens.cssLength(tokens.dimensionOverrides?.triggerHeight ?? tokens.controlHeight), borderRadius: tokens.cssLength(tokens.borderRadius) }, className: `inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-[15px] font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 ${className}`, ...rest, children: [popup && (0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupAnchor, { popup: popup }), (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: rest.dir, children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "inline-flex items-center gap-[inherit]", children: children }) })] }));
}
/** The menu. `side` (default `bottom`) and `align` (default `start`) say where it lies against its button; it flips when there is no room. */
function GlassMenuContent({ children, className = '', side = 'bottom', align = 'start', sideOffset, dir, arrowPadding, ...rest }) {
    const placement = (0, glass_popup_1.usePopupPlacement)(dir, arrowPadding);
    const _tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuContent');
    const popup = (0, react_1.useContext)(glass_popup_1.GlassPopupContext);
    return ((0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: dir, children: (0, jsx_runtime_1.jsxs)(menu_1.MenuContent, { "data-adhere-liquid-glass": '', ..._tokens.attributes, ...placement, "data-glass-popup": "", "data-glass-skip": "", style: { minWidth: _tokens.cssLength(_tokens.dimensionOverrides?.minWidth) }, side: side, align: align, sideOffset: sideOffset ?? _tokens.pixels(_tokens.dimensions.sideOffset), className: `group/glass ${SURFACE} ${className}`, ...rest, children: [popup && (0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupSurface, { popup: popup }), (0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupContext.Provider, { value: null, children: (0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ..._tokens.attributes, "data-glass-list": "", className: "flex flex-col", children: children }) })] }) }));
}
/** An action. Pressing it runs `onSelect` and closes the menu. `destructive` paints it red. */
function GlassMenuItem({ className = '', ...rest }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuItem');
    return (0, jsx_runtime_1.jsx)(menu_1.MenuItem, { "data-adhere-liquid-glass": '', ..._tokens.attributes, style: { height: _tokens.cssLength(_tokens.dimensionOverrides?.itemHeight) }, className: `${ROW} data-[destructive]:text-red-600 group-data-[glass-tone=dark]/glass:data-[destructive]:text-red-400 ${className}`, ...rest });
}
/** An option that is on or off: `checked` / `defaultChecked` / `onCheckedChange`. The menu stays open unless `closeOnSelect`. */
function GlassMenuCheckboxItem({ children, className = '', ...rest }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuCheckboxItem');
    return ((0, jsx_runtime_1.jsxs)(menu_1.MenuCheckboxItem, { "data-adhere-liquid-glass": '', ..._tokens.attributes, "data-glass-item": "", style: { height: _tokens.cssLength(_tokens.dimensionOverrides?.itemHeight) }, className: `${ROW} ${className}`, ...rest, children: [children, (0, jsx_runtime_1.jsx)(menu_1.MenuItemIndicator, { "data-adhere-liquid-glass": '', ..._tokens.attributes, className: "ms-auto ps-4", children: (0, jsx_runtime_1.jsx)("svg", { ...icon, strokeWidth: 2.4, children: (0, jsx_runtime_1.jsx)("path", { d: "M5 12.5l4.5 4.5L19 7.5" }) }) })] }));
}
/** Radio items that share one value: `value` / `defaultValue` / `onValueChange`. */
function GlassMenuRadioGroup({ className = '', ...rest }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuRadioGroup');
    return (0, jsx_runtime_1.jsx)(menu_1.MenuRadioGroup, { "data-adhere-liquid-glass": '', ..._tokens.attributes, className: `flex flex-col ${className}`, ...rest });
}
/** One choice in a GlassMenuRadioGroup. */
function GlassMenuRadioItem({ children, className = '', ...rest }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuRadioItem');
    return ((0, jsx_runtime_1.jsxs)(menu_1.MenuRadioItem, { "data-adhere-liquid-glass": '', ..._tokens.attributes, "data-glass-item": "", style: { height: _tokens.cssLength(_tokens.dimensionOverrides?.itemHeight) }, className: `${ROW} ${className}`, ...rest, children: [children, (0, jsx_runtime_1.jsx)(menu_1.MenuItemIndicator, { "data-adhere-liquid-glass": '', ..._tokens.attributes, className: "ms-auto ps-4", children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ..._tokens.attributes, "aria-hidden": true, className: "block size-2 rounded-full bg-current" }) })] }));
}
/** Items that belong together, named by a GlassMenuLabel inside. */
function GlassMenuGroup({ className = '', ...rest }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuGroup');
    return (0, jsx_runtime_1.jsx)(menu_1.MenuGroup, { "data-adhere-liquid-glass": '', ..._tokens.attributes, className: `flex flex-col ${className}`, ...rest });
}
/** The quiet heading of a group. */
function GlassMenuLabel({ className = '', ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuLabel');
    return (0, jsx_runtime_1.jsx)(menu_1.MenuGroupLabel, { "data-adhere-liquid-glass": '', ...tokens.attributes, style: { color: tokens.labelColor }, className: `px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none ${className}`, ...rest });
}
/** The keys of an item's shortcut, at its end: `⌘S`. */
function GlassMenuShortcut({ className = '', ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuShortcut');
    return (0, jsx_runtime_1.jsx)(menu_1.MenuShortcut, { "data-adhere-liquid-glass": '', ...tokens.attributes, style: { color: tokens.shortcutColor }, className: `ms-auto ps-6 text-[13px] font-normal tracking-wide opacity-50 ${className}`, ...rest });
}
/** A hairline between items. */
function GlassMenuSeparator({ className = '', dir }) {
    const tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuSeparator');
    return (0, jsx_runtime_1.jsx)(menu_1.MenuSeparator, { "data-adhere-liquid-glass": '', ...tokens.attributes, dir: dir, style: { backgroundColor: tokens.separatorColor ?? tokens.colorSplit }, className: `mx-3.5 my-1 h-px shrink-0 bg-current/15 ${className}` });
}
/** A submenu: a GlassMenuSubTrigger and a GlassMenuSubContent, inside a menu's content. */
function GlassMenuSub({ dir, ...props }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuSub');
    return (0, jsx_runtime_1.jsx)(glass_popup_1.PopupDirectionScope, { dir: dir, children: (0, jsx_runtime_1.jsx)(menu_1.MenuSub, { ...props }) });
}
/** The row that opens its submenu, on hover, a press or the arrow key. */
function GlassMenuSubTrigger({ children, className = '', ...triggerProps }) {
    const rest = (0, glass_popup_1.usePopupTriggerProps)(triggerProps);
    const _tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuSubTrigger');
    return ((0, jsx_runtime_1.jsxs)(menu_1.MenuSubTrigger, { "data-adhere-liquid-glass": '', ..._tokens.attributes, "data-glass-item": "", style: { height: _tokens.cssLength(_tokens.dimensionOverrides?.itemHeight) }, className: `${ROW} data-[open]:bg-current/10 ${className}`, ...rest, children: [children, (0, jsx_runtime_1.jsx)("svg", { "data-adhere-liquid-glass": '', ..._tokens.attributes, ...icon, className: "ms-auto opacity-50 [&:dir(rtl)]:-scale-x-100", children: (0, jsx_runtime_1.jsx)("path", { d: "M9 6l6 6-6 6" }) })] }));
}
/** The submenu: a card of the same glass beside its row. It fades in where it lies, and out again. */
function GlassMenuSubContent({ children, className = '', sideOffset, alignOffset, dir, arrowPadding, ...rest }) {
    const placement = (0, glass_popup_1.usePopupPlacement)(dir, arrowPadding);
    const tokens = (0, context_1.useGlassTokens)('GlassMenu', 'GlassMenuSubContent');
    const tone = 'data-[glass-tone=dark]:[&_[data-destructive]]:text-red-400';
    const dark = (0, glass_surface_1.usePanelDark)();
    // The submenu shares the parent menu's glass, which draws past its box.
    return ((0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: dir, children: (0, jsx_runtime_1.jsx)(menu_1.MenuSubContent, { ...placement, "data-glass-skip": "", sideOffset: sideOffset ?? tokens.pixels(tokens.subMenuOffset ?? tokens.dimensions.subMenuOffset), alignOffset: alignOffset ?? -tokens.pixels(tokens.dimensions.subMenuInset), style: { minWidth: tokens.cssLength(tokens.dimensionOverrides?.minWidth) }, render: (0, jsx_runtime_1.jsx)(glass_card_1.GlassCard, { "data-adhere-liquid-glass": '', ...tokens.attributes, ...(0, glass_popup_1.surfaceCard)(dark), className: `${SURFACE} overflow-visible! origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-[ending-style]:duration-100 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:scale-100! ${tone} ${className}` }), ...rest, children: (0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "flex flex-col", children: children }) }) }));
}
exports.default = GlassMenu;
