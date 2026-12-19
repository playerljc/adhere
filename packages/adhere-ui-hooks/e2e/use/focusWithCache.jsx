/**
 * @file 聚焦时检查内置缓存，新鲜期内复用现有结果，手动 reload 仍然请求。
 * 缓存键只属于当前演示实例，切换示例时一并清理。
 */
import React, { useEffect, useId } from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

const resource = '账户余额'; // 查询和手动刷新均指向同一个资源。

export default function FocusWithCache() {
  const cacheKey = `focus-balance-${useId()}`; // 不与页面内其他实例共享。
  const demo = useRefreshService();
  const request = Hooks.use(demo.service, [resource], {
    cacheKey, // 启用该资源的内置缓存。
    cacheTime: 60000, // 成功记录保留一分钟。
    staleTime: 10000, // 成功写入后的十秒内直接使用缓存。
    refreshOnWindowFocus: true, // 页面重新可见或聚焦时检查缓存。
    focusTimespan: 1000, // 单独限制聚焦频率，便于排除频繁切换的干扰。
  });

  useEffect(() => () => Hooks.clearCache(cacheKey), [cacheKey]); // 卸载时只清理本例的记录和过期计时器。

  function reload() {
    request.reload(resource).catch(() => {}); // 手动调用绕过新鲜度检查，卸载取消时结束等待。
  }

  return (
    <Example
      steps="等首次成功，切走 2 秒再回来。点击手动刷新，再从这次成功开始等 11 秒，切换标签页并返回。"
      expected="第一次返回时缓存仍新鲜，服务次数不变。手动刷新立即请求并更新写入时间。新记录超过 10 秒后再聚焦才会再次请求。"
    >
      <div className="actions">
        <button type="button" onClick={reload} disabled={demo.running}>
          手动刷新余额
        </button>
      </div>
      <RefreshTrace request={request} demo={demo} />
    </Example>
  );
}
