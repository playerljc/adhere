/**
 * @file 用 focusTimespan 限制连续切换窗口引起的刷新。
 * 观察发起时间，区分聚焦间隔和服务耗时。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

export default function FocusTimespan() {
  const [span, setSpan] = useState(8000); // 先用较长的八秒窗口，方便重复切换。
  const demo = useRefreshService(); // 每次真正执行服务都会新增一条记录。
  const request = Hooks.use(demo.service, ['消息列表'], {
    refreshOnWindowFocus: true, // 挂载时查询一次，此后在页面重新聚焦时检查刷新条件。
    focusTimespan: span, // 单位为毫秒，从上一次获准聚焦刷新时开始计算。
  });

  return (
    <Example
      steps="等首条记录出现，切换标签页再回来。等这次请求完成，在 8 秒内再次切走并返回。超过 8 秒再切换一次，也可改用 2 秒间隔重复操作。"
      expected="首次聚焦会刷新，间隔内再次聚焦不会增加调用次数。时间到了也不会自动补发，需再次聚焦。切换间隔会重新绑定监听器并重新计时。"
    >
      <div className="actions">
        {/* 修改选项后使用新的时间窗口，不主动触发请求。 */}
        {[8000, 2000].map((ms) => (
          <button type="button" key={ms} disabled={span === ms} onClick={() => setSpan(ms)}>
            间隔 {ms / 1000} 秒
          </button>
        ))}
      </div>
      <p>
        当前配置为 <code>focusTimespan = {span}</code> 毫秒。
      </p>
      <RefreshTrace request={request} demo={demo} />
    </Example>
  );
}
