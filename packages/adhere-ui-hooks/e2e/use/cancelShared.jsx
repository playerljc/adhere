/**
 * @file 两个实例同时订阅同一缓存键。取消其中一个实例，观察共享请求与后续缓存更新。
 */
import React, { useLayoutEffect, useState } from 'react';

import Hooks from '../../src';
import { Example, RequestState } from './shared';

const cacheKey = 'hooks-use:cancel:shared'; // 仅在本例的两个面板之间共享数据。

export default function CancelShared() {
  const [pending, setPending] = useState([]); // 用手动放行的 Promise 精确控制响应时机。
  useLayoutEffect(() => () => Hooks.clearCache(cacheKey), []); // 重新开始时先清掉旧报价，再让新面板订阅。

  function load() {
    return new Promise((resolve) => {
      setPending((prev) => [...prev, resolve]); // 两个自动请求合并后，队列里只应有一个响应。
    });
  }

  const first = Hooks.use(load, [], { cacheKey }); // 面板 A 发起首次请求。
  const second = Hooks.use(load, [], { cacheKey }); // 面板 B 加入同一个进行中的请求。

  function respond() {
    pending.forEach((resolve) => resolve('共享报价 · 120 元'));
    setPending([]); // 服务返回成功后，只有仍在等待本轮的面板会接收这次结果。
  }

  return (
    <Example
      steps="先取消面板 A，再让共享服务返回。等面板 B 显示报价后，点击修改报价。"
      expected="两个面板只发出 1 次请求。取消后 A 停止加载并忽略本轮响应，B 收到 120 元。后续修改报价时两处都更新为 100 元。"
    >
      <div className="actions">
        <button type="button" disabled={!first.isPending} onClick={first.cancel}>
          取消面板 A
        </button>
        <button type="button" disabled={!pending.length} onClick={respond}>
          模拟共享服务返回
        </button>
        {/* 取消本轮保留对该键的订阅，下一次写入仍会通知两个实例。 */}
        <button
          type="button"
          className="secondary"
          disabled={!second.data}
          onClick={() => second.mutate('新报价 · 100 元')}
        >
          修改报价
        </button>
      </div>
      <p>等待返回的服务请求 {pending.length} 个</p>
      <h3>面板 A</h3>
      <RequestState request={first} />
      <h3>面板 B</h3>
      <RequestState request={second} />
    </Example>
  );
}
