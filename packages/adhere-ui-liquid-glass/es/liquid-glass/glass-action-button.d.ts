import { Button } from '@ui-sdk/react/button';
import { type ComponentProps, type ReactNode } from 'react';
import { type GlassMaterial } from "./glass-layer.js";
import { type GlassSurface } from "./glass-surface.js";
import { type SWEEP, type SweepFrom } from "./glass-sweep.js";
export type GlassActionState = 'idle' | 'pending' | 'success';
/** The page's turn on a success: `sweepPage`'s own options, with the action as its work. */
export type GlassActionSweep = {
    /**
     * Turns the page as the band leaves: a navigation, or a state update (flushed for you). It runs
     * inside a view transition, so the new page has to be there when it returns or resolves.
     * Left out, the band crosses the page as it is, and the button's success is what has changed.
     */
    change?: () => unknown;
    /** Where the band comes from: a side of the screen, or `center`, a ring out of the button. Default: `SWEEP.from`. */
    from?: SweepFrom;
    /** Four colours of your own (hex), from the back of the band's wake to its front; `null` is the kit's palette. Default: `SWEEP.colors`. */
    colors?: readonly string[] | null;
    /** Numbers of `SWEEP` for this button's turn alone (a palette of its own, say), as `sweepPage` takes them. `from` and `colors` win over it. */
    tune?: Partial<typeof SWEEP>;
};
export type GlassActionButtonProps = {
    /** The idle label; also the button's accessible name. */
    children: ReactNode;
    /** Runs on press. Return a promise to stay pending until it settles. */
    onAction: () => unknown;
    /** Called when `onAction` throws or rejects; the button returns to idle. */
    onActionError?: (error: unknown) => void;
    /** Label while `onAction` runs. Default: the idle label. */
    pendingLabel?: ReactNode;
    /** Label after `onAction` succeeds. Default: the idle label. */
    successLabel?: ReactNode;
    /** Replaces the idle label after a failure, until the next press: say what went wrong and that a press tries again. Default: the idle label. */
    errorLabel?: ReactNode;
    /** Milliseconds after a success before the droplet splits off again. 0 (default) stays merged. */
    resetAfter?: number;
    /** Change it to return to idle: the droplet splits off again, and a running action's result is dropped. */
    resetKey?: unknown;
    /** The droplet's idle icon. Default: an arrow. */
    icon?: ReactNode;
    /**
     * Turn the page on a success: the page leans in towards the button while the action runs (a
     * second and a half at the least, `SWEEP.gather`), then a band of colour crosses the screen and
     * the success lands behind it, with whatever `change` did to the page. `true` is the band alone.
     * Where no sweep can play (reduced motion, no WebGL, no view transitions) the button behaves as
     * it does without it, and `change` is still called. One per app, not one per button.
     */
    sweep?: boolean | GlassActionSweep;
    material?: GlassMaterial;
    /** Which glass (clear): `hybrid`, the kit's own `liquid` or the milky `frosted` (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid` (`liquid` where you tint it yourself). */
    surface?: GlassSurface;
    size?: 'sm' | 'md' | 'lg';
    /** Clear glass: how much tint covers the backdrop (0–1). */
    tint?: number;
    className?: string;
} & Omit<ComponentProps<typeof Button>, 'children' | 'className' | 'onClick' | 'render' | 'pendingAnnouncement'>;
export declare function GlassActionButton({ children, onAction, onActionError, pendingLabel, successLabel, errorLabel, resetAfter, resetKey, icon, sweep, material: ownMaterial, surface, size, tint, className, type, style, ...rest }: GlassActionButtonProps): import("react").JSX.Element;
export default GlassActionButton;
