/**
 * @file 主动取消防抖队列中尚未执行的调用。记录调用方收到的拒绝和真正调用服务的次数。
 */
import React from 'react';

import Hooks from '../../src';
import { ScheduleResults, useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function CancelDebounce() {
  const demo = useScheduleDemo(); // 复用时间表，实际开始请求时才记录请求时间。
  const { reload, cancel } = Hooks.use(demo.service, undefined, {
    manual: true,
    debounceWait: 3000, // 留出 3 秒，方便在调用真正发出之前撤销。
  });

  return (
    <Example
      steps="提交搜索，3 秒内点击取消排队。再次提交，这次等待 3 秒。"
      expected="第一轮立即显示 AbortError，没有请求时间。第二轮正常发出 1 次请求，返回 A。每轮独立计数。"
    >
      <div className="actions">
        {/* 这里只提交一次，排除后续输入替换旧调用的情况。 */}
        <button type="button" disabled={demo.busy} onClick={() => demo.play(reload, [0], 0)}>
          提交搜索
        </button>
        {/* 排队时尚未进入加载状态，依据 Promise 是否仍在等待决定是否允许取消。 */}
        <button type="button" className="secondary" disabled={!demo.busy} onClick={cancel}>
          取消排队
        </button>
      </div>
      <ScheduleResults rows={demo.rows} />
    </Example>
  );
}
