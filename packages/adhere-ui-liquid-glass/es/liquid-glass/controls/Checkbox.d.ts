import { type ReactNode } from 'react';
import type { GlassDirection } from "../../theme/types.js";
import { type ResolvedPalette } from "./glass/tokens.js";
import { type Theme } from "./shared.js";
export type CheckboxProps = {
    dir?: GlassDirection;
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    label?: string;
    description?: string;
    theme?: Theme;
    /** Checked fill. Accepts CSS colors and local custom properties. */
    color?: string;
    shape?: 'rounded' | 'circle';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    /** Submits with the form around it under this name while checked. */
    name?: string;
    /** Lens swell while pressed. */
    swell?: number;
};
/** Paints the mark. One function for good, not a new one on every render: a new one is painted again. */
type DrawMark = (ctx: CanvasRenderingContext2D, progress: number, cx: number, cy: number, box: number, tokens: ResolvedPalette) => void;
/** Shared by Checkbox and RadioGroup: a glass cap over a recessed box whose mark draws beneath it. */
export declare function useGlassCap({ box, radius, on, pressed, swell, color, theme, drawMark, mark, }: {
    box: number;
    radius: number;
    on: boolean;
    pressed: () => boolean;
    swell: number;
    color?: string;
    theme?: Theme;
    drawMark: DrawMark;
    /** The mark of the plain CSS look, shown where there is no WebGL2. */
    mark: ReactNode;
}): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export declare function Checkbox({ dir, checked, onChange, label: ownLabel, description, theme, color, shape, size, disabled, name, swell, }: CheckboxProps): import("react").JSX.Element;
export default Checkbox;
