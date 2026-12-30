'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDialogController = exports.createConfirm = exports.createAlertDialogController = void 0;
exports.GlassDialog = GlassDialog;
exports.GlassDialogTrigger = GlassDialogTrigger;
exports.GlassDialogContent = GlassDialogContent;
exports.GlassDialogIcon = GlassDialogIcon;
exports.GlassDialogTitle = GlassDialogTitle;
exports.GlassDialogDescription = GlassDialogDescription;
exports.GlassDialogFooter = GlassDialogFooter;
exports.GlassDialogClose = GlassDialogClose;
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassDialog — a pane of glass that rises over the whole page. The page dims and waits behind
// it; the pane comes up in the middle of the screen, a little past its size, then settled, in
// Card's glass frosted further, so what is on it reads over a page of text, and bends the page it
// covers. Closing lets it sink back, faster than it came.
// Inside, it is laid out as Apple's alerts are (Human Interface Guidelines, Alerts): the title and
// the message lead, further in from the edge than the buttons; the buttons are capsules, side by
// side and of one width, the main one trailing; three of them, or two that do not fit, stack,
// the main one on top and Cancel at the bottom; and the pane's corners are the buttons' corners
// grown by the space around them, so the two curves run together.
//
//   <GlassDialog>
//     <GlassDialogTrigger>Rename</GlassDialogTrigger>
//     <GlassDialogContent>
//       <GlassDialogTitle>Rename Board</GlassDialogTitle>
//       <GlassDialogDescription>Everyone on the team will see the new name.</GlassDialogDescription>
//       <GlassDialogFooter>
//         <GlassDialogClose>Cancel</GlassDialogClose>
//         <GlassDialogClose variant="solid" onClick={save}>Save</GlassDialogClose>
//       </GlassDialogFooter>
//     </GlassDialogContent>
//   </GlassDialog>
//
// The trigger is a GlassButton (`asChild` puts it on your own element); without one, open it
// yourself with `open` / `onOpenChange` or a controller (`createDialogController`).
// `inline` on the content keeps the dialog and its dim inside the positioned box around it
// (an app preview) instead of over the page; pair it with `modal="trap-focus"`.
// `alert` on GlassDialog makes it an alert dialog, for a question that must be answered
// ("Delete this board?"): a press outside does not close it, the pane is narrower, and focus
// starts on its first Close part, the least destructive answer. `createConfirm()` asks it from code:
// `if (await ask()) remove()`, with `controller={ask.controller}` on the dialog and
// `value="confirm"` on the Close part that agrees.
// UI SDK owns the behaviour (the top layer, the inert page, the focus trap, Escape, the outside
// press, ARIA); the kit's engine owns the material. Command-Period cancels, as Escape does. Needs @ui-sdk/core and @ui-sdk/react.
// Without WebGL2 it is a plain frosted panel. COPY VERBATIM. MIT — https://github.com/bilalgursen/liquid-glass
const direction_1 = require("../theme/direction");
const components_1 = require("../theme/components");
const context_1 = require("../theme/context");
const intl_1 = require("../intl");
const alert_dialog_1 = require("@ui-sdk/react/alert-dialog");
const dialog_1 = require("@ui-sdk/react/dialog");
const react_1 = require("react");
const engine_1 = require("./engine");
const glass_button_1 = require("./glass-button");
const glass_card_1 = require("./glass-card");
const glass_popup_1 = require("./glass-popup");
const glass_surface_1 = require("./glass-surface");
var alert_dialog_2 = require("@ui-sdk/react/alert-dialog");
Object.defineProperty(exports, "createAlertDialogController", { enumerable: true, get: function () { return alert_dialog_2.createAlertDialogController; } });
Object.defineProperty(exports, "createConfirm", { enumerable: true, get: function () { return alert_dialog_2.createConfirm; } });
var dialog_2 = require("@ui-sdk/react/dialog");
Object.defineProperty(exports, "createDialogController", { enumerable: true, get: function () { return dialog_2.createDialogController; } });
const DIM = 0.3;
/**
 * The pane's own glass, tuned over a page of text, and the glass of every surface that opens
 * over the page (GlassPopup's surfaces have the same values): Card's saturation with a 60% tint
 * (white, or the controls' own grey on a dark page: PANEL_DARK), a 10.25 px frost that lets 11% of the sharp page through
 * and is a little heavier at the rim, a bend that stays close to the edge, in the frame of a
 * frosted Card (`frame`): the light on its rim, the dark line outside it, and its corners.
 */
