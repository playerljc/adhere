/**
 * @file 重试示例共用的观察工具。只统计服务函数真正执行的次数和时间，不在这里实现重试。
 */
import React, { useRef, useState } from 'react';

import { RequestState } from './shared';

export function useRetryTrace() {
  const attempts = useRef(0); // 使用引用立即取到新序号，避免异步状态提交影响下一次计数。
  const started = useRef(0); // 每轮的时间原点是第一次真正调用服务的时刻。
  const [entries, setEntries] = useState([]); // 记录不触发请求，只驱动日志渲染。
  const [result, setResult] = useState('尚未发起手动请求');
  const [running, setRunning] = useState(false); // 兼容省略 manual 和默认参数的旧调用，独立记录本轮是否仍在等待。

  function attempt() {
    const now = performance.now(); // 单调时钟不受用户修改系统时间的影响。
    if (!attempts.current) started.current = now;
    attempts.current += 1;
    const number = attempts.current;
    const elapsed = Math.round(now - started.current);
    // 无限重试时只保留最近八条记录，序号仍表示本轮实际尝试次数。
    setEntries((prev) => [...prev.slice(-7), { number, elapsed }]);
    return number;
  }

  // 重试由 Hooks.use 控制。这里始终只调用一次传入的 reset 或 reload。
  async function submit(request, ...args) {
    attempts.current = 0; // 新的手动操作从第一次尝试重新计数。
    setEntries([]);
    setRunning(true);
    setResult('正在等待整个 Promise');
    try {
      const value = await request(...args); // 中途失败不会提前进入 catch。
      setResult('Promise 成功 · ' + value);
    } catch (error) {
      setResult(
        error.name === 'AbortError' ? '已取消 · AbortError' : 'Promise 拒绝 · ' + error.message,
      );
    } finally {
      setRunning(false); // 成功、耗尽或取消后才能开始下一轮演示。
    }
  }

  return { attempt, entries, running, result, submit };
}

// 挂载请求没有手动调用者，在这种示例中省略 Promise 提示。
export function RetryTrace({ trace, request, automatic = false }) {
  return (
    <>
      <RequestState request={request} />
      {!automatic && <p role="status">{trace.result}</p>}
      <ol className="log" aria-label="每次尝试的时间">
        {trace.entries.map(({ number, elapsed }) => (
          <li key={number}>
            第 {number} 次尝试 · 距首次调用 {elapsed} 毫秒
          </li>
        ))}
      </ol>
    </>
  );
}
