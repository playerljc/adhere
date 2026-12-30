'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassSelect = GlassSelect;
const react_1 = require("react");
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassSelect — a select whose list is one body of liquid glass with its trigger: it swells out
// of the whole button, holds on by a neck that thins and snaps, and closes by the same motion
// played backwards (GlassPopup, `glass-popup.tsx`).
//
//   <GlassSelect label="Role" placeholder="Pick a role" options={[{ value: 'admin', label: 'Admin' }]} />
//
// A long list: give its options a `group` and they stand under its name; `search` puts a field over
// them that narrows them as you type, by their label or their group's name.
//
//   <GlassSelect label="City" search="Search cities" options={[{ value: 'izmir', label: 'Izmir', group: 'Türkiye' }]} />
//
// UI SDK owns the behaviour (keyboard, typeahead, focus, the top layer, positioning, ARIA); the
// kit's engine owns the material. Needs @ui-sdk/core and @ui-sdk/react.
// Without WebGL2 it is a plain frosted list.
const direction_1 = require("../theme/direction");
const context_1 = require("../theme/context");
const intl_1 = require("../intl");
const select_1 = require("@ui-sdk/react/select");
const text_match_1 = require("@ui-sdk/react/text-match");
const react_2 = require("react");
const glass_popup_1 = require("./glass-popup");
/** Where `query` is in `text`, as UI SDK's own filter finds it: case and accents by the rules of the browser's language. */
const found = (text, query) => (query.trim() ? (0, text_match_1.matchRanges)(text, query, 'contains') : []);
/** An option's text while something is typed: the letters that match stand out, the rest step back. */
const matched = (text, query) => {
    const ranges = found(text, query);
    return ranges.length ? (0, text_match_1.matchSegments)(text, ranges).map((s, i) => (s.match ? s.text : (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', className: "opacity-60", children: s.text }, i))) : text;
};
function GlassSelect(props) {
    return ((0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: props.dir, children: (0, jsx_runtime_1.jsx)(GlassSelectField, { ...props }) }));
}
function GlassSelectField({ label, options, value, defaultValue, onValueChange, placeholder, search, empty: ownEmpty, disabled, name, tempo, surface, className = '' }) {
    const Intl = (0, intl_1.useIntl)();
    const empty = ownEmpty === undefined ? Intl.get('no_results') : ownEmpty;
    const tokens = (0, context_1.useGlassTokens)('GlassSelect');
    const host = (0, react_2.useRef)(null);
    const { dir } = (0, direction_1.useDirection)(undefined, host);
    const placement = (0, glass_popup_1.usePopupPlacement)(undefined, undefined, host);
    const dims = tokens.dimensions;
    const popup = (0, glass_popup_1.useGlassPopup)({ glassTokens: tokens, matchWidth: true, tempo, surface });
    const controlled = value !== undefined ? { value } : {};
    const initial = defaultValue !== undefined ? { defaultValue } : {};
    // The search finds an option by its label and by its group's name. UI SDK keeps the text: `query` only
    // follows it, for the letters that stand out. Handed back to it, the highlight comes a letter late, and
    // Enter takes an option that is no longer in the list.
    const [query, setQuery] = (0, react_2.useState)('');
    const filter = (0, react_2.useMemo)(() => {
        const groups = new Map(options.map((o) => [o.value, o.group ?? '']));
        return (item, typed) => !typed.trim() || found(item.label ?? item.value, typed).length > 0 || found(groups.get(item.value) ?? '', typed).length > 0;
    }, [options]);
    const searching = search ? { onQueryChange: (next) => setQuery(next), filter } : {};
    const item = (o, i) => ((0, react_1.createElement)(select_1.SelectItem, { "data-adhere-liquid-glass": '', ...tokens.attributes, key: o.value, value: o.value, label: typeof o.label === 'string' ? o.label : undefined, disabled: o.disabled, style: { '--glass-i': i, height: tokens.cssLength(tokens.optionHeight ?? dims.optionHeight) }, className: `relative flex h-10 cursor-pointer items-center rounded-2xl px-3.5 font-medium outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-black/8 data-[selected]:font-semibold dark:data-[highlighted]:bg-white/12${search ? ' justify-between gap-3' : ''}` },
        search && typeof o.label === 'string' ? (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "min-w-0 truncate", children: matched(o.label, query) }) : o.label,
        search && ((0, jsx_runtime_1.jsx)(select_1.SelectItemIndicator, { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "shrink-0", children: (0, jsx_runtime_1.jsx)("svg", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinecap: "round", strokeLinejoin: "round", className: "size-4", children: (0, jsx_runtime_1.jsx)("path", { d: "m5 12.5 4.5 4.5L19 7.5" }) }) }))));
    // Options of one group, next to each other, under its name. `from` is the turn its first option arrives in, and the name with it; the search field comes before them all.
    const runs = [];
    options.forEach((o, i) => {
        const last = runs.at(-1);
        if (last && last.group === o.group)
            last.options.push(o);
        else
            runs.push({ group: o.group, from: search ? i + 1 : i, options: [o] });
    });
    const list = ((0, jsx_runtime_1.jsx)(select_1.SelectList, { "data-adhere-liquid-glass": '', ...tokens.attributes, className: `max-h-72 overflow-y-auto rounded-[18px] outline-none${search ? ' overscroll-contain' : ''}`, children: runs.map(({ group, from, options }) => group ? ((0, jsx_runtime_1.jsxs)(select_1.SelectGroup, { children: [(0, jsx_runtime_1.jsx)(select_1.SelectGroupLabel, { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-item": "", style: { '--glass-i': from, '--glass-base': 0.55 }, className: "px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none", children: group }), options.map((o, i) => item(o, from + i))] }, `${group} ${options[0].value}`)) : (options.map((o, i) => item(o, from + i)))) }));
    return ((0, jsx_runtime_1.jsxs)(select_1.Select, { ...controlled, ...initial, ...searching, onValueChange: (next) => onValueChange?.(next ?? null), placeholder: placeholder, disabled: disabled, name: name, children: [(0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: host, dir: dir, className: `flex w-64 flex-col gap-2 ${className}`, style: { width: /(^|\s)!?w-/.test(className) ? undefined : tokens.cssLength(tokens.dimensionOverrides?.width) }, children: [(0, jsx_runtime_1.jsx)(select_1.SelectLabel, { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "text-sm font-medium text-neutral-900 dark:text-white", children: label }), (0, jsx_runtime_1.jsxs)(select_1.SelectTrigger, { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-host": "", style: { height: tokens.cssLength(tokens.dimensionOverrides?.height ?? tokens.controlHeight ?? dims.height), borderRadius: tokens.cssLength(tokens.borderRadius) }, className: "flex h-12 w-full cursor-pointer items-center justify-between rounded-full border border-black/10 bg-white/60 pe-4 ps-5 text-[15px] font-medium text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900", children: [(0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupAnchor, { popup: popup }), (0, jsx_runtime_1.jsx)(select_1.SelectValue, {}), (0, jsx_runtime_1.jsx)("svg", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "size-4 shrink-0 opacity-60", children: (0, jsx_runtime_1.jsx)("path", { d: "m6 9 6 6 6-6" }) })] })] }), (0, jsx_runtime_1.jsxs)(select_1.SelectContent, { "data-adhere-liquid-glass": '', ...tokens.attributes, ...placement, "data-glass-popup": "", "data-glass-skip": "", sideOffset: tokens.pixels(dims.popupOffset), style: { borderRadius: tokens.cssLength(tokens.popupRadius ?? dims.popupRadius) }, className: "rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900", children: [(0, jsx_runtime_1.jsx)(glass_popup_1.GlassPopupSurface, { popup: popup }), search ? (
                    // One content for the glass to carry: the field and the list arrive and leave together.
                    (0, jsx_runtime_1.jsxs)("div", { "data-glass-list": "", children: [(0, jsx_runtime_1.jsxs)("div", { "data-glass-item": "", style: { '--glass-i': 0 }, children: [(0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "flex h-10 items-center gap-2.5 px-3.5", style: { height: tokens.cssLength(dims.searchHeight) }, children: [(0, jsx_runtime_1.jsxs)("svg", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", className: "size-4 shrink-0 opacity-60", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "11", cy: "11", r: "7" }), (0, jsx_runtime_1.jsx)("path", { d: "m20 20-4-4" })] }), (0, jsx_runtime_1.jsx)(select_1.SelectInput, { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-label": search, placeholder: search, autoComplete: "off", autoCorrect: "off", spellCheck: false, className: "h-full min-w-0 flex-1 bg-transparent font-medium text-[16px] outline-none placeholder:font-normal placeholder:text-current/60 sm:text-[15px]" })] }), (0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: "mx-3.5 mb-1.5 h-px bg-current/10" })] }), list, (0, jsx_runtime_1.jsx)(select_1.SelectEmpty, { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "text-center text-sm opacity-60 not-empty:px-4 not-empty:py-6", children: empty })] })) : (list)] })] }));
}
exports.default = GlassSelect;
