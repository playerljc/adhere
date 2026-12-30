'use client';
import { useContext, useMemo } from 'react';
import { pullPage, sweepFrom, sweepPage, warmSweep, } from "../liquid-glass/glass-sweep.js";
import { GlassContext } from "./context.js";
import { useDirection } from "./direction.js";
export function useLiquidGlass() {
    const { theme, toast, id } = useContext(GlassContext);
    const { dir } = useDirection();
    return useMemo(() => {
        const tokens = { ...theme.applied, scopeId: id, direction: dir };
        return {
            toast,
            sweepPage: (options) => sweepPage(options, tokens),
            sweepFrom: (control, from) => sweepFrom(control, from, tokens),
            warmSweep: (control, from) => warmSweep(control, from, tokens),
            pullPage: (control, from) => pullPage(control, from, tokens),
        };
    }, [theme, toast, id, dir]);
}
