/**
 * @file 新鲜期内对比重新挂载、reload 和 reset。只有后两个操作会强制发出新请求。
 */
import React from 'react';

import Hooks from '../../src';
import CachePanel, { useCacheDemo } from './cachePanel';
import { Example } from './shared';

const cacheKey = 'hooks-use:manual:orders'; // 同一份订单在重挂载后仍使用原来的键。

function Orders({ load, remount }) {
  const request = Hooks.use(load, ['订单'], {
    cacheKey,
    staleTime: -1, // 用始终新鲜的缓存验证手动方法能否跳过新鲜度检查。
  });
  const { isPending, reload, reset, type } = request; // type 用于区分手动刷新与重置。

  return (
    <div>
      <div className="actions">
        {/* 重挂载走普通的缓存读取逻辑。两个手动方法都需要显式传入本次业务参数。 */}
        <button type="button" disabled={isPending} onClick={remount}>
          重新挂载
        </button>
        <button type="button" disabled={isPending} onClick={() => reload('订单')}>
          保留旧值 · reload
        </button>
        <button type="button" disabled={isPending} onClick={() => reset('订单')}>
          清空旧值 · reset
        </button>
      </div>
      <p>
        type <b>{type}</b> · isPending <b>{String(isPending)}</b>
      </p>
      <CachePanel request={request} />
    </div>
  );
}

export default function CacheManual() {
  const { load, calls, version, remount } = useCacheDemo(cacheKey); // 只统计真正进入服务函数的调用。

  return (
    <Example
      steps="首次加载后分别试试重新挂载、reload、reset。每次手动请求结束后再重新挂载。"
      expected="缓存始终新鲜，重新挂载不增加请求。reload 和 reset 都会请求一次，前者等待时保留旧值，后者先清空。新的结果会成为下次挂载的缓存。"
    >
      <p>
        <code>staleTime = -1</code> · 实际请求总数 {calls}
      </p>
      <Orders key={version} load={load} remount={remount} />
    </Example>
  );
}
