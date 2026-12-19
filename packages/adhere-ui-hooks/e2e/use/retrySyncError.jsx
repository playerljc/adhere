/**
 * @file 同步错误也会参与重试。第二次尝试返回正常的 Promise。
 */
import React from 'react';

import Hooks from '../../src';
import { RetryTrace, useRetryTrace } from './retryTrace';
import { Example } from './shared';

export default function RetrySyncError() {
  const trace = useRetryTrace();

  // 故意不使用 async，模拟服务在返回 Promise 之前就抛出错误。
  function parse() {
    const number = trace.attempt();
    if (number === 1) throw new Error('配置尚未初始化');
    return Promise.resolve('配置已载入');
  }

  const request = Hooks.use(parse, undefined, { retryCount: 1, retryInterval: 900 });
  return (
    <Example
      steps="点击读取配置，观察两次服务调用。"
      expected="第一次同步抛错后等待约 900 毫秒。第二次成功时，原始调用返回配置已载入。"
    >
      <button type="button" disabled={trace.running} onClick={() => trace.submit(request.reset)}>
        读取配置
      </button>
      <RetryTrace request={request} trace={trace} />
    </Example>
  );
}
