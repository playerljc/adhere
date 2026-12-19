/**
 * @file 只在节流窗口结束时处理最新参数，适合汇总短时间内的多次变化。
 */
import React from 'react';

import Hooks from '../../src';
import ScheduleDemo, { useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function ThrottleTrailing() {
  const demo = useScheduleDemo(); // 本地服务只记录实际请求的时间，并返回传入的字母。
  // 第二个参数传 undefined，挂载时不请求，由按钮逐次调用 reload。
  const request = Hooks.use(demo.service, undefined, {
    throttleWait: 600, // 从第一条调用开始计时，连续触发不会无限延后请求。
    throttleLeading: false, // 窗口开始时先等待。
    throttleTrailing: true, // 窗口结束时只执行最新的一次调用。
  });

  return (
    <Example
      steps="连续触发 4 次，比较 D 的请求时间和首次触发时间。再单独触发 1 次。"
      expected="A、B、C 收到 AbortError。D 在约 600 ms 时请求。单独触发 A 也要等待约 600 ms。"
    >
      <ScheduleDemo demo={demo} request={request} />
    </Example>
  );
}
