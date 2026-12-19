/**
 * @file 轮询命中新鲜缓存后仍会继续计时，过了 staleTime 再请求服务。
 * 用实例内的自定义缓存统计读取次数，与服务日志对照观察。
 */
import React, { useId, useRef, useState } from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

const resource = '实时价格';

export default function PollingWithCache() {
  const cacheKey = `polling-price-${useId()}`; // 仅当前示例使用，避免共享其他页面的在途请求。
  const saved = useRef(null); // 外部记录随实例销毁，无需额外的过期计时器。
  const [reads, setReads] = useState(0); // 统计拿到已有记录的次数，包含检查后发现已过期的情况。
  const demo = useRefreshService();
  const request = Hooks.use(demo.service, [resource], {
    cacheKey, // 自定义读写接口也需要缓存键。
    pollingInterval: 1000, // 每轮结束后等待一秒再检查。
    pollingWhenHidden: false, // 仅在页面可见时观察计时。
    staleTime: 3500, // 写入后三秒半之内不再调用服务。
    getCache([name]) {
      if (saved.current?.params[0] !== name) return undefined; // 首次查询或资源不同则未命中。
      setReads((value) => value + 1); // 仅记录读取，不自行判断新鲜度。
      return saved.current; // 将原始写入时间交给 Hooks.use 判断。
    },
    setCache(record) {
      saved.current = record; // 保留完整的 data、params 和 time。
    },
  });

  function reload() {
    request.reload(resource).catch(() => {}); // 手动刷新跳过读取，成功后更新缓存写入时间。
  }

  return (
    <Example
      steps="保持页面可见，观察读取次数与服务次数至少 9 秒。再在一次成功后立刻点击手动刷新。"
      expected="每秒检查一次缓存。正常计时下，最初 3 次检查直接复用数据，第 4 次才请求服务。命中缓存后仍继续计时。手动刷新不增加读取次数，成功后重新计算新鲜期。"
    >
      <div className="actions">
        <button type="button" disabled={demo.running} onClick={reload}>
          手动刷新价格
        </button>
        <output>已读取缓存 {reads} 次</output>
      </div>
      <RefreshTrace request={request} demo={demo} />
    </Example>
  );
}
