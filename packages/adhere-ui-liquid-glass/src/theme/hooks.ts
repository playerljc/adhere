'use client';

import { useContext, useMemo } from 'react';

import { type SweepOptions, sweepPage } from '../liquid-glass/glass-sweep';
import { GlassContext } from './context';

export function useLiquidGlass() {
  const { theme, toast, id } = useContext(GlassContext);
  return useMemo(
    () => ({
      toast,
      sweepPage: (options: SweepOptions) => sweepPage(options, { ...theme.applied, scopeId: id }),
    }),
    [theme, toast, id],
  );
}
