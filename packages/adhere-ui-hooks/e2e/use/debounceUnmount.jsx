/**
 * @file 在防抖等待期内卸载发起请求的组件，通过父组件查看各次调用的取消结果。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { ScheduleResults, useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

// 只有这个子组件持有 Hooks.use，子组件卸载时调度器会取消尚未执行的调用。
function SearchButton({ demo, unmount }) {
  const { reload } = Hooks.use(demo.service, undefined, {
    debounceWait: 600, // 停止触发 600 ms 后才会真正调用服务。
  });

  function searchAndLeave() {
    demo.play(reload, [0, 0, 0], 0); // 同步调用三次，B 替换 A，C 替换 B。
    unmount(); // 立刻移除子组件，最后排队的 C 也会收到 AbortError。
  }

  return (
    <button type="button" disabled={demo.busy} onClick={searchAndLeave}>
      连续触发 3 次后立即卸载
    </button>
  );
}

export default function DebounceUnmount() {
  const [visible, setVisible] = useState(true); // 通过条件渲染控制子组件的挂载与卸载。
  const demo = useScheduleDemo(); // 父组件捕获每次 reload 的结果，子组件卸载后仍能展示。

  return (
    <Example
      steps="点击按钮连续触发并卸载子组件。等待 600 ms 后查看结果，也可重新挂载再试。"
      expected="A、B 被新的调用替换，C 在卸载时取消。3 次都收到 AbortError，实际请求始终为 0 次。"
    >
      <div className="actions">
        {visible ? (
          <SearchButton demo={demo} unmount={() => setVisible(false)} />
        ) : (
          <button
            type="button"
            className="secondary"
            disabled={demo.busy}
            onClick={() => setVisible(true)}
          >
            重新挂载子组件
          </button>
        )}
      </div>
      <output>{visible ? '子组件已挂载' : '子组件已卸载'}</output>
      <ScheduleResults rows={demo.rows} />
    </Example>
  );
}
