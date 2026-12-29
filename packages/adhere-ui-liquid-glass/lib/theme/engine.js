"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.finite = finite;
exports.tune = tune;
function finite(value, fallback, min = 0, max = 1e4) {
    return typeof value === 'number' && Number.isFinite(value)
        ? Math.max(min, Math.min(max, value))
        : fallback;
}
// Resolve once per change. Never mutate the shared renderer defaults or a sibling's tuning.
const bounds = {
    omega: [0.1, 200], zeta: [0.05, 2], response: [0.025, 5], damping: [0.05, 2],
    gamma: [0.05, 8], near: [0, 1000], sigma: [0.01, 128], alpha: [0, 1],
    rise: [0.01, 8], follow: [0.01, 8], release: [0.01, 8],
    pressScale: [0.1, 4], hoverScale: [0.1, 4], hoverGrow: [0, 1],
    stretchMax: [0, 0.95], smallStretchMax: [0, 0.95], maxStretch: [1, 4],
    driftOut: [0.1, 100], weight: [0.1, 100], closePace: [0.05, 100],
    grown: [0.01, 1], grownStep: [0, 1], overshoot: [0, 0.5], seed: [0.01, 1],
    zoom: [0.25, 8], spread: [0, 100], frost: [0, 128], blur: [0, 128],
    travelW: [0, 2], travelH: [0, 2], tint: [0, 1], shadow: [0, 10],
    under: [0, 0.999], underFull: [0.001, 1], readEvery: [16, 5000],
    reachMin: [0, 512], reachMax: [0, 512], strength: [0, 5], sizeMin: [0.01, 1000],
    sizeMax: [0.01, 1000], pull: [0, 256], hold: [0, 10000],
    halo: [0, 5], stack: [0, 12], selectReach: [0, 100], amount: [0, 10],
    cover: [0, 1], coverUntil: [0, 1], selectLeave: [0, 1],
};
/** Merge the known fields only. An optional field-specific bound wins over common limits. */
function tune(defaults, input, limits = {}) {
    if (!input || typeof input !== 'object')
        return defaults;
    const result = { ...defaults };
    for (const [key, value] of Object.entries(input)) {
        if (!Object.prototype.hasOwnProperty.call(result, key))
            continue;
        const base = result[key];
        if (typeof base === 'number') {
            const range = limits[key] ?? bounds[key] ??
                (/Bounce$/.test(key) ? [0, 0.95] : /Damping$/.test(key) ? [0.05, 2] :
                    /Speed$/.test(key) ? [0.1, 200] : [0, 10000]);
            result[key] = finite(value, base, range[0], range[1]);
        }
        else if (base && typeof base === 'object' && !Array.isArray(base)) {
            result[key] = tune(base, value, limits);
        }
        else if (typeof base === 'boolean' && typeof value === 'boolean') {
            result[key] = value;
        }
        else if (typeof base === 'string' && typeof value === 'string' && value.trim()) {
            result[key] = value;
        }
    }
    return result;
}
