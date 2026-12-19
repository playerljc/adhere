/**
 * @file 重试耗尽后返回最后一次错误，再通过新的手动调用恢复。
 */
import React from 'react';

import Hooks from '../../src';
import { RetryTrace, useRetryTrace } from './retryTrace';
import { Example } from './shared';

export default function RetryExhausted() {
  const trace = useRetryTrace();

  async function download(available) {
    const number = trace.attempt();
    // 让每次错误包含不同编号，便于判断用户看到的是哪一次的错误。
    if (!available) throw new Error('第 ' + number + ' 次下载失败');
    return '文件已就绪';
  }

  const request = Hooks.use(download, undefined, {
    retryCount: 2, // 第三次仍失败时终止本轮。
    retryInterval: 600,
  });

  return (
    <Example
      steps="先点击持续失败，等待三条记录出现后点击恢复下载。"
      expected="第三次错误同时出现在 data 和 catch 中。恢复后用新参数发起新的一轮，首次即成功。"
    >
      <div className="actions">
        <button
          type="button"
          disabled={trace.running}
          onClick={() => trace.submit(request.reset, false)}
        >
          持续失败
        </button>
        <button
          type="button"
          disabled={trace.running}
          className="secondary"
          onClick={() => trace.submit(request.reset, true)}
        >
          恢复下载
        </button>
      </div>
      <RetryTrace request={request} trace={trace} />
    </Example>
  );
}
