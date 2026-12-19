/**
 * @file 首次立即提交，连续点击期间不再提交，停下后才能开始下一轮。
 */
import React from 'react';

import Hooks from '../../src';
import ScheduleDemo, { useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function DebounceLeading() {
  const demo = useScheduleDemo(); // 本地服务只记录实际请求的时间，并返回传入的字母。
  // 第二个参数传 undefined，挂载时不请求，由按钮逐次调用 reload。
  const request = Hooks.use(demo.service, undefined, {
    debounceWait: 600, // 每次点击都会重新计算 600 ms 的静默期。
    debounceLeading: true, // 第一击立即请求。
    debounceTrailing: false, // 停止点击后不补发末次请求。
  });

  return (
    <Example
      steps="连续触发 4 次，观察 A 的请求时间。按钮恢复后再单独触发一次。"
      expected="第一轮只有 A 立即请求，B、C、D 都收到 AbortError。停止点击满 600 ms 后，下一轮又能立即请求。"
    >
      <ScheduleDemo demo={demo} request={request} />
    </Example>
  );
}
