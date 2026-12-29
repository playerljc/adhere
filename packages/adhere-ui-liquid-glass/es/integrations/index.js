'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useMemo } from 'react';
import { useAdhereTokens } from "../theme/adapters/adhere.js";
import { useAntdTokens } from "../theme/adapters/antd.js";
import { LiquidGlassProvider as Provider } from "../theme/provider.js";
export function LiquidGlassProvider({ adhereContext, ...props }) {
    const adhere = useAdhereTokens(adhereContext);
    const antd = useAntdTokens();
    const sources = useMemo(() => ({ adhere, antd }), [adhere, antd]);
    return _jsx(Provider, { ...props, sources: sources });
}
