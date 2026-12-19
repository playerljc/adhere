/**
 * @file 同时关闭内置记录的自动回收和新鲜期限制，演示页面内长期复用。
 */
import React from 'react';

import Hooks from '../../src';
import CachePanel, { useCacheDemo } from './cachePanel';
import { Example } from './shared';

const cacheKey = 'hooks-use:permanent:product'; // 重挂载时保持此键不变，离开示例时才主动清理。

function Product({ load }) {
  const request = Hooks.use(load, [], {
    cacheKey, // React 重新挂载后仍以同一资源键查找缓存，才能观察下面的时间配置。
    cacheTime: -1, // 不安排定时回收，记录只在本页内存中保存，刷新浏览器页面后丢失。
    staleTime: -1, // 只要记录仍存在，重新挂载就可以直接使用，无需重新验证。
  });
  return (
    <div>
      <CachePanel request={request} />
      <div className="actions">
        {/* reload 忽略新鲜期，成功后用返回值替换旧的长期缓存。 */}
        <button
          type="button"
          className="secondary"
          disabled={request.isPending}
          onClick={() => request.reload()}
        >
          手动刷新
        </button>
      </div>
    </div>
  );
}

export default function CachePermanent() {
  const { load, calls, busy, version, remount } = useCacheDemo(cacheKey); // 请求次数保存在父组件。

  return (
    <Example
      steps="等首次加载完成，间隔几秒多次重新挂载，再点击手动刷新。"
      expected="重挂载始终复用同一条记录。手动刷新生成新编号，之后的重挂载会复用这个新编号。退出示例后清理本键。"
    >
      <p>
        <code>cacheTime = -1 · staleTime = -1</code>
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
