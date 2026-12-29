'use client';

import { styleSheet } from './css';

import { useContext, useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react';

import { createToaster, type toast } from '@ui-sdk/react/toast';

import { GlassToaster } from '../liquid-glass/glass-toast';
import { GlassContext } from './context';
import { resolveTheme } from './resolve';
import type { HostSources, LiquidGlassProviderProps } from './types';

export type { LiquidGlassProviderProps } from './types';

const empty = () => false;
function LocalNotifications({ queue }: { queue: typeof toast }) {
  // 首次调用后才挂载局部通知区，避免多个空队列监听页面事件。
  const active = useSyncExternalStore(queue.subscribe, () => queue.toasts().length > 0, empty);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (active) setMounted(true);
  }, [active]);
  useEffect(() => () => queue.dismiss(), [queue]);
  return active || mounted ? <GlassToaster toaster={queue} side="bottom" /> : null;
}

export function LiquidGlassProvider({
  children,
  theme,
  priority,
  sources,
  nonce,
}: LiquidGlassProviderProps & { sources?: HostSources }) {
  const outer = useContext(GlassContext);
  const reactId = useId();
  const key = typeof theme?.cssVar === 'object' ? theme.cssVar.key : undefined;
  const id = 'lg-' + (key ? key.replace(/[^\w-]/g, '') + '-' : '') + reactId.replace(/[^\w-]/g, '');
  const [queue] = useState(() => createToaster());
  const resolved = useMemo(
    () => resolveTheme(theme, outer.theme, sources, priority),
    [theme, outer.theme, sources, priority],
  );
  const css = useMemo(() => styleSheet(resolved, id), [resolved, id]);
  const value = useMemo(() => ({ theme: resolved, id, toast: queue }), [resolved, id, queue]);

  return (
    <GlassContext.Provider value={value}>
      {css && (
        <style data-lg-theme={id} nonce={nonce}>
          {css}
        </style>
      )}
      {children}
      <LocalNotifications queue={queue} />
    </GlassContext.Provider>
  );
}
