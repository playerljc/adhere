'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LiquidGlassProvider = LiquidGlassProvider;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const antd_1 = require("../theme/adapters/antd");
const provider_1 = require("../theme/provider");
function LiquidGlassProvider(props) {
    const antd = (0, antd_1.useAntdTokens)();
    const sources = (0, react_1.useMemo)(() => ({ antd }), [antd]);
    const direction = (0, antd_1.useAntdDirection)();
    return (0, jsx_runtime_1.jsx)(provider_1.LiquidGlassProvider, { ...props, sources: sources, hostDirection: direction });
}
