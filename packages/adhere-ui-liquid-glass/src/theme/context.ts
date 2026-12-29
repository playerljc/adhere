'use client';

import { createContext, useContext, useMemo } from 'react';

import { toast } from '@ui-sdk/react/toast';

import { type ResolvedTheme, forComponent, merge, resolveTheme } from './resolve';
import type { ComponentsConfig, GlassComponentName, LiquidGlassToken, ThemeMode } from './types';

export type GlassTokenValues = Partial<LiquidGlassToken> & {
  scopeId?: string;
  attributes?: Record<string, string>;
};

export interface GlassContextValue {
  theme: ResolvedTheme;
  id?: string;
  toast: typeof toast;
}

export const GlassContext = createContext<GlassContextValue>({ theme: resolveTheme(), toast });

export function useToken() {
  const { theme, id } = useContext(GlassContext);
  return useMemo(
    () => ({ token: theme.token, theme: theme.config, hashId: id ?? '' }),
    [theme, id],
  );
}

export function useGlassTokens<K extends GlassComponentName>(
  name: K,
  part?: GlassComponentName,
  inherited?: GlassTokenValues | ThemeMode,
) {
  const { theme, id } = useContext(GlassContext);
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
    return { ...values, mode, scopeId: id, attributes } as GlassTokenValues &
      NonNullable<ComponentsConfig[K]>;
  }, [theme, id, name, part, inherited]);
}
