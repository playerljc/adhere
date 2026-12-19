/**
 * @file 用 cancel 暂停轮询和聚焦刷新，保持配置不变。手动调用 reload 后观察两种自动刷新恢复。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

export default function CancelAutoRefresh() {
  const demo = useRefreshService(); // 保留真实服务记录，取消时不会人为清空或停止日志。
  const [message, setMessage] = useState('等待首次查询');
  const request = Hooks.use(demo.service, ['线路 A'], {
    manual: true, // 没有首次提交前，等待超过轮询间隔或重新聚焦都不会查询。
    pollingInterval: 4000, // 每轮结束后等待四秒钟。
    refreshOnWindowFocus: true, // 切回标签页可提前刷新。
    focusTimespan: 1000, // 同一秒内的可见性变化和聚焦只刷新一次。
  });

  async function start() {
    setMessage('手动查询中');
    try {
      await request.reload('线路 A'); // 重新提供查询参数，让后续静默刷新有参数可用。
      setMessage('已完成手动查询');
    } catch (error) {
      // 用户也可能在手动查询的半秒钟内立即取消。
      setMessage(error.name === 'AbortError' ? '手动查询已取消 · AbortError' : error.message);
    }
  }

  return (
    <Example
      steps="启动查询，等一次轮询后暂停。切换标签页后返回，再等待 5 秒。重新启动查询，切走后再返回。"
      expected="暂停后轮询和聚焦都不再发请求。若暂停时服务已发出，仍会留下完成记录，页面结果保持原值。重新查询会恢复两种自动刷新。"
    >
      <div className="actions">
        <button type="button" disabled={demo.running} onClick={start}>
          启动查询
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            request.cancel(); // 空闲时也能暂停下一轮，不需要动态修改配置。
            setMessage('已暂停自动刷新');
          }}
        >
          暂停自动刷新
        </button>
      </div>
      <p role="status">{message}</p>
      <RefreshTrace request={request} demo={demo} />
    </Example>
  );
}