const TINT = 0.6;
const BLUR = 10.25;
const PANE = { frame: true, borderColor: '#000000', borderAlpha: 0, frostMix: 0.89, frostEdge: 1.15, bendDepth: 0.7, bendCurve: 12 };
const PANE_DARK = { borderColor: '#ffffff', borderAlpha: 0 };
/**
 * The pane's way in and out. It only fades and grows about its own middle, so the page the glass
 * pictured behind it is the page behind it at every size. In: up from 92% on a spring
 * (omega 16, zeta 0.6, sampled over 0.6 s), so it lands a little past its size and settles,
 * while it fades up. Out: it sinks to 97% and goes, in a quarter of the time.
 */
// (One literal: Tailwind reads class names from the source as they are written.)
const MOTION = '[transition:opacity_.2s_ease-out,scale_.6s_linear(0,0.094,0.303,0.54,0.752,0.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,0.993,0.991,0.991,0.993,0.995,1)] data-[starting-style]:scale-[0.92] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[ending-style]:[transition:opacity_.15s_cubic-bezier(0.23,1,0.32,1),scale_.15s_cubic-bezier(0.23,1,0.32,1)] motion-reduce:scale-100!';
/**
 * The pane's layout, measured on Apple's alert: the title and message 22 px in from the edge,
 * the buttons 14 px, 48 px tall capsules 10 px apart, and corners of 14 + 24 = 38 px. An alert
 * is narrower than a dialog (320 design px, a phone's alert), a dialog leaves room for a form (448 design px).
 */
const PANE_LAYOUT = 'flex-col gap-4 rounded-[38px] px-[22px] pt-[23px] pb-3.5';
/** The buttons inside the pane: capsules as tall as a finger needs. */
const ACTION = 'inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-40 data-[pending]:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0';
/**
 * Apple's system colours: the main action in systemBlue, white words on it, and a
 * destructive answer in systemRed words on the soft button. Each has its dark-mode value.
 */
