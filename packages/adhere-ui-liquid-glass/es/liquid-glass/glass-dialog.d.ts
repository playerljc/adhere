import { type AlertDialogProps } from '@ui-sdk/react/alert-dialog';
import { DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger, type DialogProps } from '@ui-sdk/react/dialog';
import { type ComponentProps, type HTMLAttributes, type ReactNode } from 'react';
import { type GlassButtonProps } from "./glass-button.js";
import { type GlassCardProps } from "./glass-card.js";
export { createAlertDialogController, createConfirm } from '@ui-sdk/react/alert-dialog';
export { createDialogController } from '@ui-sdk/react/dialog';
/**
 * The dialog is always a pane in the middle: a sheet is another component's motion.
 * `alert` makes it an alert dialog: always modal, a press outside does not close it, and its
 * controller is `createAlertDialogController()` or the `controller` of a `createConfirm()`.
 */
export type GlassDialogProps = ((Omit<DialogProps, 'presentation'> & {
    alert?: false;
}) | (AlertDialogProps & {
    alert: true;
})) & {
    dir?: 'ltr' | 'rtl';
};
export type GlassDialogTriggerProps = {
    children?: ReactNode;
    /** Render the trigger on the single child element (your own button, a GlassButtonGroupItem) instead of a GlassButton. */
    asChild?: boolean;
    className?: string;
} & Pick<GlassButtonProps, 'material' | 'size' | 'icon' | 'iconPosition' | 'tint' | 'pull'> & Omit<ComponentProps<typeof DialogTrigger>, 'children' | 'className' | 'render'>;
export type GlassDialogContentProps = {
    children?: ReactNode;
    className?: string;
    /** How dark the page goes behind the dialog, 0–1 (default 0.3). `0` leaves it as it is, and so does `modal={false}`. */
    dim?: number;
    /** The pane's glass: how much tint covers the page (0–1, default 0.6: white on a light page; on a dark one the controls' grey, 0.7). */
    tint?: number;
    /** The pane's glass: how much the page is frosted, in px like CSS `blur()` (default 10.25). */
    blur?: number;
} & Pick<GlassCardProps, 'optics'> & Omit<ComponentProps<typeof DialogContent>, 'children' | 'className' | 'render'>;
export type GlassDialogCloseProps = {
    /**
     * `quiet`: a soft button in the pane's own tone (Cancel, and every other answer). `solid`: the
     * main action, in Apple's blue. `destructive`: Apple's red, in words on the soft button, for an
     * answer that destroys something the visitor did not set out to destroy ("Don't Save"). When
     * they did choose it (Empty Trash), the answer that confirms it is `solid`.
     */
    variant?: 'quiet' | 'solid' | 'destructive';
    className?: string;
} & Omit<ComponentProps<typeof DialogClose>, 'className' | 'render'>;
export declare function GlassDialog(props: GlassDialogProps): import("react").JSX.Element;
/** The button that opens the dialog: a GlassButton, with its props. Outside the dialog, connect it with `controller`. */
export declare function GlassDialogTrigger({ children, asChild, className, material, size, icon, iconPosition, tint, pull, ...triggerProps }: GlassDialogTriggerProps): import("react").JSX.Element;
/**
 * The pane, in the middle of the page (of its frame with `inline`), and the dim behind it.
 * 448 design px wide at most (320 design px for an alert); it is never a scroll box itself (the glass is drawn a little past its
 * edge), so long content scrolls in an element of its own inside (`min-h-0 overflow-y-auto`).
 */
export declare function GlassDialogContent({ children, className, dim: ownDim, tint: ownTint, blur: ownBlur, optics: ownOptics, inline, onKeyDown, dir, ...rest }: GlassDialogContentProps): import("react").JSX.Element;
/**
 * An icon over the title, at its leading edge, as a Mac shows the app's icon in an alert: your
 * app's mark, or a symbol of what the alert is about. A caution sign is for the rare alert that
 * may lose something unexpectedly; used everywhere it stops meaning anything.
 */
export declare function GlassDialogIcon({ className, ...rest }: {
    className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'className'>): import("react").JSX.Element;
/**
 * Names the dialog (an `h2`): what happened, in two lines at most. A whole sentence ends in its
 * mark ("Empty the trash?"); a fragment does not ("Rename Board").
 */
export declare function GlassDialogTitle({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof DialogTitle>, 'className' | 'render'>): import("react").JSX.Element;
/** Says what the title cannot (a `p`): short, in whole sentences, and only when it adds something. */
export declare function GlassDialogDescription({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof DialogDescription>, 'className' | 'render'>): import("react").JSX.Element;
/**
 * The answers, at the end of the pane, no more than three. Write them in the order of a row:
 * Cancel first, the main action last. One or two sit side by side, one width each, the main one
 * trailing; two that do not fit, or three, stack, the main one on top and Cancel at the bottom.
 * `stack` stacks them always, `stack={false}` keeps three in a row.
 */
export declare function GlassDialogFooter({ className, stack, children, ...rest }: {
    className?: string;
    stack?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'className'>): import("react").JSX.Element;
/**
 * A button that closes the dialog; `onClick` runs as it does. Its `value` is reported as the
 * `returnValue` of `onOpenChange`, and an `action` that returns a Promise keeps the dialog open until it settles.
 * With `type="submit"` inside a `<form method="dialog">` it submits the form instead, and the
 * form closes the dialog once it is valid.
 */
export declare function GlassDialogClose({ variant, className, type, action, ...rest }: GlassDialogCloseProps): import("react").JSX.Element;
export default GlassDialog;
