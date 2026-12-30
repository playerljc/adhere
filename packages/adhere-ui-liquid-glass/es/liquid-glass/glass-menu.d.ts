import { MenuCheckboxItem, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuRadioGroup, MenuRadioItem, MenuShortcut, MenuSubTrigger, MenuTrigger, type MenuProps, type MenuSubProps } from '@ui-sdk/react/menu';
import { type ComponentProps, type ReactNode } from 'react';
import type { GlassTempo } from "./engine.js";
import { type GlassSurface } from "./glass-surface.js";
export type GlassMenuProps = MenuProps & {
    dir?: 'ltr' | 'rtl';
    /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
    tempo?: GlassTempo;
    /** Which glass the control is made of: `hybrid`, the kit's own `liquid` or the milky `frosted` (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid`. */
    surface?: GlassSurface;
};
export type GlassMenuTriggerProps = {
    children?: ReactNode;
    /** Render the trigger on the single child element: a GlassButtonGroupItem, whose group's glass then grows into the menu. */
    asChild?: boolean;
    className?: string;
} & Omit<ComponentProps<typeof MenuTrigger>, 'children' | 'className' | 'render'>;
export type GlassMenuContentProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<typeof MenuContent>, 'children' | 'className' | 'render'>;
export type GlassMenuItemProps = {
    className?: string;
} & Omit<ComponentProps<typeof MenuItem>, 'className' | 'render'>;
export type GlassMenuCheckboxItemProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<typeof MenuCheckboxItem>, 'children' | 'className' | 'render'>;
export type GlassMenuRadioItemProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<typeof MenuRadioItem>, 'children' | 'className' | 'render'>;
export type GlassMenuSubTriggerProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<typeof MenuSubTrigger>, 'children' | 'className' | 'render'>;
export declare function GlassMenu({ children, dir, tempo, surface, ...options }: GlassMenuProps): import("react").JSX.Element;
/**
 * The button whose glass becomes the menu. Round it for a single icon (`className="w-12 px-0"`, with an `aria-label`).
 * With `asChild`, an item of a GlassButtonGroup inside the GlassMenu: the group's glass is the one that grows.
 */
export declare function GlassMenuTrigger({ children, asChild, className, ...triggerProps }: GlassMenuTriggerProps): import("react").JSX.Element;
/** The menu. `side` (default `bottom`) and `align` (default `start`) say where it lies against its button; it flips when there is no room. */
export declare function GlassMenuContent({ children, className, side, align, sideOffset, dir, arrowPadding, ...rest }: GlassMenuContentProps): import("react").JSX.Element;
/** An action. Pressing it runs `onSelect` and closes the menu. `destructive` paints it red. */
export declare function GlassMenuItem({ className, ...rest }: GlassMenuItemProps): import("react").JSX.Element;
/** An option that is on or off: `checked` / `defaultChecked` / `onCheckedChange`. The menu stays open unless `closeOnSelect`. */
export declare function GlassMenuCheckboxItem({ children, className, ...rest }: GlassMenuCheckboxItemProps): import("react").JSX.Element;
/** Radio items that share one value: `value` / `defaultValue` / `onValueChange`. */
export declare function GlassMenuRadioGroup({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof MenuRadioGroup>, 'className' | 'render'>): import("react").JSX.Element;
/** One choice in a GlassMenuRadioGroup. */
export declare function GlassMenuRadioItem({ children, className, ...rest }: GlassMenuRadioItemProps): import("react").JSX.Element;
/** Items that belong together, named by a GlassMenuLabel inside. */
export declare function GlassMenuGroup({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof MenuGroup>, 'className' | 'render'>): import("react").JSX.Element;
/** The quiet heading of a group. */
export declare function GlassMenuLabel({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof MenuGroupLabel>, 'className' | 'render'>): import("react").JSX.Element;
/** The keys of an item's shortcut, at its end: `⌘S`. */
export declare function GlassMenuShortcut({ className, ...rest }: {
    className?: string;
} & Omit<ComponentProps<typeof MenuShortcut>, 'className' | 'render'>): import("react").JSX.Element;
/** A hairline between items. */
export declare function GlassMenuSeparator({ className, dir }: {
    className?: string;
    dir?: 'ltr' | 'rtl';
}): import("react").JSX.Element;
/** A submenu: a GlassMenuSubTrigger and a GlassMenuSubContent, inside a menu's content. */
export declare function GlassMenuSub({ dir, ...props }: MenuSubProps & {
    dir?: 'ltr' | 'rtl';
}): import("react").JSX.Element;
/** The row that opens its submenu, on hover, a press or the arrow key. */
export declare function GlassMenuSubTrigger({ children, className, ...triggerProps }: GlassMenuSubTriggerProps): import("react").JSX.Element;
/** The submenu: a card of the same glass beside its row. It fades in where it lies, and out again. */
export declare function GlassMenuSubContent({ children, className, sideOffset, alignOffset, dir, arrowPadding, ...rest }: GlassMenuContentProps): import("react").JSX.Element;
export default GlassMenu;
