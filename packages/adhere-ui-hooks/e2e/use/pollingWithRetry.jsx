/**
 * @file 把单轮内的 retryCount 与跨轮的 pollingErrorRetryCount 放在一起观察。
 * 人为制造连续五次服务失败，验证整轮失败只消耗一次轮询机会。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

export default function PollingWithRetry() {
  const [failUntil, setFailUntil] = useState(0); // 小于等于此序号的服务调用均失败。
  const demo = useRefreshService((id) => id <= failUntil);
  const request = Hooks.use(demo.service, ['构建进度'], {
    pollingInterval: 2500, // 整轮含重试结束后，再等两秒半进入下一轮。
    retryCount: 2, // 每轮首次失败后最多再尝试两次。
    retryInterval: 500, // 同一轮内每次失败后只等半秒。
    pollingErrorRetryCount: 1, // 整轮失败后允许再轮询一轮。
  });
  const count = demo.history[0]?.id ?? 0; // 当前最近一次完成的调用序号。
  const active = count <= failUntil; // 第六次服务调用成功前，不接受新的故障设置。

  return (
    <Example
      steps="等首次成功后点击制造故障，观察接下来 6 次调用。用上一条的完成时间与下一条的发起时间计算间隔。"
      expected="第一轮连续失败 3 次，内部重试各等 0.5 秒。等 2.5 秒进入下一轮，失败 2 次后第 3 次成功。期间保留旧数据，成功后继续正常轮询。"
    >
      <div className="actions">
        {/* 从当前完成序号起只影响之后五次调用，可重复进行同一实验。 */}
        <button
          type="button"
          disabled={active || demo.running}
          onClick={() => setFailUntil(count + 5)}
        >
          制造故障，连续失败 5 次
        </button>
      </div>
      <p>本次故障还会导致 {Math.max(0, failUntil - count)} 次调用失败。</p>
      <RefreshTrace request={request} demo={demo} />
    </Example>
  );
}
