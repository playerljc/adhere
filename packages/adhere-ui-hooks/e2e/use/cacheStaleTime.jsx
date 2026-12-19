/**
 * @file 设置五秒新鲜期。过期后重新挂载时先展示缓存，再获取最新数据。
 */
import React from 'react';

import Hooks from '../../src';
import CachePanel, { CacheAge, useCacheDemo } from './cachePanel';
import { Example } from './shared';

const cacheKey = 'hooks-use:freshness:product'; // 重挂载时保持此键不变，离开示例时才主动清理。

function Product({ load }) {
  const request = Hooks.use(load, [], {
    cacheKey, // React 重新挂载后仍以同一资源键查找缓存，才能观察下面的时间配置。
    staleTime: 5000, // 写入后的五秒内直接复用。仅仅读取记录不会延长新鲜期。
    cacheTime: 300000, // 保留五分钟，这是内置默认值，确保新鲜期结束后仍可读取旧数据。
  });
  return (
    <div>
      <CachePanel request={request} />
      <CacheAge time={request.data?.time} />
    </div>
  );
}

export default function CacheStaleTime() {
  const { load, calls, busy, version, remount } = useCacheDemo(cacheKey); // 请求次数保存在父组件。

  return (
    <Example
      steps="首次加载后两秒内重新挂载，等计时超过五秒再挂载一次。"
      expected="新鲜期内请求编号不变。超过五秒不会自行请求，再挂载时保留旧编号并显示加载中，一秒后换成新编号。"
    >
      <p>
        <code>staleTime = 5000 · cacheTime = 300000</code>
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
