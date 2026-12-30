'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useLiquidGlass = useLiquidGlass;
const react_1 = require("react");
const glass_sweep_1 = require("../liquid-glass/glass-sweep");
const context_1 = require("./context");
const direction_1 = require("./direction");
function useLiquidGlass() {
    const { theme, toast, id } = (0, react_1.useContext)(context_1.GlassContext);
    const { dir } = (0, direction_1.useDirection)();
    return (0, react_1.useMemo)(() => {
        const tokens = { ...theme.applied, scopeId: id, direction: dir };
        return {
            toast,
            sweepPage: (options) => (0, glass_sweep_1.sweepPage)(options, tokens),
            sweepFrom: (control, from) => (0, glass_sweep_1.sweepFrom)(control, from, tokens),
            warmSweep: (control, from) => (0, glass_sweep_1.warmSweep)(control, from, tokens),
            pullPage: (control, from) => (0, glass_sweep_1.pullPage)(control, from, tokens),
        };
    }, [theme, toast, id, dir]);
}
