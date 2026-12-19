/**
 * @file 挂载时自动请求，省略 retryInterval 以启用默认的指数退避。
 */
import React from 'react';

import Hooks from '../../src';
import { RetryTrace, useRetryTrace } from './retryTrace';
import { Example } from './shared';

export default function RetryBackoff() {
  const trace = useRetryTrace();

  async function connect() {
    if (trace.attempt() < 3) throw new Error('连接暂时中断');
    return '连接已恢复';
  }

  // [] 在挂载后立即执行。默认失败后依次等待 2、4、8、16、30 秒，之后每次最多等待 30 秒。
  const request = Hooks.use(connect, [], { retryCount: 2 });

  return (
    <Example
      steps="打开示例后等待约 6 秒。点击页面上的重新开始可重新计时。"
      expected="首次在 0 秒，第 2 次在约 2 秒，第 3 次在约 6 秒。两次等待分别约 2 秒和 4 秒。"
    >
      <RetryTrace request={request} trace={trace} automatic />
    </Example>
  );
}
