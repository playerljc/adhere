'use client';
import { createContext, useContext, useMemo } from 'react';
import { toast } from '@ui-sdk/react/toast';
import { componentDimensions } from "./dimensions.js";
import { pxOnly } from "./rem.js";
import { forComponent, merge, resolveTheme } from "./resolve.js";
export const GlassContext = createContext({
    theme: resolveTheme(),
    toast,
    rem: pxOnly,
});
export function useRem() {
    return useContext(GlassContext).rem;
}
export function useToken() {
    const { theme, id } = useContext(GlassContext);
    return useMemo(() => ({ token: theme.token, theme: theme.config, hashId: id ?? '' }), [theme, id]);
}
export function useGlassTokens(name, part, inherited) {
    const { theme, id, rem } = useContext(GlassContext);
    return useMemo(() => {
        const values = typeof inherited === 'object'
            ? merge(merge(inherited, theme.components[name]), part ? theme.components[part] : undefined)
            : forComponent(theme, name, part, inherited);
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
        const dimensions = componentDimensions(name, fields.dimensions);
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
