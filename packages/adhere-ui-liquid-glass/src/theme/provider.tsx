'use client';

import { styleSheet } from './css';

import { useContext, useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react';

import { createToaster, type toast } from '@ui-sdk/react/toast';

import { GlassToaster } from '../liquid-glass/glass-toast';
import { GlassContext } from './context';
import { DirectionScope } from './direction';
import { resolveTheme } from './resolve';
import type { GlassDirection, HostSources, LiquidGlassProviderProps } from './types';
import { useRemConfig } from './useRemConfig';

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
  direction,
  directionPriority,
  hostDirection,
  hostLanguage,
  wrapper,
  sources,
  rem: config,
  nonce,
}: LiquidGlassProviderProps & {
  sources?: HostSources;
  hostDirection?: GlassDirection;
  hostLanguage?: string;
}) {
  const outer = useContext(GlassContext);
  const reactId = useId();
  const key = typeof theme?.cssVar === 'object' ? theme.cssVar.key : undefined;
  const id = 'lg-' + (key ? key.replace(/[^\w-]/g, '') + '-' : '') + reactId.replace(/[^\w-]/g, '');
  const [queue] = useState(() => createToaster());
  const resolved = useMemo(
    () => resolveTheme(theme, outer.theme, sources, priority),
    [theme, outer.theme, sources, priority],
  );
  const rem = useRemConfig(config, outer.rem, resolved.sources.media);
  const css = useMemo(() => styleSheet(resolved, id, rem), [resolved, id, rem]);
  const value = useMemo(
    () => ({ theme: resolved, id, toast: queue, rem }),
    [resolved, id, queue, rem],
  );

  return (
    <GlassContext.Provider value={value}>
      {css && (
        <style data-lg-theme={id} nonce={nonce}>
          {css}
        </style>
      )}
      <DirectionScope
        dir={direction}
        priority={directionPriority}
        host={hostDirection}
        lang={hostLanguage}
        wrapper={wrapper}
      >
        {children}
        <LocalNotifications queue={queue} />
      </DirectionScope>
    </GlassContext.Provider>
  );
}
