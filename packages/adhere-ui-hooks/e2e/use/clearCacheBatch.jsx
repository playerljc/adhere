/**
 * @file 一次传入多个缓存键，保留数组以外的记录。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { CacheRows, useCacheDemo } from './cachePanel';
import { Example } from './shared';

const orders = 'hooks-use:clear-batch:订单';
const messages = 'hooks-use:clear-batch:消息';
const keys = [orders, messages, 'hooks-use:clear-batch:设置']; // 第三个键不在批量清理列表里。

export default function ClearCacheBatch() {
  const { load, calls, busy, version, remount } = useCacheDemo(keys); // 退出示例时只清理本例中的键。
  const [message, setMessage] = useState(''); // 清理操作不会主动修改组件数据，因此单独报告清理结果。

  function clear() {
    Hooks.clearCache([orders, messages]); // 数组只列出本次需要删除的两个键。
    setMessage('已清理订单和消息，设置缓存仍保留。');
  }

  function reopen() {
    setMessage(''); // 防止重新写入后仍显示上次的清理提示。
    remount(); // 只重建读取数据的子组件，让每个键重新检查缓存。
  }

  return (
    <Example
      steps="等三项全部返回，点击批量清理订单和消息。观察当前内容，再重新挂载。"
      expected="清理不会清空当前显示。重挂载后订单和消息各请求一次，设置仍沿用原编号，实际请求总数增加两次。"
    >
      <div className="actions">
        <button type="button" disabled={busy} onClick={clear}>
          批量清理订单和消息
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
