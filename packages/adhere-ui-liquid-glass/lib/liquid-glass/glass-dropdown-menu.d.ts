import { MenuContent, MenuItem, MenuTrigger, type MenuProps } from '@ui-sdk/react/menu';
import { type CSSProperties, type ComponentProps, type ReactNode } from 'react';
import type { GlassTempo } from "./engine.js";
import type { GlassSurface } from "./glass-surface.js";
export type GlassDropdownMenuProps = MenuProps & {
    dir?: 'ltr' | 'rtl';
    /**
     * The control itself unfolds into the menu (Popover's opening). `center`: the menu lies around
     * it. `edge`: from the control's own edge, growing away from it. Left out, the list swells out
     * of the control on a neck.
     */
    over?: 'center' | 'edge';
    /**
     * With `over`: which way the menu comes into place. `top` (default): the control is thrown down
     * and the menu comes down from above. `bottom`: the other way up.
     */
    from?: 'top' | 'bottom';
    /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
    tempo?: GlassTempo;
    /** Which glass the control is made of: `hybrid`, the kit's own `liquid` or the milky `frosted` (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid`. */
    surface?: GlassSurface;
};
export type GlassDropdownMenuTriggerProps = {
    children?: ReactNode;
    /** Put the trigger on the single child element (a GlassButtonGroupItem) instead of a glass button of its own. */
    asChild?: boolean;
    className?: string;
} & Omit<ComponentProps<typeof MenuTrigger>, 'children' | 'className' | 'render'>;
export type GlassDropdownMenuContentProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<typeof MenuContent>, 'children' | 'className' | 'render'>;
export type GlassDropdownMenuItemProps = {
    className?: string;
} & Omit<ComponentProps<typeof MenuItem>, 'className' | 'render'>;
export declare function GlassDropdownMenu({ children, dir, over, from, tempo, surface, ...options }: GlassDropdownMenuProps): import("react").JSX.Element;
/** The control that opens the menu: a glass button of its own, or with `asChild` your own element inside a GlassButtonGroup. */
export declare function GlassDropdownMenuTrigger({ children, asChild, className, ...triggerProps }: GlassDropdownMenuTriggerProps): import("react").JSX.Element;
/** The list, centred on its control unless `align` says otherwise. Its children are items and separators; they arrive one after another (with `over`, together). */
export declare function GlassDropdownMenuContent({ children, className, sideOffset, align, dir, arrowPadding, ...rest }: GlassDropdownMenuContentProps): import("react").JSX.Element;
/** An action. Pressing it runs `onSelect` and closes the menu. `destructive` paints it red. */
export declare function GlassDropdownMenuItem({ className, ...rest }: GlassDropdownMenuItemProps): import("react").JSX.Element;
/** A hairline between items. */
export declare function GlassDropdownMenuSeparator({ className, style, dir }: {
    className?: string;
    style?: CSSProperties;
    dir?: 'ltr' | 'rtl';
}): import("react").JSX.Element;
export default GlassDropdownMenu;
