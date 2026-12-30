'use client';

import { useMemo } from 'react';

import {
  type AdhereBridgeProps,
  useAdhereLanguage,
  useAdhereMedia,
  useAdhereTokens,
} from '../theme/adapters/adhere';
import { useAntdDirection, useAntdTokens } from '../theme/adapters/antd';
import { LiquidGlassProvider as Provider } from '../theme/provider';
import type { LiquidGlassProviderProps as BaseProps } from '../theme/types';

export type LiquidGlassProviderProps = BaseProps & AdhereBridgeProps;

export function LiquidGlassProvider({ adhereContext, ...props }: LiquidGlassProviderProps) {
  const adhere = useAdhereTokens(adhereContext);
  const media = useAdhereMedia(adhereContext);
  const antd = useAntdTokens();
  const sources = useMemo(() => ({ adhere, antd, media }), [adhere, antd, media]);
  const direction = useAntdDirection();
  const lang = useAdhereLanguage(adhereContext);
  return <Provider {...props} sources={sources} hostDirection={direction} hostLanguage={lang} />;
}
