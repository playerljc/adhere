'use client';

import { useContext, useMemo } from 'react';

import {
  type SweepFrom,
  type SweepOptions,
  pullPage,
  sweepFrom,
  sweepPage,
  warmSweep,
} from '../liquid-glass/glass-sweep';
import { GlassContext } from './context';
import { useDirection } from './direction';

export function useLiquidGlass() {
  const { theme, toast, id } = useContext(GlassContext);
  const { dir } = useDirection();
  return useMemo(() => {
    const tokens = { ...theme.applied, scopeId: id, direction: dir };
    return {
      toast,
      sweepPage: (options: SweepOptions) => sweepPage(options, tokens),
      sweepFrom: (control: Element, from?: SweepFrom) => sweepFrom(control, from, tokens),
      warmSweep: (control?: Element, from?: SweepFrom) => warmSweep(control, from, tokens),
      pullPage: (control: Element, from?: SweepFrom) => pullPage(control, from, tokens),
    };
  }, [theme, toast, id, dir]);
}
