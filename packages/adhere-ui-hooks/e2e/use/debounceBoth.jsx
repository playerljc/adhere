/**
 * @file 输入时立即预览，停止输入后再请求最后的内容。
 */
import React from 'react';

import Hooks from '../../src';
import ScheduleDemo, { useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function DebounceBoth() {
  const demo = useScheduleDemo(); // 本地服务只记录实际请求的时间，并返回传入的字母。
  // 第二个参数传 undefined，挂载时不请求，由按钮逐次调用 reload。
  const request = Hooks.use(demo.service, undefined, {
    debounceWait: 600, // 从最后一次触发开始计算等待时间。
    debounceLeading: true, // 第一次输入立即预览。
    debounceTrailing: true, // 期间有新输入才在末尾补发一次。
  });

  return (
    <Example
      steps="连续触发 4 次，等结果从 A 变为 D 后，再单独触发 1 次。"
      expected="连续触发时 A 立即请求，D 在约 900 ms 请求，B、C 收到 AbortError。单次触发时仅请求 A 一次。"
    >
      <ScheduleDemo demo={demo} request={request} />
    </Example>
  );
}
