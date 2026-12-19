/**
 * @file 用默认的尾部防抖合并连续搜索。后续输入会推迟执行时间。
 */
import React from 'react';

import Hooks from '../../src';
import ScheduleDemo, { useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function DebounceTrailing() {
  const demo = useScheduleDemo(); // 本地服务只记录实际请求的时间，并返回传入的字母。
  // 第二个参数传 undefined，挂载时不请求，由按钮逐次调用 reload。
  const request = Hooks.use(demo.service, undefined, {
    debounceWait: 600, // 默认 debounceLeading 为 false、debounceTrailing 为 true。
  });

  return (
    <Example
      steps="连续触发 4 次，每隔 100 ms 模拟输入一次。观察 D 的触发时间和请求时间。"
      expected="A、B、C 对应的 Promise 都以 AbortError 拒绝。D 触发后再等 600 ms，约在第 900 ms 发出唯一一次请求。"
    >
      <ScheduleDemo demo={demo} request={request} />
    </Example>
  );
}
