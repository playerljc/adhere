/**
 * @file 给 Hooks.use 和 ahooks.useRequest 使用同名键，验证写入与清理相互独立。
 */
import { clearCache as clearNativeCache, useRequest } from 'ahooks';
import React, { useEffect, useId, useRef, useState } from 'react';

import Hooks from '../../src';
import { Example } from './shared';

function Readers({ load, cacheKey }) {
  // 两边都关闭过期计时器，确保只有指定的清理操作能移除对应记录。
  const options = { cacheKey, cacheTime: -1, staleTime: -1 };
  const local = Hooks.use(() => load('Hooks.use'), [], options);
  const native = useRequest(() => load('ahooks'), options);
  return (
    <div className="stats">
      <output>{local.data ?? '正在读取 Hooks.use'}</output>
      <output>{native.data ?? '正在读取 ahooks'}</output>
    </div>
  );
}

export default function CacheNativeIsolation() {
  const key = `hooks-use:e2e:independent:${useId()}`; // 例内重挂载保持同键，顶栏“重新开始”换新键。
  const [version, setVersion] = useState(0);
  const counts = useRef({ 'Hooks.use': 0, ahooks: 0 }); // 分别统计两个服务的真实调用次数。

  async function load(name) {
    counts.current[name] += 1;
    return name + ' · 第 ' + counts.current[name] + ' 次请求';
  }

  useEffect(
    () => () => {
      Hooks.clearCache(key); // 清理当前示例的内置记录。
      clearNativeCache(key); // 原生 ahooks 记录必须另外清理。
    },
    [key],
  );

  function remount(clear) {
    clear?.(key); // 未传清理方法时原样重挂载，用来对照正常的缓存命中。
    setVersion((v) => v + 1);
  }

  return (
    <Example
      steps="先直接重新挂载，再分别清理两种同名缓存并重新挂载。"
      expected="直接挂载时两边均命中缓存。清理哪一边，就只有哪一边重新请求。"
    >
      <Readers key={version} load={load} cacheKey={key} />
      <div className="actions">
        <button type="button" onClick={() => remount()}>
          直接重新挂载
        </button>
        <button type="button" className="secondary" onClick={() => remount(Hooks.clearCache)}>
          清除 Hooks.use 并挂载
        </button>
        <button type="button" className="secondary" onClick={() => remount(clearNativeCache)}>
          清除 ahooks 并挂载
        </button>
      </div>
    </Example>
  );
}
