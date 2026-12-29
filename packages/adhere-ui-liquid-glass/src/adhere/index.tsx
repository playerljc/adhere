'use client';

import { useMemo } from 'react';

import { type AdhereBridgeProps, useAdhereTokens } from '../theme/adapters/adhere';
import { LiquidGlassProvider as Provider } from '../theme/provider';
import type { LiquidGlassProviderProps as BaseProps } from '../theme/types';

export type LiquidGlassProviderProps = Omit<BaseProps, 'priority'> & AdhereBridgeProps;

export function LiquidGlassProvider({ adhereContext, ...props }: LiquidGlassProviderProps) {
  const adhere = useAdhereTokens(adhereContext);
  const sources = useMemo(() => ({ adhere }), [adhere]);
  return <Provider {...props} sources={sources} />;
}
