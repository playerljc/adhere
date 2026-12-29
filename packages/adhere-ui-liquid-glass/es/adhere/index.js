'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useMemo } from 'react';
import { useAdhereTokens } from "../theme/adapters/adhere.js";
import { LiquidGlassProvider as Provider } from "../theme/provider.js";
export function LiquidGlassProvider({ adhereContext, ...props }) {
    const adhere = useAdhereTokens(adhereContext);
    const sources = useMemo(() => ({ adhere }), [adhere]);
    return _jsx(Provider, { ...props, sources: sources });
}
