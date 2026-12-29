import { type HTMLAttributes, type ReactNode } from 'react';
import { type GlassMaterial, type GlassOptics } from "./glass-layer.js";
import { type GlassSurface } from "./glass-surface.js";
export type GlassCardProps = {
    children?: ReactNode;
    /** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the card's own background colour. */
    material?: GlassMaterial;
    /** Which glass: the milky `frosted`; `clear`, sharp and bent at the rim; the kit's own `liquid`; or `hybrid`, frosted with a brighter rim whose light follows the pointer (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `frosted` (`liquid` where you tint or tune the glass yourself with `tint`, `blur` or `optics`). */
    surface?: GlassSurface | 'clear';
    /** `frosted`: how much of the material there is, from `clear` (0: more of what is behind shows through) to `tinted` (1: frostier, flatter). Default 0.5. */
    tintAmount?: 'clear' | 'default' | 'tinted' | number;
    /** `frosted` and `clear`: coloured glass, in any CSS colour. Its opacity is how strongly it colours: `#0088ff40` a little, `#0088ffb3` a lot. */
    tintColor?: string;
    /** `frosted` and `clear`: the glass answers what is behind it (busy, bright or flat), so your text stays readable. Default true. */
    adaptive?: boolean;
    /** `liquid`: how much tint covers the backdrop (0–1). Default: 0.85 of white on a light page, 0.62 of a dark grey on a dark one; yours applies to both. */
    tint?: number;
    /** `liquid`: how much the backdrop is frosted, in px like CSS `blur()` (default 3). `0` shows it sharp. */
    blur?: number;
    /** Repaint the backdrop every frame, for content that moves behind the card. It then draws while on screen. */
    live?: boolean;
    /** `liquid`: fine-tuning of the glass: tint colour, a rim line, frost mix, bend, light and shadow. Merged over the card's own. */
    optics?: GlassOptics;
    className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'className'>;
export declare function GlassCard({ children, material: ownMaterial, surface: instanceSurface, tintAmount: ownAmount, tintColor: ownColor, adaptive: ownAdaptive, tint: ownTint, blur: ownBlur, live, optics: ownOptics, className, style, ...rest }: GlassCardProps): import("react").JSX.Element;
export default GlassCard;
