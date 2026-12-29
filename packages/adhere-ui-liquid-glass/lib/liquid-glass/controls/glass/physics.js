"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sliderOptics = exports.saturate = exports.lerp = exports.HOVER_Y = exports.HOVER_X = exports.PRESS = void 0;
exports.stepSpring = stepSpring;
exports.controlOptics = controlOptics;
exports.pressedLens = pressedLens;
// Springs and the rest → pressed lens morph, ported from the hero slider engine.
const engine_1 = require("../../../theme/engine");
/** Damped spring toward `target` (omega = speed, zeta = damping ratio; 1 = critical). */
function stepSpring(s, target, omega, zeta, dt) {
    const d = s.x - target;
    if (zeta > 0.9995) {
        const b = s.v + omega * d;
        const e = Math.exp(-omega * dt);
        s.x = target + (d + b * dt) * e;
        s.v = (s.v - omega * b * dt) * e;
    }
    else {
        const wd = omega * Math.sqrt(1 - zeta * zeta);
        const b = (s.v + zeta * omega * d) / wd;
        const e = Math.exp(-zeta * omega * dt);
        const cos = Math.cos(wd * dt);
        const sin = Math.sin(wd * dt);
        const x = (d * cos + b * sin) * e;
        s.x = target + x;
        s.v = e * wd * (b * cos - d * sin) - zeta * omega * x;
    }
    const settled = Math.abs(s.x - target) < 5e-4 * Math.max(1, Math.abs(target)) && Math.abs(s.v) < 0.005;
    if (settled) {
        s.x = target;
        s.v = 0;
    }
    return !settled;
}
/** The slider's press spring: pressSpeed 16, pressBounce 0.4. */
exports.PRESS = { omega: 16, zeta: 0.6 };
/**
 * Hover swell springs. Width and height use different speeds and low damping, so they
 * overshoot out of phase and the glass wobbles like a drop of liquid as it grows.
 */
exports.HOVER_X = { omega: 17, zeta: 0.42 };
exports.HOVER_Y = { omega: 12, zeta: 0.34 };
const lerp = (a, b, t) => a + (b - a) * t;
exports.lerp = lerp;
const saturate = (v) => Math.max(0, Math.min(1, v));
exports.saturate = saturate;
/** Defaults of the hero slider (params.ts). */
exports.sliderOptics = {
    refraction: 37,
    restRefraction: 6,
    bevelWidth: 62,
    cornerRadius: 126,
    magnification: 0,
    dispersion: 0.12,
    blurCenter: 0.35,
    blurEdge: 2.2,
    frostBlur: 4,
    rimIntensity: 0.55,
    topReflection: 0.3,
    innerShading: 0.1,
    causticStrength: 0.08,
    shadowOpacity: 0.12,
    shadowSoftness: 34,
    shadowOffset: 22,
};
/** Global refraction and shadow values are multipliers. Per-control values are in design units. */
function controlOptics(token, baseRefraction = exports.sliderOptics.refraction) {
    const o = token.optics;
    const multiplier = (n) => (0, engine_1.finite)(n, 1, 0, 10);
    const refraction = (0, engine_1.finite)(o?.refraction ?? token.glassRefraction, 1, 0, 16);
    const light = multiplier(o?.light);
    return (0, engine_1.tune)({
        ...exports.sliderOptics,
        refraction: baseRefraction * refraction,
        restRefraction: exports.sliderOptics.restRefraction * refraction,
        dispersion: (0, engine_1.finite)(o?.dispersion ?? token.glassDispersion, exports.sliderOptics.dispersion, 0, 4),
        magnification: (0, engine_1.finite)(o?.magnify, exports.sliderOptics.magnification, -0.95, 4),
        blurCenter: (0, engine_1.finite)(o?.clearBlur, exports.sliderOptics.blurCenter, 0, 16),
        blurEdge: (0, engine_1.finite)(o?.clearBlurEdge, exports.sliderOptics.blurEdge, 0, 16),
        frostBlur: (0, engine_1.finite)(token.glassBlur, exports.sliderOptics.frostBlur, 0, 16),
        bevelWidth: exports.sliderOptics.bevelWidth * multiplier(o?.bevel),
        rimIntensity: exports.sliderOptics.rimIntensity * light * multiplier(o?.rim),
        topReflection: exports.sliderOptics.topReflection * light * multiplier(o?.reflection),
        innerShading: exports.sliderOptics.innerShading * light * multiplier(o?.inner),
        causticStrength: exports.sliderOptics.causticStrength * light * multiplier(o?.caustic),
        shadowOpacity: (0, exports.saturate)(exports.sliderOptics.shadowOpacity * multiplier(o?.shadow ?? token.glassShadow)),
        shadowSoftness: Math.max(0.01, exports.sliderOptics.shadowSoftness * multiplier(o?.shadowSoftness)),
        shadowOffset: exports.sliderOptics.shadowOffset * multiplier(o?.shadowOffset),
    }, token.lensOptics, {
        refraction: [0, 500], restRefraction: [0, 500], magnification: [-0.95, 4], dispersion: [0, 4],
        blurCenter: [0, 16], blurEdge: [0, 16], frostBlur: [0, 16], bevelWidth: [0, 500],
        rimIntensity: [0, 10], topReflection: [0, 10], innerShading: [0, 10], causticStrength: [0, 10],
        shadowOpacity: [0, 1], shadowSoftness: [0.01, 500], shadowOffset: [-500, 500],
    });
}
/**
 * Morph between a small resting pill and the big pressed lens (engine applyPress).
 * `press` may overshoot 0…1 with the spring; `frost` is the resting frost amount.
 */
function pressedLens(press, rest, lens, frostAtRest, o = exports.sliderOptics) {
    const p = Math.max(-0.12, Math.min(1.15, press));
    const pc = (0, exports.saturate)(press);
    const hx = (0, exports.lerp)(rest.w / 2, lens.w / 2, p);
    const hy = (0, exports.lerp)(rest.h / 2, lens.h / 2, p);
    const frost = frostAtRest * (1 - pc);
    const clear = 1 - frost;
    return {
        hx,
        hy,
        radius: Math.min((0, exports.lerp)(rest.h / 2, o.cornerRadius, pc), Math.min(hx, hy) - 1),
        bevel: Math.max((0, exports.lerp)(rest.h * 0.42, o.bevelWidth, pc), 2),
        refract: (0, exports.lerp)(o.restRefraction, o.refraction, pc) * (0, exports.lerp)(0.06, 1, clear),
        mag: o.magnification * pc,
        disp: o.dispersion * clear,
        blurCenter: (0, exports.lerp)(o.blurCenter, o.frostBlur, frost),
        blurEdge: (0, exports.lerp)(o.blurEdge, o.frostBlur, frost),
        frost,
        rim: o.rimIntensity * (0, exports.lerp)(0.04, 1, clear),
        caustic: o.causticStrength * clear,
        // A fully frosted (white) pill is flat: no inner shading bands or top dimming.
        inner: o.innerShading * clear,
        topRefl: o.topReflection * clear,
        // Only clear glass casts a shadow; a frosted pill sits flat.
        shadowOpacity: o.shadowOpacity * (0, exports.lerp)(0.55, 1, pc) * clear,
        shadowSoftness: o.shadowSoftness * (0, exports.lerp)(0.6, 1, pc),
        shadowOffset: o.shadowOffset * (0, exports.lerp)(0.5, 1, pc),
    };
}
