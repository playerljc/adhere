import { Context } from '#adhere-context';
import { useContext, useMemo } from 'react';
import { inferMode } from "./mode.js";
function asColor(value) {
    return typeof value === 'string' && value.trim() ? value : undefined;
}
export function useAdhereTokens(context = Context) {
    const { theme } = useContext(context);
    return useMemo(() => {
        if (!theme)
            return {};
        const colorBgBase = asColor(theme.colorBgBase);
        const colorTextBase = asColor(theme.colorTextBase);
        const lineType = 'lineType' in theme ? theme.lineType : undefined;
        const values = {
            colorPrimary: asColor(theme.colorPrimary),
            colorTextBase,
            colorBgBase,
            colorBorder: asColor(theme.colorBorderBase),
            colorSplit: asColor(theme.colorSplitBase),
            fontSize: theme.fontSizeBase,
            borderRadius: theme.borderRadiusBase,
            lineWidth: theme.lineWidth,
            lineType: typeof lineType === 'string' ? lineType : asColor(theme.lintType),
            mode: inferMode(colorBgBase, colorTextBase),
        };
        return Object.fromEntries(Object.entries(values).filter(([, value]) => value != null));
    }, [theme]);
}
export function useAdhereMedia(context = Context) {
    return useContext(context).media;
}
export function useAdhereLanguage(context = Context) {
    return useContext(context).intl?.lang;
}
