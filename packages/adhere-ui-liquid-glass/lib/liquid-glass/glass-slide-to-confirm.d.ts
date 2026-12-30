import type { GlassDirection } from "../theme/types.js";
import { type ReactNode } from 'react';
export type GlassSlideState = 'idle' | 'pending' | 'success';
export type GlassSlideSize = 'sm' | 'md' | 'lg' | 'xl';
export type GlassSlideToConfirmProps = {
    dir?: GlassDirection;
    /** The instruction, written in the track and used as the slider's name: "Slide to send $240". */
    children: string;
    /** Runs once the thumb reaches the end. Return a promise to stay pending until it settles. */
    onConfirm: () => unknown;
    /** Called when `onConfirm` throws or rejects; the thumb springs back to the start. */
    onConfirmError?: (error: unknown) => void;
    /** Written beside the spinner while `onConfirm` runs. */
    pendingLabel?: string;
    /** Written beside the check once it succeeds. */
    successLabel?: string;
    /** Replaces the instruction after a failure, until the next slide. */
    errorLabel?: string;
    /** Share of the track the thumb must pass before letting go confirms. The end itself confirms without letting go. */
    threshold?: number;
    /** Milliseconds after a success before the track opens again. `0` stays confirmed. */
    resetAfter?: number;
    /** Nudge the thumb every few seconds until it has been touched, to show that it moves. */
    hint?: boolean;
    /** The label is dim and a band of light crosses it again and again, at rest and while the thumb is dragged over it. `false` leaves the label plain. */
    shimmer?: boolean;
    /** The thumb's idle icon (default: a chevron). */
    icon?: ReactNode;
    size?: GlassSlideSize;
    /** Classes of the fill the thumb pulls behind it: its `bg-*` and the `text-*` written on it. */
    fillClassName?: string;
    /** `false` leaves the track bare: the thumb pulls no fill behind it, and `fillClassName` colours the success alone. */
    fill?: boolean;
    /** The held thumb's rim mirrors the page around the track: a colourful neighbour lights the rim that faces it, and the icon glows. */
    mirror?: boolean;
    disabled?: boolean;
    className?: string;
};
export declare function GlassSlideToConfirm({ dir, children, onConfirm, onConfirmError, pendingLabel, successLabel, errorLabel, threshold, resetAfter, hint, shimmer, icon, size, fillClassName: customFill, fill, mirror, disabled, className, }: GlassSlideToConfirmProps): import("react").JSX.Element;
export default GlassSlideToConfirm;
