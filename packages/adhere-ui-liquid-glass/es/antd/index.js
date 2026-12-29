'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useMemo } from 'react';
import { useAntdTokens } from "../theme/adapters/antd.js";
import { LiquidGlassProvider as Provider } from "../theme/provider.js";
export function LiquidGlassProvider(props) {
    const antd = useAntdTokens();
    const sources = useMemo(() => ({ antd }), [antd]);
    return _jsx(Provider, { ...props, sources: sources });
}