const LOOK = {
    quiet: 'bg-current/10 hover:bg-current/15',
    solid: 'bg-[#0088ff] text-white hover:brightness-95 group-data-[glass-tone=dark]/glass:bg-[#0091ff] group-data-[glass-tone=dark]/glass:hover:brightness-110',
    // The soft button's grey under red words (`current` would be red here): the pane's ink at 10%.
    destructive: 'bg-neutral-900/10 text-[#ff383c] hover:bg-neutral-900/15 group-data-[glass-tone=dark]/glass:bg-white/10 group-data-[glass-tone=dark]/glass:text-[#ff4245] group-data-[glass-tone=dark]/glass:hover:bg-white/15',
};
/** The parts the dialog is made of: a dialog's, or an alert dialog's. The glass is the same. */
const DIALOG = { Trigger: dialog_1.DialogTrigger, Backdrop: dialog_1.DialogBackdrop, Content: dialog_1.DialogContent, Title: dialog_1.DialogTitle, Description: dialog_1.DialogDescription, Close: dialog_1.DialogClose };
// (Only the type of the controller a trigger outside takes differs.)
const ALERT = { Trigger: alert_dialog_1.AlertDialogTrigger, Backdrop: alert_dialog_1.AlertDialogBackdrop, Content: alert_dialog_1.AlertDialogContent, Title: alert_dialog_1.AlertDialogTitle, Description: alert_dialog_1.AlertDialogDescription, Close: alert_dialog_1.AlertDialogClose };
const Parts = (0, react_1.createContext)(DIALOG);
/** How the dialog shares the page: beside it (`modal={false}`), nothing is dimmed. */
const Modal = (0, react_1.createContext)(true);
function GlassDialog(props) {
    const Intl = (0, intl_1.useIntl)();
    const _tokens = (0, context_1.useGlassTokens)('GlassDialog');
    // The program of its glass is ready before it opens.
    (0, react_1.useEffect)(() => (0, engine_1.announceGlass)('frame', 'bend', 'pass'), []);
    if (props.alert) {
        const { alert: _, children, dir, ...options } = props;
        return ((0, jsx_runtime_1.jsx)(alert_dialog_1.AlertDialog, { pendingAnnouncement: Intl.get('loading'), ...options, children: (0, jsx_runtime_1.jsx)(Parts.Provider, { value: ALERT, children: (0, jsx_runtime_1.jsx)(glass_popup_1.PopupDirectionScope, { dir: dir, children: children }) }) }));
    }
    const { alert: _, children, dir, modal = true, ...options } = props;
    return ((0, jsx_runtime_1.jsx)(dialog_1.Dialog, { modal: modal, pendingAnnouncement: Intl.get('loading'), ...options, children: (0, jsx_runtime_1.jsx)(Modal.Provider, { value: modal, children: (0, jsx_runtime_1.jsx)(glass_popup_1.PopupDirectionScope, { dir: dir, children: children }) }) }));
}
/** The button that opens the dialog: a GlassButton, with its props. Outside the dialog, connect it with `controller`. */
function GlassDialogTrigger({ children, asChild = false, className, material, size, icon, iconPosition, tint, pull, ...triggerProps }) {
    const rest = (0, glass_popup_1.usePopupTriggerProps)(triggerProps);
    const tokens = (0, context_1.useGlassTokens)('GlassDialog', 'GlassDialogTrigger');
    const { Trigger: DialogTrigger } = (0, react_1.useContext)(Parts);
    if (asChild)
        return (0, jsx_runtime_1.jsx)(DialogTrigger, { render: react_1.Children.only(children), ...rest });
    return ((0, jsx_runtime_1.jsx)(DialogTrigger, { render: (0, jsx_runtime_1.jsx)(glass_button_1.GlassButton, { "data-adhere-liquid-glass": '', ...tokens.attributes, material: material ?? tokens.glassMaterial, size: size, icon: icon, iconPosition: iconPosition, tint: tint, pull: pull, className: className }), ...rest, children: children }));
}
/**
 * The pane, in the middle of the page (of its frame with `inline`), and the dim behind it.
 * 448 design px wide at most (320 design px for an alert); it is never a scroll box itself (the glass is drawn a little past its
 * edge), so long content scrolls in an element of its own inside (`min-h-0 overflow-y-auto`).
 */
