/**
 * @file 无参调用只由明确的用户操作触发，影响当前应用的所有 Hooks.use 内置缓存键。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { CacheRows, useCacheDemo } from './cachePanel';
import { Example } from './shared';

const keys = ['hooks-use:clear-all:订单', 'hooks-use:clear-all:消息', 'hooks-use:clear-all:设置']; // 仅用于展示和退出清理。

export default function ClearCacheAll() {
  const { load, calls, busy, version, remount } = useCacheDemo(keys); // 退出示例时只清理本例中的键。
  const [message, setMessage] = useState(''); // 清理操作不会主动修改组件数据，因此单独报告清理结果。

  function clear() {
    Hooks.clearCache(); // 省略参数会遍历全部内置缓存，作用范围不限于上面的三个键。
    setMessage('所有 Hooks.use 内置缓存已清空。业务接管的自定义存储不受影响。');
  }

  function reopen() {
    setMessage(''); // 防止重新写入后仍显示上次的清理提示。
    remount(); // 只重建读取数据的子组件，让每个键重新检查缓存。
  }

  return (
    <Example
      steps="确认可以清空当前应用的全部内置缓存后，再点击清空按钮。观察当前内容，然后重新挂载。"
      expected="当前显示不变。重挂载时三个资源都要重新请求，各自编号增加一次。其他组件的内置缓存也会被清除。"
    >
      <p>
        <strong>此操作会清空当前应用中所有 Hooks.use 内置缓存键，包含本示例以外的键。</strong>
      </p>
      <div className="actions">
        <button type="button" disabled={busy} onClick={clear}>
          清空所有内置缓存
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
