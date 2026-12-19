/**
 * @file 比较页面隐藏时暂停轮询和允许后台轮询两种策略。
 * 日志取自服务实际发起时的 document.hidden，方便切回页面后核对。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

export default function PollingWhenHidden() {
  const [allowHidden, setAllowHidden] = useState(false); // 初始策略为仅在页面可见时轮询。
  const demo = useRefreshService();
  const request = Hooks.use(demo.service, ['库存'], {
    pollingInterval: 2000, // 每轮完成两秒后再检查页面状态。
    pollingWhenHidden: allowHidden, // 切换配置即可调整后台策略。
    refreshOnWindowFocus: false, // 关闭独立的聚焦刷新，便于观察轮询补发。
  });

  return (
    <Example
      steps="等首次成功，切到另一个标签页 7 秒后再回来。然后勾选允许后台轮询，再切走 7 秒，对照记录中的前台和后台标记。"
      expected="未勾选时隐藏期间没有新请求，错过轮询后恢复可见只补发一次。勾选后可在后台请求，实际频率仍受浏览器的后台定时器限制。"
    >
      <div className="actions">
        <label>
          <input
            type="checkbox"
            checked={allowHidden}
            onChange={(event) => setAllowHidden(event.target.checked)}
          />
          允许后台轮询
        </label>
      </div>
      {/* 区分标签页隐藏和单纯失去焦点，后者不一定会改变页面可见性。 */}
      <p>请切换浏览器标签页。仅点击另一个窗口时，当前页面可能仍然可见。</p>
      <RefreshTrace request={request} demo={demo} />
    </Example>
  );
}