function GlassDialogContent({ children, className = '', dim: ownDim, tint: ownTint, blur: ownBlur, optics: ownOptics, inline = false, onKeyDown, dir, ...rest }) {
    const effectiveDir = (0, glass_popup_1.usePopupDirection)(dir);
    const tokens = (0, context_1.useGlassTokens)('GlassDialog', 'GlassDialogContent');
    const dim = ownDim ?? tokens.maskOpacity ?? DIM;
    const tint = ownTint ?? tokens.glassTint;
    const blur = ownBlur ?? tokens.glassBlur ?? BLUR;
    const optics = (0, react_1.useMemo)(() => (0, components_1.componentOptics)(PANE, tokens, ownOptics), [tokens, ownOptics]);
    const modal = (0, react_1.useContext)(Modal);
    const parts = (0, react_1.useContext)(Parts);
    const size = tokens.dimensions;
    const width = tokens.cssLength(parts === ALERT ? tokens.alertWidth : tokens.panelWidth);
    const defaultWidth = tokens.cssLength(`${parts === ALERT ? size.alertWidth : size.panelWidth}px`);
    const inset = tokens.cssLength(`${2 * size.viewportInset}px`);
    const { Backdrop: DialogBackdrop, Content: DialogContent } = parts;
    const panel = (0, glass_surface_1.usePanelDark)();
    // Yours over the pane's own; a line colour or opacity of yours draws that line inside the frame, on dark glass too.
    const glass = (0, react_1.useMemo)(() => {
        const lined = optics?.borderColor !== undefined || optics?.borderWidth !== undefined;
        const line = (alpha) => ({
            ...(lined ? { borderAlpha: alpha } : null),
            ...(optics?.borderColor !== undefined ? { borderColor: optics.borderColor } : null),
            ...(optics?.borderAlpha !== undefined ? { borderAlpha: optics.borderAlpha } : null),
        });
        return { ...PANE, ...line(0.08), ...optics, dark: { ...PANE_DARK, tintColor: panel.color, tint: tint ?? panel.tint, ...line(0.79), ...optics?.dark } };
    }, [optics, tint, panel]);
    const place = inline ? 'absolute z-50' : 'fixed';
    return ((0, jsx_runtime_1.jsxs)(direction_1.DirectionScope, { dir: dir, children: [modal !== false && dim > 0 && ((0, jsx_runtime_1.jsx)(DialogBackdrop
            // The glass pictures the page as it is, not its dim.
            , { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-skip": "", className: `${place} inset-0 m-0 size-auto border-0 bg-black/(--glass-dialog-dim) p-0 transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[starting-style]:opacity-0`, style: { backgroundColor: ownDim === undefined && tokens.maskOpacity === undefined ? tokens.colorBgMask : undefined, '--glass-dialog-dim': `${Math.min(1, dim) * 100}%` } })), (0, jsx_runtime_1.jsxs)(DialogContent, { dir: effectiveDir, "data-glass-skip": "", inline: inline, onKeyDown: (event) => {
                    // Command-Period cancels, as it does an alert on Apple platforms: it is Escape.
                    if (event.metaKey && event.key === '.') {
                        event.preventDefault();
                        event.currentTarget.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
                    }
                    onKeyDown?.(event);
                }, render: (0, jsx_runtime_1.jsx)(glass_card_1.GlassCard, { "data-adhere-liquid-glass": '', ...tokens.attributes, surface: tokens.glassSurface ?? 'liquid', style: {
                        width,
                        ['--glass-dialog-width']: defaultWidth,
                        maxWidth: `calc(100% - ${inset})`,
                        maxHeight: `calc(${inline ? '100%' : '100dvh'} - ${inset})`,
                        borderRadius: tokens.cssLength(tokens.panelRadius ?? tokens.borderRadius),
                    }, tint: tint ?? TINT, blur: blur, optics: glass, className: `group/glass ${place} inset-0 m-auto flex h-fit w-(--glass-dialog-width) ${PANE_LAYOUT} overflow-visible! text-[15px] outline-none ${MOTION} ${className}` }), ...rest, children: [(0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, className: "pointer-events-none absolute inset-0 -z-[3] rounded-[inherit] shadow-[0_28px_70px_rgb(0_0_0/0.16)]" }), children] })] }));
}
/**
 * An icon over the title, at its leading edge, as a Mac shows the app's icon in an alert: your
 * app's mark, or a symbol of what the alert is about. A caution sign is for the rare alert that
 * may lose something unexpectedly; used everywhere it stops meaning anything.
 */
