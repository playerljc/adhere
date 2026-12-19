/**
 * @file 两个组件同时挂载时合并同键请求，并在后续刷新或本地修改后同步显示。
 */
import React from 'react';

import Hooks from '../../src';
import CachePanel, { useCacheDemo } from './cachePanel';
import { Example } from './shared';

const cacheKey = 'hooks-use:shared:product'; // 两个位置展示同一件商品，因此有意复用同一个键。

function Product({ title, load, editable, busy }) {
  const request = Hooks.use(load, [], {
    cacheKey, // 两个实例都在挂载时发起读取，第二个实例会加入正在进行的请求。
    staleTime: 0, // 即便每次挂载都要验证数据，同时进行的自动读取也可以合并。
  });
  const { reload, mutate } = request; // 任意一个实例成功更新后都会通知另一个实例。

  return (
    <div>
      <CachePanel title={title} request={request} />
      {/* 只有详情区提供按钮，列表区只订阅数据，方便观察更新来自哪里。 */}
      {editable && (
        <div className="actions">
          <button type="button" disabled={busy} onClick={() => reload()}>
            刷新详情
          </button>
          <button
            type="button"
            className="secondary"
            disabled={busy || !request.data}
            onClick={() => mutate((prev) => ({ ...prev, name: '商品（已编辑）' }))}
          >
            本地修改商品名
          </button>
        </div>
      )}
    </div>
  );
}

export default function CacheKeyShared() {
  const { load, calls, busy, version, remount } = useCacheDemo(cacheKey); // 统计两个实例合计调用服务的次数。

  return (
    <Example
      steps="等详情和列表加载完成，依次点击本地修改、刷新详情和同时重新挂载。"
      expected="两处首次同时读取只请求一次。修改商品名时两处同步且请求数不变。刷新详情或同时重挂载时各增加一次请求。"
    >
      <p>
        实际请求总数 <b>{calls}</b>
      </p>
      <div key={version}>
        <Product title="详情" load={load} editable busy={busy} />
        <Product title="列表" load={load} />
      </div>
      <div className="actions">
        <button type="button" className="secondary" disabled={busy} onClick={remount}>
          同时重新挂载
        </button>
      </div>
    </Example>
  );
}
