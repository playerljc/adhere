import type { GlassOptics } from "../liquid-glass/controls/glass/physics.js";
export declare const controlRanges: Record<string, [number, number]>;
interface LensTokens {
    /** 以控件的设计坐标设置静止、按压、光照及阴影参数。 */
    lensOptics?: Partial<GlassOptics>;
}
export interface ControlTokens {
    Checkbox: LensTokens & {
        checkedBg?: string;
        checkColor?: string;
        boxSize?: number | `${number}px` | `${number}rem`;
        swell?: number;
        pressSpring?: {
            omega?: number;
            zeta?: number;
        };
    };
    Switch: LensTokens & {
        trackColor?: string;
        checkedColor?: string;
        knobColor?: string;
        lensScale?: number;
        refraction?: number;
        knobBounce?: number;
    };
    RangeSlider: LensTokens & {
        trackColor?: string;
        fillColor?: string;
        restFrost?: number;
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
    Icon: {
        size?: number;
        strokeWidth?: number;
        color?: string;
    };
}
export {};
