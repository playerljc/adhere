"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.componentRanges = void 0;
exports.componentOptics = componentOptics;
// A material's preset is not an explicit prop. Scale the preset first, then apply
// the component optics and the instance overrides (including partial dark optics).
function componentOptics(defaults, tokens, own) {
    const { glassRefraction, glassDispersion, glassShadow, glassSaturation, glassTintColor, optics } = tokens;
    if (!optics && glassRefraction == null && glassDispersion == null && glassShadow == null && glassSaturation == null && !glassTintColor)
        return own;
    return {
        ...(glassRefraction != null && { refraction: glassRefraction * (defaults.refraction ?? (defaults.bendMode === 'bezel' ? 2 : 1)) }),
        ...(glassShadow != null && { shadow: glassShadow * (defaults.shadow ?? 1) }),
        ...(glassDispersion != null && { dispersion: glassDispersion }),
        ...(glassSaturation != null && { saturation: glassSaturation }),
        ...(glassTintColor && { tintColor: glassTintColor }),
        ...optics,
        ...own,
        dark: { ...optics?.dark, ...own?.dark },
    };
}
// Shared names with different units (e.g. damping) are constrained at their points of use.
exports.componentRanges = {
    iconGap: [0, 512], arrowSize: [1, 512], swapDuration: [0, 10000],
    itemPadding: [0, 512], separatorWidth: [0, 128], thumbSize: [1, 512],
    squash: [0, 0.9], hoverSpeed: [0, 100], hoverAcceleration: [0, 100],
    tintAmount: [0, 1], stepDur: [0, 10000], stagger: [0, 10000], anticDur: [0, 10000],
    landDur: [0, 10000], sideOffset: [0, 10], centerBlur: [0, 10],
    rowHeight: [1, 512], wheel: [1, 2048], friction: [0.1, 100], inputPadding: [0, 512],
    hideAfter: [0, 600000], flowSpeed: [0, 5000], rowMs: [0, 10000], rowBackMs: [0, 10000],
    optionHeight: [1, 512], popupRadius: [0, 10000], itemGap: [0, 512], itemRadius: [0, 10000],
    triggerPadding: [0, 512], contentPadding: [0, 512], indicatorSize: [1, 100],
    edgeBlur: [0, 128], glide: [0.1, 200], itemHeight: [1, 512], closeSize: [1, 512],
    panelRadius: [0, 10000], panelWidth: [1, 10000], alertWidth: [1, 10000],
    iconSize: [1, 512], footerGap: [0, 512], stackGap: [0, 512],
};
