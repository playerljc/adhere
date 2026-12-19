/**
 * @file 取消节流窗口末尾等待的请求。对照窗口开始时已经成功的请求，观察清理后能否立即重新执行。
 */
import React from 'react';

import Hooks from '../../src';
import { ScheduleResults, useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function CancelThrottle() {
  const demo = useScheduleDemo();
  const request = Hooks.use(demo.service, undefined, {
    manual: true,
    throttleWait: 3000, // 三秒窗口内先放行 A，B 留在队列中等待窗口结束。
    throttleLeading: true,
    throttleTrailing: true,
  });

  return (
    <Example
      steps="连续提交 A 和 B，在 3 秒内点击取消末次调用。立即再提交一轮，等到 B 正常返回。"
      expected="取消后保留已完成的 A，B 收到 AbortError。取消还会清掉原来的节流窗口，下一轮 A 立即执行，B 在约 3 秒后执行。"
    >
      <div className="actions">
        {/* 两个零表示同步提交两次，避免演示按钮额外引入时间间隔。 */}
        <button
          type="button"
          disabled={demo.busy}
          onClick={() => demo.play(request.reload, [0, 0], 0)}
        >
          连续提交 A 和 B
        </button>
        <button type="button" className="secondary" disabled={!demo.busy} onClick={request.cancel}>
          取消末次调用
        </button>
      </div>
      <output>当前 data · {request.data ?? 'null'}</output>
      <ScheduleResults rows={demo.rows} />
    </Example>
  );
}
