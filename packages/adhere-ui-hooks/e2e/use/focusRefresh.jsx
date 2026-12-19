/**
 * @file 首次手动查询后，窗口重新聚焦时沿用最近一次提交的参数。
 * 只响应浏览器真实的聚焦和可见性变化，输入框本身不会发起查询。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

export default function FocusRefresh() {
  const [city, setCity] = useState('北京'); // 输入框中的草稿可以与最近提交的参数不同。
  const demo = useRefreshService(); // 服务把实际收到的城市名写入日志。
  const request = Hooks.use(demo.service, undefined, {
    refreshOnWindowFocus: true, // 同时省略默认参数与 manual 时，必须先手动请求才能自动刷新。
    focusTimespan: 1000, // 合并切回页面时短时间内到达的多个事件。
  });

  function search() {
    // 显式提交时才记住新城市。组件卸载产生的取消由当前点击处理。
    request.reload(city.trim()).catch(() => {});
  }

  return (
    <Example
      steps="先切换标签页再回来，然后查询北京。把输入框改成上海，先不查询，切走 2 秒再回来。最后查询上海并重复切换。"
      expected="首次查询前切回页面没有请求。只改输入框时仍刷新北京，提交上海后再聚焦才刷新上海。后台调用期间保留原结果，isPending 保持 false。"
    >
      <div className="actions">
        <label>
          城市 <input value={city} onChange={(event) => setCity(event.target.value)} />
        </label>
        {/* 无默认参数时 isPending 初值为 true，用实际服务状态控制首次点击。 */}
        <button type="button" disabled={demo.running || !city.trim()} onClick={search}>
          查询
        </button>
      </div>
      <RefreshTrace request={request} demo={demo} />
    </Example>
  );
}
