/**
 * @file 固定间隔重试。首次请求失败后再试两次，第三次成功，调用方只等待一个 Promise。
 */
import React from 'react';

import Hooks from '../../src';
import { RetryTrace, useRetryTrace } from './retryTrace';
import { Example } from './shared';

export default function RetryFixed() {
  const trace = useRetryTrace();

  async function load(orderId) {
    const number = trace.attempt(); // 每次真正调用服务时递增，包括首次调用。
    if (number < 3) throw new Error('订单正在同步'); // 确定性地失败两次。
    return orderId + ' 已同步';
  }

  const request = Hooks.use(load, undefined, {
    retryCount: 2, // 额外两次机会，最多执行三次。
    retryInterval: 800, // 每次失败后等待 800 毫秒，不对首次请求延时。
  });

  return (
    <Example
      steps="点击同步订单，观察尝试记录和 Promise 的完成时间。"
      expected="约在 0、800、1600 毫秒分别尝试。前两次失败时不显示错误，最后一次成功时才结束等待。"
    >
      {/* 只提交一次，所有重试都会沿用同一个订单号。 */}
      <button
        type="button"
        disabled={trace.running}
        onClick={() => trace.submit(request.reload, '订单 A17')}
      >
        同步订单
      </button>
      <RetryTrace request={request} trace={trace} />
    </Example>
  );
}
