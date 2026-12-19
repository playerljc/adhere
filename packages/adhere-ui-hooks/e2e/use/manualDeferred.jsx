/**
 * @file 配置 manual 为 true，让用户确认查询条件后再手动提交，即使已经提供了默认参数。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { Example, RequestState, respond } from './shared';

export default function ManualDeferred() {
  const [calls, setCalls] = useState(0); // 只在服务真正执行时计数，修改表单不计入请求。
  const [city, setCity] = useState('南京'); // 默认参数与当前表单故意使用不同的城市。

  function query(name) {
    setCalls((n) => n + 1);
    return respond(name + ' · 今日有票', 1000);
  }

  const request = Hooks.use(query, ['上海'], {
    manual: true, // 挂载时跳过 query('上海')，初始 isPending 为 false。
  });
  const { reset, reload, isPending } = request;

  return (
    <Example
      steps="观察初始请求次数，点击查询车票，再切换城市并点击刷新车票。"
      expected="挂载和切换城市都不发请求。两个按钮各请求一次，查询使用当前选择的城市。刷新等待时保留上一次的结果。"
    >
      <div className="actions">
        <label>
          城市
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option>南京</option>
            <option>杭州</option>
            <option>上海</option>
          </select>
        </label>
        {/* 手动操作使用本次的实际参数，不能依赖默认参数自动补齐。 */}
        <button type="button" disabled={isPending} onClick={() => reset(city)}>
          查询车票
        </button>
        <button type="button" disabled={isPending} onClick={() => reload(city)}>
          刷新车票
        </button>
      </div>
      <p>默认参数为上海 · 实际请求 {calls} 次</p>
      <RequestState request={request} />
    </Example>
  );
}
