'use client';
import { useContext, useMemo } from 'react';
import { sweepPage } from "../liquid-glass/glass-sweep.js";
import { GlassContext } from "./context.js";
export function useLiquidGlass() {
    const { theme, toast, id } = useContext(GlassContext);
    return useMemo(() => ({
        toast,
        sweepPage: (options) => sweepPage(options, { ...theme.applied, scopeId: id }),
    }), [theme, toast, id]);
}
