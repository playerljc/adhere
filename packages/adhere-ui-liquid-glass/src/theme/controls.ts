import type { GlassOptics } from '../liquid-glass/controls/glass/physics';

// Keep shared field names (e.g. lensScale) local to the relevant control.
export const controlRanges: Record<string, [number, number]> = {
  boxSize: [1, 256],
  knobBounce: [0, 0.95],
  restFrost: [0, 1],
  rimIntensity: [0, 10],
  magnification: [-0.95, 4],
  motionStretch: [0, 100],
  motionSmoothing: [0.1, 200],
  pressSpeed: [0.1, 200],
  pressBounce: [0, 0.95],
  strokeWidth: [0, 24],
};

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
    pressSpring?: { omega?: number; zeta?: number };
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