function GlassDialogIcon({ className = '', ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassDialog', 'GlassDialogIcon');
    return (0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, style: { width: tokens.cssLength(tokens.iconSize ?? tokens.dimensionOverrides?.iconSize), height: tokens.cssLength(tokens.iconSize ?? tokens.dimensionOverrides?.iconSize) }, className: `-mb-1 flex size-12 shrink-0 items-center justify-center rounded-full bg-current/8 [&_svg]:size-6 [&_svg]:shrink-0 ${className}`, ...rest });
}
/**
 * Names the dialog (an `h2`): what happened, in two lines at most. A whole sentence ends in its
 * mark ("Empty the trash?"); a fragment does not ("Rename Board").
 */
function GlassDialogTitle({ className = '', ...rest }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassDialog', 'GlassDialogTitle');
    const { Title } = (0, react_1.useContext)(Parts);
    return (0, jsx_runtime_1.jsx)(Title, { "data-adhere-liquid-glass": '', ..._tokens.attributes, className: `text-[17px] leading-[22px] font-semibold text-pretty ${className}`, ...rest });
}
/** Says what the title cannot (a `p`): short, in whole sentences, and only when it adds something. */
function GlassDialogDescription({ className = '', ...rest }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassDialog', 'GlassDialogDescription');
    const { Description } = (0, react_1.useContext)(Parts);
    return (0, jsx_runtime_1.jsx)(Description, { "data-adhere-liquid-glass": '', ..._tokens.attributes, className: `-mt-2.5 text-[15px] leading-5 text-pretty opacity-70 ${className}`, ...rest });
}
/**
 * The answers, at the end of the pane, no more than three. Write them in the order of a row:
 * Cancel first, the main action last. One or two sit side by side, one width each, the main one
 * trailing; two that do not fit, or three, stack, the main one on top and Cancel at the bottom.
 * `stack` stacks them always, `stack={false}` keeps three in a row.
 */
function GlassDialogFooter({ className = '', stack, children, ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassDialog', 'GlassDialogFooter');
    const stacked = stack ?? react_1.Children.toArray(children).length > 2;
    // A row that wraps backwards. Each button starts at half the row (less half the gap) and never
    // narrower than its words, so the two share it in one width until either needs more than half;
    // then they wrap, and the first (Cancel) goes to the bottom line. One alone fills the row.
    const layout = stacked ? 'flex-col-reverse' : 'flex-wrap-reverse *:grow *:basis-[calc(50%-var(--glass-footer-half-gap))]';
    const gap = tokens.footerGap ?? tokens.dimensions.footerGap;
    return ((0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, style: { gap: tokens.cssLength(gap), ['--glass-footer-half-gap']: tokens.cssLength(`${gap / 2}px`) }, className: `-mx-2 mt-2.5 flex gap-2.5 ${layout} ${className}`, ...rest, children: children }));
}
/**
 * A button that closes the dialog; `onClick` runs as it does. Its `value` is reported as the
 * `returnValue` of `onOpenChange`, and an `action` that returns a Promise keeps the dialog open until it settles.
 * With `type="submit"` inside a `<form method="dialog">` it submits the form instead, and the
 * form closes the dialog once it is valid.
 */
function GlassDialogClose({ variant = 'quiet', className = '', type, action, ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassDialog', 'GlassDialogClose');
    const { Close: DialogClose } = (0, react_1.useContext)(Parts);
    const look = `${ACTION} ${LOOK[variant]} ${className}`;
    const style = {
        height: tokens.cssLength(tokens.closeSize ?? tokens.dimensionOverrides?.closeSize),
        backgroundColor: variant === 'solid' ? tokens.colorPrimary : undefined,
        color: variant === 'solid' ? tokens.colorTextLightSolid : variant === 'destructive' ? tokens.colorError : undefined,
    };
    // A press lights the pane where it lands, as a choice in a menu does.
    if (type === 'submit')
        return (0, jsx_runtime_1.jsx)("button", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-pick": "", style: style, type: "submit", className: look, ...rest });
    return (0, jsx_runtime_1.jsx)(DialogClose, { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-pick": "", style: style, action: action, className: look, ...rest });
}
exports.default = GlassDialog;
