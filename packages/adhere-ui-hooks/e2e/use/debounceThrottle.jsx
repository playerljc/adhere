/**
 * @file 把三组快速输入先合并成三次候选请求，再限制实际请求频率。
 */
import React from 'react';

import Hooks from '../../src';
import ScheduleDemo, { useScheduleDemo } from './scheduleDemo';
import { Example } from './shared';

export default function DebounceThrottle() {
  const demo = useScheduleDemo(); // 本地服务只记录实际请求的时间，并返回传入的字母。
  // 第二个参数传 undefined，挂载时不请求，由按钮逐次调用 reload。
  const request = Hooks.use(demo.service, undefined, {
    debounceWait: 250, // 每组两次触发相隔 100 ms，先保留 B、D、F。
    throttleWait: 1300, // B 先执行。D 在节流窗口内等待，随后被 F 替换。
  });

  return (
    <Example
      steps="连续触发 6 次。A、B 为一组，500 ms 后开始 C、D，1000 ms 后开始 E、F。"
      expected="约 350 ms 时请求 B，约 1650 ms 时请求 F。A、C、E 被防抖取消，D 被节流取消，共 4 个 AbortError。"
    >
      <ScheduleDemo
        demo={demo}
        request={request}
        times={[0, 100, 500, 600, 1000, 1100]}
        pause={1700}
      />
    </Example>
  );
}
