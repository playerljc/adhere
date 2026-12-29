'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useLiquidGlass = useLiquidGlass;
const react_1 = require("react");
const glass_sweep_1 = require("../liquid-glass/glass-sweep");
const context_1 = require("./context");
function useLiquidGlass() {
    const { theme, toast, id } = (0, react_1.useContext)(context_1.GlassContext);
    return (0, react_1.useMemo)(() => ({
        toast,
        sweepPage: (options) => (0, glass_sweep_1.sweepPage)(options, { ...theme.applied, scopeId: id }),
    }), [theme, toast, id]);
}
