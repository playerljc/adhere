'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { styleSheet } from "./css.js";
import { useContext, useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react';
import { createToaster } from '@ui-sdk/react/toast';
import { GlassToaster } from "../liquid-glass/glass-toast.js";
import { GlassContext } from "./context.js";
import { DirectionScope } from "./direction.js";
import { resolveTheme } from "./resolve.js";
import { useRemConfig } from "./useRemConfig.js";
const empty = () => false;
function LocalNotifications({ queue }) {
    // 首次调用后才挂载局部通知区，避免多个空队列监听页面事件。
    const active = useSyncExternalStore(queue.subscribe, () => queue.toasts().length > 0, empty);
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        if (active)
            setMounted(true);
    }, [active]);
    useEffect(() => () => queue.dismiss(), [queue]);
    return active || mounted ? _jsx(GlassToaster, { toaster: queue, side: "bottom" }) : null;
}
export function LiquidGlassProvider({ children, theme, priority, direction, directionPriority, hostDirection, hostLanguage, wrapper, sources, rem: config, nonce, }) {
    const outer = useContext(GlassContext);
    const reactId = useId();
    const key = typeof theme?.cssVar === 'object' ? theme.cssVar.key : undefined;
    const id = 'lg-' + (key ? key.replace(/[^\w-]/g, '') + '-' : '') + reactId.replace(/[^\w-]/g, '');
    const [queue] = useState(() => createToaster());
    const resolved = useMemo(() => resolveTheme(theme, outer.theme, sources, priority), [theme, outer.theme, sources, priority]);
    const rem = useRemConfig(config, outer.rem, resolved.sources.media);
    const css = useMemo(() => styleSheet(resolved, id, rem), [resolved, id, rem]);
    const value = useMemo(() => ({ theme: resolved, id, toast: queue, rem }), [resolved, id, queue, rem]);
    return (_jsxs(GlassContext.Provider, { value: value, children: [css && (_jsx("style", { "data-lg-theme": id, nonce: nonce, children: css })), _jsxs(DirectionScope, { dir: direction, priority: directionPriority, host: hostDirection, lang: hostLanguage, wrapper: wrapper, children: [children, _jsx(LocalNotifications, { queue: queue })] })] }));
}
