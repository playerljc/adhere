'use client';

import { useMemo } from 'react';

import { useAntdTokens } from '../theme/adapters/antd';
import { LiquidGlassProvider as Provider } from '../theme/provider';
import type { LiquidGlassProviderProps as BaseProps } from '../theme/types';

export type LiquidGlassProviderProps = Omit<BaseProps, 'priority'>;

export function LiquidGlassProvider(props: LiquidGlassProviderProps) {
  const antd = useAntdTokens();
  const sources = useMemo(() => ({ antd }), [antd]);
  return <Provider {...props} sources={sources} />;
}
