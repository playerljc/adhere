/**
 * @file 持续输入时限制防抖等待时间，避免一直等不到结果。
 */
import React from 'react';

import Hooks from '../../src';
import ScheduleDemo, { useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function DebounceMaxWait() {
  const demo = useScheduleDemo(); // 本地服务只记录实际请求的时间，并返回传入的字母。
  // 第二个参数传 undefined，挂载时不请求，由按钮逐次调用 reload。
  const request = Hooks.use(demo.service, undefined, {
    debounceWait: 550, // 连续触发的间隔只有 200 ms，正常情况下要等输入停止才会请求。
    debounceMaxWait: 900, // 即便持续输入，到达上限也会先处理最新参数。
  });

  return (
    <Example
      steps="连续触发 7 次，每隔 200 ms 传入一个新参数。观察输入尚未结束时发出的请求。"
      expected="约 900 ms 时先请求 E，G 在约 1750 ms 时请求。其余 5 次收到 AbortError，最终 data 为 G。"
    >
      <ScheduleDemo demo={demo} request={request} times={[0, 200, 400, 600, 800, 1000, 1200]} />
    </Example>
  );
}
