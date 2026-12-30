import type { GlassDirection } from "../../theme/types.js";
import { type IconName } from "./Icon.js";
import { type Theme } from "./shared.js";
export type RangeSliderProps = {
    dir?: GlassDirection;
    value?: number;
    onChange?: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    label?: string;
    /** Submits the value with the form around it under this name. */
    name?: string;
    theme?: Theme;
    /** Track fill. Accepts CSS colors and local custom properties. */
    color?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    startIcon?: IconName | 'none';
    endIcon?: IconName | 'none';
    showValue?: boolean;
    /** At rest: 1 (default) = a flat white pill, 0 = clear glass. Held, it is always clear glass. */
    restFrost?: number;
    /** Size of the lens while held: 1 (default) is the full lens, down to 0.57, where it is no taller than the thumb at rest. Its optics shrink with it. */
    lensScale?: number;
    refraction?: number;
    dispersion?: number;
    rimIntensity?: number;
    magnification?: number;
    motionStretch?: number;
    motionSmoothing?: number;
    pressSpeed?: number;
    pressBounce?: number;
};
export declare function RangeSlider({ dir, value, onChange, min, max, step, disabled, label: ownLabel, name, theme, color, size, startIcon, endIcon, showValue, restFrost: ownFrost, lensScale, refraction, dispersion, rimIntensity, magnification, motionStretch: ownStretch, motionSmoothing: ownSmoothing, pressSpeed: ownSpeed, pressBounce: ownBounce, }: RangeSliderProps): import("react").JSX.Element;
export default RangeSlider;
