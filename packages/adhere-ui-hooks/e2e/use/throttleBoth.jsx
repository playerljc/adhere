/**
 * @file 节流窗口开始时立即反馈，窗口结束时补发最新一次调用。
 */
import React from 'react';

import Hooks from '../../src';
import ScheduleDemo, { useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function ThrottleBoth() {
  const demo = useScheduleDemo(); // 本地服务只记录实际请求的时间，并返回传入的字母。
  // 第二个参数传 undefined，挂载时不请求，由按钮逐次调用 reload。
  const request = Hooks.use(demo.service, undefined, {
    throttleWait: 600, // 最多等待一个 600 ms 的窗口。
    throttleLeading: true, // 默认开启，首次调用立即执行。
    throttleTrailing: true, // 默认开启，窗口内有后续调用才补发末次。
  });

  return (
    <Example
      steps="连续触发 4 次，记录首尾两次的请求时间。再单独触发 1 次作对照。"
      expected="A 立即请求，D 在约 600 ms 时请求，B、C 收到 AbortError。单次触发只请求 A 一次。"
    >
      <ScheduleDemo demo={demo} request={request} />
    </Example>
  );
}
