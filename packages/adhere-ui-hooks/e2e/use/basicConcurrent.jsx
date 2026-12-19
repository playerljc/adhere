/**
 * @file 并发手动请求。模拟慢查询先发、快查询后发，核对两个 Promise 和最终页面结果。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { Example, RequestState, respond } from './shared';

export default function BasicConcurrent() {
  const request = Hooks.use(respond); // 未开启防抖或节流，每次 reload 都会执行。
  const [events, setEvents] = useState([]);
  const [running, setRunning] = useState(false); // 跟踪两次调用，不等同于最新请求的 isPending。

  async function race() {
    setRunning(true);
    setEvents([]);
    // 给每个调用独立记录返回值。先完成的 B 会先进入列表。
    const log = (value) => setEvents((prev) => [...prev, value + ' 已返回']);
    const first = request.reload('A · 较早发出的慢请求', 1600).then(log);
    const second = request.reload('B · 后发的快请求', 400).then(log);
    await Promise.all([first, second]); // 两个服务都能成功，不会因顺序颠倒而悬挂。
    setRunning(false);
  }

  return (
    <Example
      steps="同时发起 A 和 B，比较返回顺序和页面最终值。"
      expected="B 在 400 毫秒后更新页面。A 在 1.6 秒后仍返回自己的结果，但不会覆盖 B。"
    >
      <button type="button" disabled={running} onClick={race}>
        同时发起 A 和 B
      </button>
      <RequestState request={request} />
      <ol className="log" aria-live="polite">
        {events.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </Example>
  );
}
