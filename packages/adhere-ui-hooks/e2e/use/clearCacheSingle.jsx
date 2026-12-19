/**
 * @file 清理一个字符串键，其他键仍然可用。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { CacheRows, useCacheDemo } from './cachePanel';
import { Example } from './shared';

const orders = 'hooks-use:clear-single:订单'; // 单独删除订单，不影响同页的收货地址。
const keys = [orders, 'hooks-use:clear-single:收货地址']; // 提供一条保留记录作为对照。

export default function ClearCacheSingle() {
  const { load, calls, busy, version, remount } = useCacheDemo(keys); // 退出示例时只清理本例中的键。
  const [message, setMessage] = useState(''); // 清理操作不会主动修改组件数据，因此单独报告清理结果。

  function clear() {
    Hooks.clearCache(orders); // 传入一个字符串，只删除指定键的内置记录。
    setMessage('订单缓存已清理，收货地址仍保留。');
  }

  function reopen() {
    setMessage(''); // 防止重新写入后仍显示上次的清理提示。
    remount(); // 只重建读取数据的子组件，让每个键重新检查缓存。
  }

  return (
    <Example
      steps="等两行数据都出现，点击清理订单，再点击重新挂载。"
      expected="清理后两行内容不变。重挂载时只有订单重新请求，地址沿用原编号，实际请求总数增加一次。"
    >
      <div className="actions">
        <button type="button" disabled={busy} onClick={clear}>
          清理订单
        </button>
        <button type="button" className="secondary" disabled={busy} onClick={reopen}>
          重新挂载
        </button>
      </div>
      <p>实际请求总数 {calls}</p>
      {/* 每行调用 Hooks.use 并指定 staleTime 为 -1，仍存在的内置记录会直接命中。 */}
      <CacheRows key={version} keys={keys} load={load} />
      {message && <p role="status">{message}</p>}
    </Example>
  );
}
