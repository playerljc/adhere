'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LiquidGlassProvider = LiquidGlassProvider;
const jsx_runtime_1 = require("react/jsx-runtime");
const css_1 = require("./css");
const react_1 = require("react");
const toast_1 = require("@ui-sdk/react/toast");
const glass_toast_1 = require("../liquid-glass/glass-toast");
const context_1 = require("./context");
const direction_1 = require("./direction");
const resolve_1 = require("./resolve");
const useRemConfig_1 = require("./useRemConfig");
const empty = () => false;
function LocalNotifications({ queue }) {
    // 首次调用后才挂载局部通知区，避免多个空队列监听页面事件。
    const active = (0, react_1.useSyncExternalStore)(queue.subscribe, () => queue.toasts().length > 0, empty);
    const [mounted, setMounted] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        if (active)
            setMounted(true);
    }, [active]);
    (0, react_1.useEffect)(() => () => queue.dismiss(), [queue]);
    return active || mounted ? (0, jsx_runtime_1.jsx)(glass_toast_1.GlassToaster, { toaster: queue, side: "bottom" }) : null;
}
function LiquidGlassProvider({ children, theme, priority, direction, directionPriority, hostDirection, hostLanguage, wrapper, sources, rem: config, nonce, }) {
    const outer = (0, react_1.useContext)(context_1.GlassContext);
    const reactId = (0, react_1.useId)();
    const key = typeof theme?.cssVar === 'object' ? theme.cssVar.key : undefined;
    const id = 'lg-' + (key ? key.replace(/[^\w-]/g, '') + '-' : '') + reactId.replace(/[^\w-]/g, '');
    const [queue] = (0, react_1.useState)(() => (0, toast_1.createToaster)());
    const resolved = (0, react_1.useMemo)(() => (0, resolve_1.resolveTheme)(theme, outer.theme, sources, priority), [theme, outer.theme, sources, priority]);
    const rem = (0, useRemConfig_1.useRemConfig)(config, outer.rem, resolved.sources.media);
    const css = (0, react_1.useMemo)(() => (0, css_1.styleSheet)(resolved, id, rem), [resolved, id, rem]);
    const value = (0, react_1.useMemo)(() => ({ theme: resolved, id, toast: queue, rem }), [resolved, id, queue, rem]);
    return ((0, jsx_runtime_1.jsxs)(context_1.GlassContext.Provider, { value: value, children: [css && ((0, jsx_runtime_1.jsx)("style", { "data-lg-theme": id, nonce: nonce, children: css })), (0, jsx_runtime_1.jsxs)(direction_1.DirectionScope, { dir: direction, priority: directionPriority, host: hostDirection, lang: hostLanguage, wrapper: wrapper, children: [children, (0, jsx_runtime_1.jsx)(LocalNotifications, { queue: queue })] })] }));
}
