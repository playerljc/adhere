"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compactAlgorithm = exports.darkAlgorithm = exports.defaultAlgorithm = exports.colorKeys = exports.defaultSeed = void 0;
exports.aliases = aliases;
const colors_1 = require("@ant-design/colors");
const fast_color_1 = require("@ant-design/fast-color");
exports.defaultSeed = {
    mode: 'light',
    colorPrimary: '#3291FF',
    colorSuccess: '#52c41a',
    colorError: '#ff4d4f',
    colorInfo: '#1677ff',
    colorWarning: '#faad14',
    colorTextBase: '#1d1d1f',
    colorBgBase: '#ffffff',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontSize: 14,
    fontWeightStrong: 600,
    lineWidth: 1,
    lineType: 'solid',
    borderRadius: 6,
    controlHeight: 40,
    sizeUnit: 4,
    sizeStep: 4,
    zIndexPopupBase: 1000,
    motion: true,
    motionUnit: 0.1,
    motionBase: 0,
    motionEaseInOut: 'cubic-bezier(0.645,0.045,0.355,1)',
};
function scale(value, factor) {
    if (typeof value === 'string' && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)px$/i.test(value.trim())) {
        return Math.round(parseFloat(value) * factor * 100) / 100 + 'px';
    }
    return typeof value === 'number'
        ? Math.round(value * factor * 100) / 100
        : `calc(${value} * ${factor})`;
}
exports.colorKeys = [
    'colorPrimary',
    'colorInfo',
    'colorSuccess',
    'colorWarning',
    'colorError',
];
const canParse = (color) => /^(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$|(?:rgba?|hsla?)\()/i.test(color);
function tint(color, alpha) {
    return canParse(color)
        ? new fast_color_1.FastColor(color).setA(alpha).toRgbString()
        : `color-mix(in srgb, ${color} ${Math.round(alpha * 100)}%, transparent)`;
}
function shades(seed) {
    const values = {};
    const dark = seed.mode === 'dark';
    for (const name of exports.colorKeys) {
        const c = seed[name];
        const colors = canParse(c)
            ? (0, colors_1.generate)(c, {
                theme: dark ? 'dark' : 'default',
                backgroundColor: canParse(seed.colorBgBase) ? seed.colorBgBase : undefined,
            })
            : [8, 15, 30, 50, 80, 100, 85, 70, 55, 40].map((n, i) => `color-mix(in srgb, ${c} ${n}%, ${i < 5 !== dark ? 'white' : 'black'})`);
        for (const [suffix, index] of Object.entries({
            Bg: 0,
            BgHover: 1,
            Border: 2,
            BorderHover: 3,
            Hover: 4,
            Active: 6,
            TextHover: 5,
            Text: 6,
            TextActive: 7,
        })) {
            values[name + suffix] = colors[index];
        }
    }
    return values;
}
function derive(seed) {
    const { colorTextBase: text, colorBgBase: bg, borderRadius: r, controlHeight: h, fontSize: f, sizeUnit: u, sizeStep: s, } = seed;
    const dark = seed.mode === 'dark';
    const unit = (step) => Math.max(0, Math.round(u * step));
    const duration = (n) => `${Math.round(1000 * (seed.motion ? seed.motionBase + seed.motionUnit * n : 0))}ms`;
    return {
        ...seed,
        ...shades(seed),
        colorText: text,
        colorTextSecondary: tint(text, 0.68),
        colorTextTertiary: tint(text, 0.46),
        colorTextQuaternary: tint(text, 0.28),
        colorBgContainer: bg,
        colorBgElevated: dark ? '#2a2a2d' : bg,
        colorBgLayout: dark ? '#101012' : '#f5f5f7',
        colorBgMask: 'rgba(0,0,0,0.3)',
        colorBorder: tint(text, 0.19),
        colorBorderSecondary: tint(text, 0.1),
        colorFill: tint(text, 0.16),
        colorFillSecondary: tint(text, 0.1),
        colorFillTertiary: tint(text, 0.06),
        colorFillQuaternary: tint(text, 0.03),
        borderRadiusXS: scale(r, 0.333),
        borderRadiusSM: scale(r, 0.667),
        borderRadiusLG: scale(r, 1.333),
        controlHeightXS: scale(h, 0.5),
        controlHeightSM: scale(h, 0.8),
        controlHeightLG: scale(h, 1.2),
        fontSizeSM: scale(f, 0.857),
        fontSizeLG: scale(f, 1.143),
        fontSizeXL: scale(f, 1.429),
        lineHeight: 1.5,
        sizeXXS: unit(1),
        sizeXS: unit(2),
        sizeSM: unit(s - 1),
        sizeMD: unit(s + 1),
        sizeLG: unit(s + 2),
        sizeXL: unit(s + 4),
        sizeXXL: unit(s + 8),
        motionDurationFast: duration(1),
        motionDurationMid: duration(2),
        motionDurationSlow: duration(3),
    };
}
const defaultAlgorithm = (seed) => derive(seed);
exports.defaultAlgorithm = defaultAlgorithm;
const darkAlgorithm = (seed, previous) => {
    const darkSeed = {
        ...seed,
        mode: 'dark',
        colorBgBase: seed.colorBgBase === exports.defaultSeed.colorBgBase ? '#17181c' : seed.colorBgBase,
        colorTextBase: seed.colorTextBase === exports.defaultSeed.colorTextBase ? '#f5f5f7' : seed.colorTextBase,
    };
    const dark = derive(darkSeed);
    if (!previous)
        return dark;
    // 组合时保留前一个算法的非颜色计算结果，例如先 compact 再 dark。
    return {
        ...previous,
        ...Object.fromEntries(Object.entries(dark).filter(([k]) => k.startsWith('color'))),
        mode: 'dark',
    };
};
exports.darkAlgorithm = darkAlgorithm;
const compactAlgorithm = (seed, previous) => {
    const base = previous ?? (seed.mode === 'dark' ? (0, exports.darkAlgorithm)(seed) : (0, exports.defaultAlgorithm)(seed));
    const compact = derive({
        ...base,
        controlHeight: scale(base.controlHeight, 0.8),
        fontSize: scale(base.fontSize, 0.93),
        sizeUnit: Math.max(1, base.sizeUnit * 0.75),
    });
    return {
        ...base,
        ...Object.fromEntries(Object.entries(compact).filter(([k]) => /^(controlHeight|fontSize|size)/.test(k))),
    };
};
exports.compactAlgorithm = compactAlgorithm;
function aliases(map) {
    const sizes = {};
    for (const prop of ['padding', 'margin']) {
        sizes[prop] = map.sizeStep * map.sizeUnit;
        for (const key of ['XXS', 'XS', 'SM', 'MD', 'LG', 'XL', 'XXL'])
            sizes[prop + key] = map[`size${key}`];
    }
    return {
        ...map,
        ...sizes,
        colorTextPlaceholder: map.colorTextTertiary,
        colorTextDisabled: map.colorTextQuaternary,
        colorTextLightSolid: '#ffffff',
        colorBgContainerDisabled: map.colorFillTertiary,
        colorSplit: map.colorBorderSecondary,
        colorLink: map.colorPrimary,
        colorLinkHover: map.colorPrimaryHover,
        colorLinkActive: map.colorPrimaryActive,
        controlOutline: map.colorPrimary,
        controlOutlineWidth: scale(map.lineWidth, 2),
        boxShadow: `0 6px 24px ${tint('#000', map.mode === 'dark' ? 0.35 : 0.14)}`,
        boxShadowSecondary: `0 2px 8px ${tint('#000', map.mode === 'dark' ? 0.3 : 0.1)}`,
    };
}
