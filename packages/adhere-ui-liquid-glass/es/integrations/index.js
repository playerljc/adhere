'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useMemo } from 'react';
import { useAdhereMedia, useAdhereTokens } from "../theme/adapters/adhere.js";
import { useAntdTokens } from "../theme/adapters/antd.js";
import { LiquidGlassProvider as Provider } from "../theme/provider.js";
export function LiquidGlassProvider({ adhereContext, ...props }) {
    const adhere = useAdhereTokens(adhereContext);
    const media = useAdhereMedia(adhereContext);
    const antd = useAntdTokens();
    const sources = useMemo(() => ({ adhere, antd, media }), [adhere, antd, media]);
    return _jsx(Provider, { ...props, sources: sources });
}
