/**
 * @file 手动模式读取已有的内置缓存。观察重新挂载时，即使缓存需要重新验证也不会自动请求。
 */
import React from 'react';

import Hooks from '../../src';
import CachePanel, { useCacheDemo } from './cachePanel';
import { Example } from './shared';

const cacheKey = 'hooks-use:manual:stock'; // 使用固定的业务键，让新实例能读到旧实例的结果。

function Stock({ load }) {
  const request = Hooks.use(load, ['库存'], {
    manual: true, // 保留缓存订阅，只通过按钮发起该实例的查询。
    cacheKey,
    staleTime: 0, // 缓存始终需要重新验证，便于观察手动模式下是否发生自动请求。
  });

  return (
    <div>
      <CachePanel request={request} />
      <button type="button" disabled={request.isPending} onClick={() => request.reload('库存')}>
        查询库存
      </button>
    </div>
  );
}

export default function ManualWithCache() {
  const { load, calls, busy, version, remount } = useCacheDemo(cacheKey); // 将计数器放在重挂载范围之外。

  return (
    <Example
      steps="先查询库存。等第一次响应后点击重新挂载，停留几秒，再查询库存。"
      expected="初始请求次数为 0。重新挂载后仍展示第 1 次结果，且没有加载提示。再次点击查询才会发送第 2 次请求。"
    >
      <div className="actions">
        <button type="button" className="secondary" disabled={busy} onClick={remount}>
          重新挂载
        </button>
        <span>实际请求 {calls} 次</span>
      </div>
      {/* React key 只控制组件重建，缓存仍然按相同的 cacheKey 读取。 */}
      <Stock key={version} load={load} />
    </Example>
  );
}
