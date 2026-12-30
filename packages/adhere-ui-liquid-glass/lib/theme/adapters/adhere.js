"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAdhereTokens = useAdhereTokens;
exports.useAdhereMedia = useAdhereMedia;
exports.useAdhereLanguage = useAdhereLanguage;
const _adhere_context_1 = require("#adhere-context");
const react_1 = require("react");
const mode_1 = require("./mode");
function asColor(value) {
    return typeof value === 'string' && value.trim() ? value : undefined;
}
function useAdhereTokens(context = _adhere_context_1.Context) {
    const { theme } = (0, react_1.useContext)(context);
    return (0, react_1.useMemo)(() => {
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
            mode: (0, mode_1.inferMode)(colorBgBase, colorTextBase),
        };
        return Object.fromEntries(Object.entries(values).filter(([, value]) => value != null));
    }, [theme]);
}
function useAdhereMedia(context = _adhere_context_1.Context) {
    return (0, react_1.useContext)(context).media;
}
function useAdhereLanguage(context = _adhere_context_1.Context) {
    return (0, react_1.useContext)(context).intl?.lang;
}
