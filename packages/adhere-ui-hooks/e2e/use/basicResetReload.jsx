/**
 * @file 对照 reset 和 reload。两个方法都请求最新数据，区别在于等待时是否保留旧值。
 */
import React, { useRef } from 'react';

import Hooks from '../../src';
import { Example, RequestState, respond } from './shared';

export default function BasicResetReload() {
  const calls = useRef(0); // 每次实际请求递增编号，便于判断何时拿到了新结果。
  function loadOrders(region) {
    calls.current += 1;
    return respond(region + '订单 · 第 ' + calls.current + ' 次请求', 1200);
  }

  const request = Hooks.use(loadOrders, ['华东']); // 首次加载华东数据。
  const { isPending, reset, reload } = request; // 请求过程中禁用按钮，便于观察中间状态。

  return (
    <Example
      steps="等首次加载完成，先点击刷新，再点击重置。留意等待的 1.2 秒里显示了什么。"
      expected="reload 保留原订单，reset 将 data 清空为 null。两个操作都会更新 type 和请求编号。"
    >
      <div className="actions">
        {/* 两个方法都接收本次的实参，不会自动把默认参数补回来。 */}
        <button type="button" disabled={isPending} onClick={() => reload('华东')}>
          刷新 · reload
        </button>
        <button
          type="button"
          disabled={isPending}
          className="secondary"
          onClick={() => reset('华南')}
        >
          重置 · reset
        </button>
      </div>
      <RequestState request={request} />
      <p role="status">{isPending ? '正在获取订单…' : '本轮请求已完成'}</p>
    </Example>
  );
}
