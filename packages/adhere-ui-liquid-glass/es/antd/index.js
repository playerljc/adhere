'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useMemo } from 'react';
import { useAntdDirection, useAntdTokens } from "../theme/adapters/antd.js";
import { LiquidGlassProvider as Provider } from "../theme/provider.js";
export function LiquidGlassProvider(props) {
    const antd = useAntdTokens();
    const sources = useMemo(() => ({ antd }), [antd]);
    const direction = useAntdDirection();
    return _jsx(Provider, { ...props, sources: sources, hostDirection: direction });
}
