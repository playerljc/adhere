/**
 * @file 卸载等待重试的组件。在外层保留日志，以便看到取消结果和停止变化的请求次数。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { RetryTrace, useRetryTrace } from './retryTrace';
import { Example } from './shared';

// 让子组件单独持有请求，父组件决定其生命周期。
function Worker({ trace }) {
  const request = Hooks.use(
    async () => {
      trace.attempt(); // 每次都会失败并进入下一次重试等待。
      throw new Error('读取失败');
    },
    undefined,
    { retryCount: 3, retryInterval: 1500 },
  );

  return (
    <>
      <button type="button" disabled={trace.running} onClick={() => trace.submit(request.reset)}>
        开始读取
      </button>
      <RetryTrace request={request} trace={trace} />
    </>
  );
}

export default function RetryUnmount() {
  const trace = useRetryTrace(); // 父组件捕获子组件发起的 Promise 的最终状态。
  const [mounted, setMounted] = useState(true);

  return (
    <Example
      steps="点击开始读取，在四次尝试结束之前卸载请求组件。等待两秒，再挂载组件。"
      expected="卸载后等待中的重试以 AbortError 结束，计数不再增加。重新挂载后需再次点击才会请求。"
    >
      <div className="actions">
        <button type="button" className="secondary" onClick={() => setMounted((v) => !v)}>
          {mounted ? '卸载请求组件' : '重新挂载组件'}
        </button>
        <span>实际尝试 {trace.entries.length} 次</span>
      </div>
      {/* 父组件保留取消提示，不把已卸载组件的状态当作结果来源。 */}
      {mounted ? <Worker trace={trace} /> : <output>{trace.result}</output>}
    </Example>
  );
}
