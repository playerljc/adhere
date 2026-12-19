/**
 * @file 每次挂载都重新验证，等待新数据时继续展示旧记录。
 */
import React from 'react';

import Hooks from '../../src';
import CachePanel, { useCacheDemo } from './cachePanel';
import { Example } from './shared';

const cacheKey = 'hooks-use:freshness-zero:product'; // 重挂载时保持此键不变，离开示例时才主动清理。

function Product({ load }) {
  const request = Hooks.use(load, [], {
    cacheKey, // React 重新挂载后仍以同一资源键查找缓存，才能观察下面的时间配置。
    staleTime: 0, // 默认新鲜期为零。每次挂载都要请求，即使上次写入刚刚完成。
    cacheTime: 300000, // 默认保留五分钟，旧值可在新请求完成前用作占位。
  });
  return <CachePanel request={request} />; // 同时显示请求编号和加载状态。
}

export default function CacheStaleTimeZero() {
  const { load, calls, busy, version, remount } = useCacheDemo(cacheKey); // 请求次数保存在父组件。

  return (
    <Example
      steps="首次请求返回后立即重新挂载，观察等待的一秒钟，再重复操作。"
      expected="每次重挂载都会增加请求次数。等待时继续显示旧编号和加载提示，成功后显示新编号。"
    >
      <p>
        <code>staleTime = 0 · cacheTime = 300000</code>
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
