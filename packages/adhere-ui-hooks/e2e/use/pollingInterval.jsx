/**
 * @file 首次手动请求决定轮询参数，动态调整 pollingInterval 实现变速、暂停和恢复。
 * Hooks.use 负责安排下一次请求，组件无需自行创建循环计时器。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

export default function PollingInterval() {
  const [interval, setIntervalMs] = useState(2000); // 默认每轮完成后等待两秒。
  const demo = useRefreshService(); // 每次服务执行约需半秒。
  const request = Hooks.use(demo.service, undefined, {
    pollingInterval: interval, // 未传默认参数，先等待用户选择要监控的任务。
  });

  function selectTask(task) {
    request.reload(task).catch(() => {}); // 手动更新最近的请求参数，卸载取消时结束等待。
  }

  return (
    <Example
      steps="先观察 3 秒，再查询任务 A。对照两次调用的完成和发起时间，改为 1 秒轮询并查询任务 B。暂停片刻后切回 2 秒。"
      expected="首次查询前没有轮询。每轮结束后再等待指定时间，新一轮沿用最后查询的任务。暂停时已发出的调用仍会完成，恢复后按所选间隔继续。"
    >
      <div className="actions">
        {/* 选中服务之后，自动轮询会一直使用该参数，直到下次手动选择。 */}
        {['任务 A', '任务 B'].map((task) => (
          <button type="button" key={task} disabled={demo.running} onClick={() => selectTask(task)}>
            查询{task}
          </button>
        ))}
      </div>
      <div className="actions">
        {/* 间隔设为零会撤销下一次计时，恢复正数后从头等待。 */}
        {[1000, 2000, 0].map((ms) => (
          <button
            type="button"
            className="secondary"
            key={ms}
            disabled={interval === ms}
            onClick={() => setIntervalMs(ms)}
          >
            {ms ? `间隔 ${ms / 1000} 秒` : '暂停轮询'}
          </button>
        ))}
      </div>
      <p>
        当前配置为 <code>pollingInterval = {interval}</code> 毫秒。
      </p>
      <RefreshTrace request={request} demo={demo} />
    </Example>
  );
}
