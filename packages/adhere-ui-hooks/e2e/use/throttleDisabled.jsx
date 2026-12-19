/**
 * @file 对比关闭节流两端和跳过节流两种设置。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import ScheduleDemo, { useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function ThrottleDisabled() {
  const [bypass, setBypass] = useState(false); // 用同一组输入对比两种等待时间。
  const demo = useScheduleDemo(); // 本地服务只记录实际请求的时间，并返回传入的字母。
  // 第二个参数传 undefined，挂载时不请求，由按钮逐次调用 reload。
  const request = Hooks.use(demo.service, undefined, {
    throttleWait: bypass ? 0 : 600, // 等待时间为 0 时直接跳过节流，忽略下面两个开关。
    throttleLeading: false, // 关闭首次执行。
    throttleTrailing: false, // 关闭末次执行，节流生效时所有调用都会被取消。
  });

  return (
    <Example
      steps="连续触发 4 次，再勾选「跳过节流」并重复操作。"
      expected="等待时间为 600 ms 时，4 次调用都收到 AbortError，实际请求为 0 次。设为 0 时，4 次全部执行，最终 data 为 D。"
    >
      {/* 等本轮结束后再切换，避免切换配置本身取消排队中的请求。 */}
      <label>
        <input
          type="checkbox"
          checked={bypass}
          disabled={demo.busy}
          onChange={(event) => setBypass(event.target.checked)}
        />
        跳过节流（throttleWait = 0）
      </label>
      <ScheduleDemo demo={demo} request={request} pause={bypass ? 0 : 100} />
    </Example>
  );
}
