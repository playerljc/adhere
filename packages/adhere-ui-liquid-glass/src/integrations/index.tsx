'use client';

import { useMemo } from 'react';

import { type AdhereBridgeProps, useAdhereTokens } from '../theme/adapters/adhere';
import { useAntdTokens } from '../theme/adapters/antd';
import { LiquidGlassProvider as Provider } from '../theme/provider';
import type { LiquidGlassProviderProps as BaseProps } from '../theme/types';

export type LiquidGlassProviderProps = BaseProps & AdhereBridgeProps;

export function LiquidGlassProvider({ adhereContext, ...props }: LiquidGlassProviderProps) {
  const adhere = useAdhereTokens(adhereContext);
  const antd = useAntdTokens();
  const sources = useMemo(() => ({ adhere, antd }), [adhere, antd]);
  return <Provider {...props} sources={sources} />;
}
