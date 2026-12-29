import { Toast, ToastAction, ToastClose, ToastDescription, ToastTitle, type ToastData, type ToastItem, type ToastRegionProps } from '@ui-sdk/react/toast';
import { type ComponentProps, type ReactNode } from 'react';
import { type GlassOptics } from "./glass-layer.js";
export { createToaster, toast } from '@ui-sdk/react/toast';
export type { ToastData as GlassToastData } from '@ui-sdk/react/toast';
export type GlassToasterProps = {
    /** Renders each toast, with `GlassToast` and its parts. Left out, every toast is a `GlassToast` with its icon, title, description, cancel button and action. */
    children?: (toast: ToastData<ReactNode>, item: ToastItem<ReactNode>) => ReactNode;
    /** The page leans in towards a toast as it arrives, and ripples as it lets go (default `true`). `false` leaves the page still. */
    gather?: boolean;
    /** How far the stack keeps from the edges of the screen, in px (default 16). */
    offset?: number;
    /** A name for the list, shown at the start of its header while the stack is open (Notifications, an app's name). Left out, the header is its two buttons alone. */
    title?: ReactNode;
    /** The words on the header's buttons, in the page's language (default `{ less: 'Show less', clear: 'Clear' }`). */
    labels?: {
        less?: string;
        clear?: string;
    };
    /** The toasts' glass: how much tint covers the page (0–1, default 0.6: white on a light page; on a dark one the controls' grey, 0.7). */
    tint?: number;
    /** The toasts' glass: how much the page is frosted, in px like CSS `blur()` (default 10.25). */
    blur?: number;
    /** Fine-tuning of the toasts' glass, merged over their own. */
    optics?: GlassOptics;
    /** Classes for the region: `w-[min(22.5rem,calc(100vw-2rem))]` by default. */
    className?: string;
} & Pick<ToastRegionProps, 'toaster' | 'side' | 'align' | 'maxVisible' | 'expanded' | 'shortcut' | 'pendingAnnouncement' | 'container' | 'aria-label'>;
export type GlassToastProps = {
    /** The toast's content: its parts, and anything of yours. Left out: the title, the description and the action. */
    children?: ReactNode;
    /** What stands before the text, in place of the type's icon (an avatar, an app's mark). `null`: nothing. */
    icon?: ReactNode;
    /** Classes for the toast: `rounded-[22px]` by default. */
    className?: string;
} & Omit<ComponentProps<typeof Toast>, 'children' | 'className' | 'render' | 'style'>;
/**
 * The header's row has no glass to show: no tint, no line, no bend, no light and no shadow, and
 * no edge. It only frosts the page behind it, so the list's name reads over whatever the list
 * covers, and the frost has nowhere it begins: it reaches `x` px past the row on either side,
 * `top` px above it and `bottom` px below, and grows from nothing at that edge to `peak` of the
 * toasts' own blur `rampX` px in from the sides, `rampTop` px in from the top and `rampBottom`
 * px in from the bottom. It is `layers` layers of the page's own backdrop blur, each more
 * blurred than the one before it and begun a step further in, so the blur grows instead of a
 * blurred page fading in over a sharp one. Each blurs what the ones before it left, so in the
 * middle they add up to that blur (the square root of the sum of their squares). The least
 * blurred stays near 2 px: WebKit draws a blur of under two device px badly. The stack stands
 * 16 px from the edges of the screen, nearer than `x`: the frost is cut where the screen ends
 * (iOS would count what reaches past the edge into the width of the page), and its masks keep the
 * places they have uncut (`cut`). With no `rampBottom` it ends under the first toast. Read as the
 * header renders, so /toast-lab can tune it.
 */
export declare const HAZE: {
    x: number;
    top: number;
    bottom: number;
    rampX: number;
    rampTop: number;
    rampBottom: number;
    layers: number;
    peak: number;
};
/**
 * A toast comes up once the page has leant in half way: `wait` is that share of the lean's time
 * (GATHER.in). It then grows from `from` of its size on a spring, a little past its size and
 * settled, while it fades up; the page lets go under it as it lands. The spring is the one
 * Dialog's pane rises on: mass 1, stiffness 256, damping 19.2 (omega 16, zeta 0.6). The page
 * softens around the place it leans in towards in a ring of blur `haze` px wide, wider for a
 * toast than for anything else that leans the page (GATHER.haze in glass-gather.ts, which Sweep
 * keeps). Read as each toast arrives, so /toast-lab can tune them.
 */
export declare const ARRIVE: {
    wait: number;
    from: number;
    mass: number;
    stiffness: number;
    damping: number;
    haze: number;
};
/**
 * A toast goes where it stands, as a notification does when its cross is pressed: within `time`
 * seconds what it says blurs away (to `blur` px, a fifth of that on the very first frame), and
 * the glass fades as it grows to `scale` of its size, so the page shows sharp through it before
 * it has gone. The cross in its corner is gone on that first frame. Closed from its corner or
 * with a button, left by itself or cleared with the list, every toast goes this way; one that is
 * swiped away does too, on its way off to the side. Read as each toast arrives, so /toast-lab
 * can tune them.
 */
export declare const LEAVE: {
    time: number;
    blur: number;
    scale: number;
};
/**
 * The stack of toasts. Place it once, near the root of your app; `toast()` then shows a toast
 * from anywhere. It stands in the top layer, 16 px from the edges of the screen: at the end of the top
 * edge (the top right corner), or on the side and the end you give it.
 */
export declare function GlassToaster({ children, gather: ownGather, offset: ownOffset, title, labels, tint: ownTint, blur: ownBlur, optics: ownOptics, className, side, align, expanded, toaster, ...rest }: GlassToasterProps): import("react").JSX.Element;
/** One toast: a pane of glass in the stack. Inside a `GlassToaster` only. */
export declare function GlassToast({ children, icon, className, ...rest }: GlassToastProps): import("react").JSX.Element;
/** The toast's title (a `div`); its `title` when it has no children. Put it in a column with the description. */
export declare function GlassToastTitle({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof ToastTitle>, 'className' | 'render'>): import("react").JSX.Element;
/** More detail under the title (a `div`); the toast's `description` when it has no children. */
export declare function GlassToastDescription({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof ToastDescription>, 'className' | 'render'>): import("react").JSX.Element;
/**
 * The toast's action, like Undo: a soft pill in the toast's own tone, a link when the action has
 * an `href`. Its label is the action's own unless you give it children. A Promise from its
 * handler keeps the toast open and the button pending. A press lights the toast where it lands.
 */
export declare function GlassToastAction({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof ToastAction>, 'className' | 'render'>): import("react").JSX.Element;
/** A button that closes the toast, as plain text beside the action (Dismiss, Got it). Its `action` runs first; a Promise from it keeps the toast open until it settles. */
export declare function GlassToastClose({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof ToastClose>, 'className' | 'render'>): import("react").JSX.Element;
export default GlassToaster;
