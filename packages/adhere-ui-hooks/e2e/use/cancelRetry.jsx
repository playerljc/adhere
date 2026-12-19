/**
 * @file 用 cancel 结束等待中的错误重试。原请求的 Promise 立即拒绝，下一次提交拥有完整的重试次数。
 */
import React from 'react';

import Hooks from '../../src';
import { RetryTrace, useRetryTrace } from './retryTrace';
import { Example } from './shared';

export default function CancelRetry() {
  const trace = useRetryTrace(); // submit 在每次重新提交时从头计数，并捕获取消产生的 AbortError。

  async function check() {
    if (trace.attempt() < 3) throw new Error('报表尚未就绪'); // 每轮前两次失败，第三次成功。
    return '报表已生成';
  }

  const request = Hooks.use(check, undefined, {
    manual: true,
    retryCount: 2, // 加上首次执行，共有三次机会。
    retryInterval: 2000, // 等待期间允许用户取消整轮重试。
  });

  return (
    <Example
      steps="点击检查报表，在第 3 次尝试前取消，等几秒确认记录不再增加。重新提交，等待约 4 秒。"
      expected="取消后 Promise 收到 AbortError，isPending 和 isValidate 都为 false。第二轮从第 1 次开始，第 3 次成功。"
    >
      <div className="actions">
        <button type="button" disabled={trace.running} onClick={() => trace.submit(request.reload)}>
          检查报表
        </button>
        <button
          type="button"
          className="secondary"
          disabled={!trace.running}
          onClick={request.cancel}
        >
          取消重试
        </button>
      </div>
      <RetryTrace request={request} trace={trace} />
    </Example>
  );
}
