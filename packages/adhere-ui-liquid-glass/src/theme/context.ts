'use client';

import { createContext, useContext, useMemo } from 'react';

import { toast } from '@ui-sdk/react/toast';

import { type GlassDimensions, componentDimensions } from './dimensions';
import { type GlassRem, pxOnly } from './rem';
import { type ResolvedTheme, forComponent, merge, resolveTheme } from './resolve';
import type { ComponentsConfig, GlassComponentName, GlassDirection, LiquidGlassToken, ThemeMode } from './types';

export type GlassTokenValues = Partial<LiquidGlassToken> & {
  direction?: GlassDirection;
  scopeId?: string;
  attributes?: Record<string, string>;
};

export interface GlassContextValue {
  theme: ResolvedTheme;
  rem: GlassRem;
  id?: string;
  toast: typeof toast;
}

export const GlassContext = createContext<GlassContextValue>({
  theme: resolveTheme(),
  toast,
  rem: pxOnly,
});

export function useRem(): GlassRem {
  return useContext(GlassContext).rem;
}

export function useToken() {
  const { theme, id } = useContext(GlassContext);
  return useMemo(
    () => ({ token: theme.token, theme: theme.config, hashId: id ?? '' }),
    [theme, id],
  );
}

type ResolvedComponent<K extends GlassComponentName> = GlassTokenValues &
  NonNullable<ComponentsConfig[K]> &
  Pick<GlassRem, 'pixels' | 'cssLength'> & {
    dimensions: GlassDimensions<K>;
    dimensionOverrides?: Partial<GlassDimensions<K>>;
  };

export function useGlassTokens<K extends GlassComponentName>(
  name: K,
  part?: GlassComponentName,
  inherited?: GlassTokenValues | ThemeMode,
): ResolvedComponent<K> {
  const { theme, id, rem } = useContext(GlassContext);
  return useMemo(() => {
    const values =
      typeof inherited === 'object'
        ? merge(merge(inherited, theme.components[name]), part ? theme.components[part] : undefined)
        : forComponent(theme, name, part, inherited);
    const mode = typeof inherited === 'string' ? inherited : values.mode;
    const attributes: Record<string, string> = {};
    if (id) {
      attributes['data-lg-scope'] = id;
      attributes['data-lg-family'] = name;
      attributes['data-lg-component'] = part ?? name;
      if (values.motion === false) attributes['data-lg-motion'] = 'off';
    }
    if (mode) attributes['data-lg-mode'] = mode;
    const fields = values as GlassTokenValues & NonNullable<ComponentsConfig[K]>;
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
