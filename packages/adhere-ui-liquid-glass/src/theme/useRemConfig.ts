'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';

import {
  type AdhereMedia,
  type GlassRem,
  type GlassRemConfig,
  checkRemConfig,
  resolveRem,
} from './rem';

type View = { width?: number; fontSize?: number };
const server: View = {};
const serverSnapshot = () => server;
const idle = () => () => {};
const subscribers = new Set<() => void>();
let current: View = server;
let disconnect: (() => void) | undefined;

function update() {
  const width = window.innerWidth;
  const fontSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize);
  if (current.width === width && Object.is(current.fontSize, fontSize)) return;
  current = { width, fontSize };
  subscribers.forEach((notify) => notify());
}

function snapshot() {
  if (!subscribers.size && typeof window !== 'undefined') {
    // 即使没有 SSR，也让首次客户端渲染直接采用当前尺寸。
    update();
  }
  return current;
}

// 同一文档只测一次。监听 1rem 的实际宽度，也能捕获宿主样式表变化引起的根字号更新。
// 不向 html/body 写入样式，不使用 transform 缩放整个组件树。
function subscribe(notify: () => void) {
  subscribers.add(notify);
  if (subscribers.size === 1) {
    const probe = document.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText =
      'position:fixed;left:0;top:0;width:1rem;height:0;overflow:hidden;visibility:hidden;pointer-events:none;contain:strict';
    document.body.appendChild(probe);
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    observer?.observe(probe);
    window.addEventListener('resize', update);
    disconnect = () => {
      observer?.disconnect();
      probe.remove();
      window.removeEventListener('resize', update);
      current = server;
    };
    update();
  }
  return () => {
    subscribers.delete(notify);
    if (!subscribers.size) {
      disconnect?.();
      disconnect = undefined;
    }
  };
}

export function useRemConfig(
  config: GlassRemConfig | false | undefined,
  parent: GlassRem,
  media?: AdhereMedia,
) {
  useEffect(() => {
    if (config) checkRemConfig(config);
  }, [config]);
  const { width, fontSize } = useSyncExternalStore(
    config ? subscribe : idle,
    config ? snapshot : serverSnapshot,
    serverSnapshot,
  );
  const resolved = useMemo(
    () => resolveRem(config, width, fontSize, media, parent),
    [config, width, fontSize, media, parent],
  );
  // 同一断点内的普通窗口变化不需要重新发布主题。
  const { enabled, root, rootValue, breakPoint, scale } = resolved;
  const unit = resolved.cssLength(1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => resolved, [enabled, root, rootValue, breakPoint, scale, unit]);
}
