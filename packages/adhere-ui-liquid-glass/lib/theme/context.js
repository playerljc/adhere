'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassContext = void 0;
exports.useRem = useRem;
exports.useToken = useToken;
exports.useGlassTokens = useGlassTokens;
const react_1 = require("react");
const toast_1 = require("@ui-sdk/react/toast");
const dimensions_1 = require("./dimensions");
const rem_1 = require("./rem");
const resolve_1 = require("./resolve");
exports.GlassContext = (0, react_1.createContext)({
    theme: (0, resolve_1.resolveTheme)(),
    toast: toast_1.toast,
    rem: rem_1.pxOnly,
});
function useRem() {
    return (0, react_1.useContext)(exports.GlassContext).rem;
}
function useToken() {
    const { theme, id } = (0, react_1.useContext)(exports.GlassContext);
    return (0, react_1.useMemo)(() => ({ token: theme.token, theme: theme.config, hashId: id ?? '' }), [theme, id]);
}
function useGlassTokens(name, part, inherited) {
    const { theme, id, rem } = (0, react_1.useContext)(exports.GlassContext);
    return (0, react_1.useMemo)(() => {
        const values = typeof inherited === 'object'
            ? (0, resolve_1.merge)((0, resolve_1.merge)(inherited, theme.components[name]), part ? theme.components[part] : undefined)
            : (0, resolve_1.forComponent)(theme, name, part, inherited);
        const mode = typeof inherited === 'string' ? inherited : values.mode;
        const attributes = {};
        if (id) {
            attributes['data-lg-scope'] = id;
            attributes['data-lg-family'] = name;
            attributes['data-lg-component'] = part ?? name;
            if (values.motion === false)
                attributes['data-lg-motion'] = 'off';
        }
        if (mode)
            attributes['data-lg-mode'] = mode;
        const fields = values;
        const dimensions = (0, dimensions_1.componentDimensions)(name, fields.dimensions);
        return {
            ...fields,
            mode,
            scopeId: id,
            attributes,
            dimensions,
            dimensionOverrides: fields.dimensions,
            cssLength: rem.cssLength,
            pixels: rem.pixels,
        };
    }, [theme, id, rem, name, part, inherited]);
}
