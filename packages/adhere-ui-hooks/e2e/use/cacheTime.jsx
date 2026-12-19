/**
 * @file 限时保留数据，观察记录回收后重新挂载时的加载过程。
 */
import React from 'react';

import Hooks from '../../src';
import CachePanel, { CacheAge, useCacheDemo } from './cachePanel';
import { Example } from './shared';

const cacheKey = 'hooks-use:retention:product'; // 重挂载时保持此键不变，离开示例时才主动清理。

function Product({ load }) {
  const request = Hooks.use(load, [], {
    cacheKey, // React 重新挂载后仍以同一资源键查找缓存，才能观察下面的时间配置。
    cacheTime: 5000, // 写入后五秒自动移除记录。读取缓存不会推迟回收时刻。
    staleTime: -1, // 只要记录还在，就始终允许复用，便于单独观察回收时间。
  });
  return (
    <div>
      <CachePanel request={request} />
      <CacheAge time={request.data?.time} />
    </div>
  );
}

export default function CacheTime() {
  const { load, calls, busy, version, remount } = useCacheDemo(cacheKey); // 请求次数保存在父组件。

  return (
    <Example
      steps="等首次加载完成，在两秒内重新挂载一次，等计时超过五秒再挂载一次。"
      expected="前一次直接显示相同编号，计时不会重置。回收时当前界面仍保留数据，再挂载时先显示暂无数据，然后得到新编号。"
    >
      <p>
        <code>cacheTime = 5000 · staleTime = -1</code>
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
