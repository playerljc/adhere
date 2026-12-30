import { Context } from '#adhere-context';

import { useContext, useMemo } from 'react';

import type { AdhereMedia } from '../rem';
import type { LiquidGlassToken } from '../types';
import { inferMode } from './mode';

export interface AdhereBridgeProps {
  /** 宿主与应用使用的模块格式不同时，直接指定宿主的 ConfigProvider.Context。 */
  adhereContext?: typeof Context;
}

function asColor(value?: string | number) {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

export function useAdhereTokens(context: typeof Context = Context) {
  const { theme } = useContext(context);
  return useMemo((): Partial<LiquidGlassToken> => {
    if (!theme) return {};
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

export function useAdhereMedia(context: typeof Context = Context): AdhereMedia | undefined {
  return useContext(context).media;
}

export function useAdhereLanguage(context: typeof Context = Context): string | undefined {
  return useContext(context).intl?.lang;
}
