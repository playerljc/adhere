import { TabsPanel } from '@ui-sdk/react/tabs';
import { type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import { type GlassOptics } from "./glass-layer.js";
import { type GlassSurface } from "./glass-surface.js";
export type GlassTabBarItem<T extends string> = {
    value: T;
    label: string;
    /** Drawn at 28 px, whatever its own size. */
    icon: ReactNode;
    disabled?: boolean;
};
export type GlassTabBarLens = 'frosted' | 'liquid';
export type GlassTabBarProps<T extends string> = {
    dir?: 'ltr' | 'rtl';
    items: readonly GlassTabBarItem<T>[];
    value?: NoInfer<T>;
    /** Where to start when the bar keeps its own value. Default: the first item. */
    defaultValue?: NoInfer<T>;
    onValueChange?: (value: NoInfer<T>) => void;
    'aria-label': string;
    /** Which glass: the kit's own `liquid`, the milky `frosted`, or `hybrid`, frosted with a brighter rim whose light follows the pointer (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid` (`liquid` where you tint or tune the glass yourself). */
    surface?: GlassSurface;
    /** The glass of the lens the selection lifts into: `frosted`, lit from above with a fine line round it, or `liquid`, the kit's own clear glass with a bright rim. Default: `frosted` on a `hybrid` or `frosted` bar, `liquid` on a `liquid` one. */
    lens?: GlassTabBarLens;
    /** How much of the glass's own colour covers what is behind the bar (0–1, default 0.6). */
    tint?: number;
    /** How much the bar frosts what is behind it, in px like CSS `blur()` (default 0: sharp). */
    blur?: number;
    /** Fine-tuning of the bar's glass (see GlassOptics). */
    optics?: GlassOptics;
    /** Set it when something moves behind the bar by itself: the glass then reads the page on every frame. */
    live?: boolean;
    /** Classes of the bar's place: its position and width. Each tab asks for 86 px, and they share less evenly. */
    className?: string;
    style?: CSSProperties;
    /** The panels (`GlassTabBarPanel`), one per item, before the bar in the page. */
    children?: ReactNode;
};
export declare function GlassTabBar<T extends string>({ items, value, defaultValue, onValueChange, className, style, children, dir, ...bar }: GlassTabBarProps<T>): import("react").JSX.Element;
/** What a tab shows. It stays mounted while another is chosen (`keepMounted`), and keeps its state. */
export declare function GlassTabBarPanel({ keepMounted, ...rest }: ComponentProps<typeof TabsPanel>): import("react").JSX.Element;
export default GlassTabBar;
