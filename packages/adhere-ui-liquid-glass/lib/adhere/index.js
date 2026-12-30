'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LiquidGlassProvider = LiquidGlassProvider;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const adhere_1 = require("../theme/adapters/adhere");
const provider_1 = require("../theme/provider");
function LiquidGlassProvider({ adhereContext, ...props }) {
    const adhere = (0, adhere_1.useAdhereTokens)(adhereContext);
    const media = (0, adhere_1.useAdhereMedia)(adhereContext);
    const sources = (0, react_1.useMemo)(() => ({ adhere, media }), [adhere, media]);
    const lang = (0, adhere_1.useAdhereLanguage)(adhereContext);
    return (0, jsx_runtime_1.jsx)(provider_1.LiquidGlassProvider, { ...props, sources: sources, hostLanguage: lang });
}
