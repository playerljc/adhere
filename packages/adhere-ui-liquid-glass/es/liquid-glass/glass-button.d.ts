import { Button } from '@ui-sdk/react/button';
import { type ComponentProps, type ReactNode } from 'react';
import type { GlassTempo } from "./engine.js";
import { type GlassMaterial } from "./glass-layer.js";
import { type GlassSurface } from "./glass-surface.js";
export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'xl';
export type GlassButtonProps = {
    children?: ReactNode;
    /** Glass look. Default `clear`. */
    material?: GlassMaterial;
    /** Which glass: the kit's own `liquid`, the milky `frosted`, or `hybrid`, frosted with a brighter rim whose light follows the pointer (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid` (`liquid` where you tint or tune the glass yourself). */
    surface?: GlassSurface;
    size?: GlassButtonSize;
    /** An icon element (e.g. a Hugeicons icon). */
    icon?: ReactNode;
    iconPosition?: 'start' | 'end';
    /** Clear glass: how much tint covers the backdrop (0–1). */
    tint?: number;
    /** Hold and drag: the button follows the pointer a little way, stretches along the pull and swings back when let go. Default `true`. */
    pull?: boolean;
    /** Render the glass on the single child element (e.g. a router `<Link>`) instead of a `<button>`. */
    asChild?: boolean;
    /** `quick`: a label or an icon that changes comes in over 250 ms instead of about 400 (Emil Kowalski's timings). Default: the page's tempo (`setGlassTempo`), else `default`. */
    tempo?: GlassTempo;
    className?: string;
} & Omit<ComponentProps<typeof Button>, 'children' | 'className' | 'render'>;
export declare function GlassButton({ children, material: ownMaterial, surface, size, icon, iconPosition, tint, pull: ownPull, asChild, tempo, className, type, style, ...rest }: GlassButtonProps): import("react").JSX.Element;
export default GlassButton;
