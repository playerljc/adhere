'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.iconShapes = exports.iconNames = void 0;
exports.Icon = Icon;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const context_1 = require("../../theme/context");
const direction_1 = require("../../theme/direction");
const engine_1 = require("../../theme/engine");
exports.iconNames = [
    'sun',
    'moon',
    'plus',
    'minus',
    'check',
    'close',
    'search',
    'arrow-right',
    'chevron-down',
    'settings',
    'bell',
    'volume',
    'sparkle',
];
// 24 × 24 stroke paths; circles are [cx, cy, r]. Shared with canvas drawing (glass/draw.ts).
exports.iconShapes = {
    sun: {
        circles: [[12, 12, 4]],
        paths: ['M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4'],
    },
    moon: { paths: ['M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z'] },
    plus: { paths: ['M12 5v14M5 12h14'] },
    minus: { paths: ['M5 12h14'] },
    check: { paths: ['m5 12.5 4.5 4.5L19 7.5'] },
    close: { paths: ['M6 6l12 12M18 6 6 18'] },
    search: { circles: [[11, 11, 6.5]], paths: ['m16 16 4.5 4.5'] },
    'arrow-right': { paths: ['M4.5 12h15M13.5 6l6 6-6 6'] },
    'chevron-down': { paths: ['m6 9 6 6 6-6'] },
    settings: {
        circles: [[12, 12, 3]],
        paths: [
            'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z',
        ],
    },
    bell: { paths: ['M18 8.5a6 6 0 1 0-12 0c0 7-3 8.5-3 8.5h18s-3-1.5-3-8.5Z', 'M13.7 20.5a2 2 0 0 1-3.4 0'] },
    volume: { paths: ['M11 5 6 9H2.5v6H6l5 4V5Z', 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13'] },
    sparkle: { paths: ['M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z'] },
};
function Icon({ name = 'sparkle', size: ownSize, strokeWidth, color, className, dir }) {
    const tk = (0, context_1.useGlassTokens)('Icon');
    const ref = (0, react_1.useRef)(null);
    const { dir: effectiveDir, isRTL } = (0, direction_1.useDirection)(dir, ref);
    const size = tk.cssLength((0, engine_1.finite)(ownSize, (0, engine_1.finite)(tk.size, tk.dimensions.size, 0, 2048), 0, 2048));
    const shape = exports.iconShapes[name];
    return ((0, jsx_runtime_1.jsxs)("svg", { "data-adhere-liquid-glass": '', ...tk.attributes, ref: ref, direction: effectiveDir, width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color ?? tk.color ?? 'currentColor', strokeWidth: (0, engine_1.finite)(strokeWidth, (0, engine_1.finite)(tk.strokeWidth, 2, 0, 24), 0, 24), strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", className: className, children: [shape.circles?.map(([cx, cy, r]) => (0, jsx_runtime_1.jsx)("circle", { cx: cx, cy: cy, r: r }, `${cx}-${cy}-${r}`)), shape.paths.map((d) => ((0, jsx_runtime_1.jsx)("path", { d: d, transform: name === 'arrow-right' && isRTL ? 'translate(24 0) scale(-1 1)' : undefined }, d)))] }));
}
exports.default = Icon;
