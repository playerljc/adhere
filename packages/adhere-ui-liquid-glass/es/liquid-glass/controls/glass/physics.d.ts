import type { LiquidGlassToken } from "../../../theme/types.js";
export type Spring = {
    x: number;
    v: number;
};
/** Damped spring toward `target` (omega = speed, zeta = damping ratio; 1 = critical). */
export declare function stepSpring(s: Spring, target: number, omega: number, zeta: number, dt: number): boolean;
/** The slider's press spring: pressSpeed 16, pressBounce 0.4. */
export declare const PRESS: {
    omega: number;
    zeta: number;
};
/**
 * Hover swell springs. Width and height use different speeds and low damping, so they
 * overshoot out of phase and the glass wobbles like a drop of liquid as it grows.
 */
export declare const HOVER_X: {
    omega: number;
    zeta: number;
};
export declare const HOVER_Y: {
    omega: number;
    zeta: number;
};
export declare const lerp: (a: number, b: number, t: number) => number;
export declare const saturate: (v: number) => number;
/** All lens values are in design units (the slider's 750 × 532 frame). */
export type LensState = {
    x: number;
    y: number;
    hx: number;
    hy: number;
    radius: number;
    bevel: number;
    refract: number;
    mag: number;
    disp: number;
    blurCenter: number;
    blurEdge: number;
    frost: number;
    rim: number;
    caustic: number;
    inner: number;
    topRefl: number;
    shadowOpacity: number;
    shadowSoftness: number;
    shadowOffset: number;
    stretchX: number;
    stretchY: number;
    shiftX: number;
    visible?: boolean;
};
export type GlassOptics = {
    refraction: number;
    restRefraction: number;
    bevelWidth: number;
    cornerRadius: number;
    magnification: number;
    dispersion: number;
    blurCenter: number;
    blurEdge: number;
    frostBlur: number;
    rimIntensity: number;
    topReflection: number;
    innerShading: number;
    causticStrength: number;
    shadowOpacity: number;
    shadowSoftness: number;
    shadowOffset: number;
};
/** Defaults of the hero slider (params.ts). */
export declare const sliderOptics: GlassOptics;
/** Global refraction and shadow values are multipliers. Per-control values are in design units. */
export declare function controlOptics(token: Partial<LiquidGlassToken> & {
    lensOptics?: Partial<GlassOptics>;
}, baseRefraction?: number): {
    refraction: number;
    restRefraction: number;
    dispersion: number;
    magnification: number;
    blurCenter: number;
    blurEdge: number;
    frostBlur: number;
    bevelWidth: number;
    rimIntensity: number;
    topReflection: number;
    innerShading: number;
    causticStrength: number;
    shadowOpacity: number;
    shadowSoftness: number;
    shadowOffset: number;
    cornerRadius: number;
};
/**
 * Morph between a small resting pill and the big pressed lens (engine applyPress).
 * `press` may overshoot 0…1 with the spring; `frost` is the resting frost amount.
 */
export declare function pressedLens(press: number, rest: {
    w: number;
    h: number;
}, lens: {
    w: number;
    h: number;
}, frostAtRest: number, o?: GlassOptics): Omit<LensState, 'x' | 'y' | 'stretchX' | 'stretchY' | 'shiftX'>;
