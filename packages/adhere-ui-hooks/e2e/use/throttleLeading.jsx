/**
 * @file 持续触发时，间隔达到节流时间后允许下一次调用立即执行。
 */
import React from 'react';

import Hooks from '../../src';
import ScheduleDemo, { useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function ThrottleLeading() {
  const demo = useScheduleDemo(); // 本地服务只记录实际请求的时间，并返回传入的字母。
  // 第二个参数传 undefined，挂载时不请求，由按钮逐次调用 reload。
  const request = Hooks.use(demo.service, undefined, {
    throttleWait: 500, // 两次实际请求至少相隔 500 ms。
    throttleLeading: true, // 允许窗口开始时立即请求。
    throttleTrailing: false, // 跳过窗口内的其余调用，不在末尾补发。
  });

  return (
    <Example
      steps="连续触发 5 次，每隔 200 ms 触发一次。留意 500 ms 后的第一次调用。"
      expected="A 在开始时请求，D 在约 600 ms 时请求。B、C、E 都收到 AbortError，无需等连续触发结束。"
    >
      <ScheduleDemo demo={demo} request={request} times={[0, 200, 400, 600, 800]} />
    </Example>
  );
}
