import type { ReactNode } from 'react';
import { type GlassSurface } from "./glass-surface.js";
export type GlassTabOption<T extends string> = {
    value: T;
    label: ReactNode;
    icon?: ReactNode;
    'aria-label'?: string;
};
export type GlassTabsProps<T extends string> = {
    dir?: 'ltr' | 'rtl';
    options: readonly GlassTabOption<T>[];
    value: T | null;
    onValueChange: (value: T) => void;
    'aria-label': string;
    /** Side by side (default) or stacked. */
    orientation?: 'horizontal' | 'vertical';
    /** Submits the selected value under this name with the form around it. */
    name?: string;
    /** Which glass: the kit's own `liquid`, the milky `frosted`, or `hybrid`, frosted with a brighter rim whose light follows the pointer (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid` (`liquid` where you tint or tune the glass yourself). */
    surface?: GlassSurface;
    size?: 'sm' | 'md' | 'lg';
    /** Classes of the selected (resting) pill; its background colour is the lens colour. */
    highlightClassName?: string;
    className?: string;
};
export declare function GlassTabs<T extends string>({ options, dir, value, onValueChange, orientation, name, size, surface, highlightClassName, className, ...aria }: GlassTabsProps<T>): import("react").JSX.Element;
export default GlassTabs;
