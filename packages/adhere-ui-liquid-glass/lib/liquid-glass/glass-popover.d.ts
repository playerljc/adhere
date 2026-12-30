import { PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger, type PopoverProps } from '@ui-sdk/react/popover';
import { type ComponentProps, type ReactNode } from 'react';
import type { GlassTempo } from "./engine.js";
import type { GlassSurface } from "./glass-surface.js";
export type GlassPopoverProps = PopoverProps & {
    dir?: 'ltr' | 'rtl';
    /**
     * Which way the popover comes into place. `bottom` (default): the button is thrown up and the
     * popover comes up from below. `top`: the button is thrown down and it comes down from above.
     */
    from?: 'top' | 'bottom';
    /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
    tempo?: GlassTempo;
    /** Which glass the control is made of: `hybrid`, the kit's own `liquid` or the milky `frosted` (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid`. */
    surface?: GlassSurface;
};
export type GlassPopoverTriggerProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<typeof PopoverTrigger>, 'children' | 'className' | 'render'>;
export type GlassPopoverContentProps = {
    children?: ReactNode;
    className?: string;
    /**
     * Where the popover lies over its button. `center` (default): around it, the button in its
     * middle. `edge`: from the button's own edge, growing away from it (see `side`).
     */
    over?: 'center' | 'edge';
    /** With `over="edge"`: which way the popover grows from its button, down (`bottom`) or up (`top`). It flips when there is no room. */
    side?: 'top' | 'bottom';
} & Omit<ComponentProps<typeof PopoverContent>, 'children' | 'className' | 'render' | 'side' | 'inline'>;
export type GlassPopoverCloseProps = {
    /** `quiet`: a soft button in the popover's own tone. `solid`: the main action. */
    variant?: 'quiet' | 'solid';
    className?: string;
} & Omit<ComponentProps<typeof PopoverClose>, 'className' | 'render'>;
export declare function GlassPopover({ children, dir, from, tempo, surface, ...options }: GlassPopoverProps): import("react").JSX.Element;
/** The button that unfolds into the popover: Select's button, in Button's glass with its light and shadow. */
export declare function GlassPopoverTrigger({ children, className, ...triggerProps }: GlassPopoverTriggerProps): import("react").JSX.Element;
/** The popover, around its button (`over="edge"`: from its edge) and centred on it unless `align` says otherwise. Its children are yours. Pass `sideOffset` to place it yourself. */
export declare function GlassPopoverContent({ children, className, over, side, align, sideOffset, dir, arrowPadding, ...rest }: GlassPopoverContentProps): import("react").JSX.Element;
/** Names the popover (an `h2`). */
export declare function GlassPopoverTitle({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof PopoverTitle>, 'className' | 'render'>): import("react").JSX.Element;
/** Says what the popover is for (a `p`). */
export declare function GlassPopoverDescription({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof PopoverDescription>, 'className' | 'render'>): import("react").JSX.Element;
/** A button that closes the popover; `onClick` runs as it does. */
export declare function GlassPopoverClose({ variant, className, ...rest }: GlassPopoverCloseProps): import("react").JSX.Element;
export default GlassPopover;
