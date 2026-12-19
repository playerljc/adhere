/**
 * @file 业务服务主动返回 AbortError 时，执行器会立即放弃剩余重试。
 */
import React from 'react';

import Hooks from '../../src';
import { RetryTrace, useRetryTrace } from './retryTrace';
import { Example } from './shared';

export default function RetryAbortError() {
  const trace = useRetryTrace();

  async function cancelled() {
    trace.attempt(); // 真实服务已经被调用，这与在防抖队列中被忽略不同。
    const error = new Error('业务主动取消');
    error.name = 'AbortError'; // 与 fetch 取消请求时使用的错误名一致。
    throw error;
  }

  const request = Hooks.use(cancelled, undefined, { retryCount: 3, retryInterval: 500 });
  return (
    <Example
      steps="点击模拟服务取消，等待一秒后检查记录数。"
      expected="只尝试一次。调用方收到 AbortError，已经发出的手动请求显示错误状态，不消耗剩余重试次数。"
    >
      <button type="button" disabled={trace.running} onClick={() => trace.submit(request.reset)}>
        模拟服务取消
      </button>
      <RetryTrace request={request} trace={trace} />
    </Example>
  );
}
