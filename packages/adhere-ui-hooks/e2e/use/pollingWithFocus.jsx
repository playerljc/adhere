/**
 * @file 同时启用聚焦刷新和前台轮询，比较短暂离开与错过轮询后的恢复过程。
 */
import React from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

export default function PollingWithFocus() {
  const demo = useRefreshService(); // 两个刷新入口共用同一个服务和调用记录。
  const request = Hooks.use(demo.service, ['订单进度'], {
    pollingInterval: 8000, // 每轮结束后重新等待八秒。
    pollingWhenHidden: false, // 隐藏时如果轮询到期，等恢复可见后再补发。
    refreshOnWindowFocus: true, // 短暂离开后也能通过聚焦提前刷新。
    focusTimespan: 3000, // 避免恢复可见和窗口聚焦连续触发重复刷新。
  });

  return (
    <Example
      steps="等首次成功，切到其他标签页 2 秒后返回，观察提前刷新的记录。等这次完成后再切走 10 秒，返回并留在当前页面。"
      expected="短暂离开后聚焦会提前刷新。长时间离开错过轮询后，返回只补发一次。无论哪条路径发起请求，都从本轮完成后重新计时 8 秒。"
    >
      {/* 比较相邻记录即可核对是否在同一次返回时重复调用。 */}
      <RefreshTrace request={request} demo={demo} />
    </Example>
  );
}
