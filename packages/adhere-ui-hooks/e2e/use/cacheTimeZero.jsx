/**
 * @file 写入后尽快回收缓存，保留已经挂载的组件中的数据。
 */
import React from 'react';

import Hooks from '../../src';
import CachePanel, { useCacheDemo } from './cachePanel';
import { Example } from './shared';

const cacheKey = 'hooks-use:retention-zero:product'; // 重挂载时保持此键不变，离开示例时才主动清理。

function Product({ load }) {
  const request = Hooks.use(load, [], {
    cacheKey, // React 重新挂载后仍以同一资源键查找缓存，才能观察下面的时间配置。
    cacheTime: 0, // 写入后安排零延时定时器，下一次计时任务执行时清理内置记录。
    staleTime: -1, // 即使设置为始终新鲜，已回收的缓存也无法再次命中。
  });
  return <CachePanel request={request} />; // 同时显示请求编号和加载状态。
}

export default function CacheTimeZero() {
  const { load, calls, busy, version, remount } = useCacheDemo(cacheKey); // 请求次数保存在父组件。

  return (
    <Example
      steps="等请求返回，稍等片刻再点击重新挂载。每次都等加载完成后再试。"
      expected="原组件仍能显示已经拿到的商品。重挂载时没有旧记录可读，先显示暂无数据，一秒后请求编号增加。"
    >
      <p>
        <code>cacheTime = 0 · staleTime = -1</code>
      </p>
      <div className="actions">
        <button type="button" disabled={busy} onClick={remount}>
          重新挂载
        </button>
        <span>实际请求总数 {calls}</span>
      </div>
      {/* 改变 React key 重建商品组件，保留相同的业务缓存键。 */}
      <Product key={version} load={load} />
    </Example>
  );
}
