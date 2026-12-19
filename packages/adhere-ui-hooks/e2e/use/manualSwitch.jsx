/**
 * @file 根据查询条件是否就绪动态设置 manual。放行首次请求，观察后续切换开关会不会重复查询。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { Example, RequestState, respond } from './shared';

export default function ManualSwitch() {
  const [ready, setReady] = useState(false); // 模拟进入页面时还需要等待用户选定部门。
  const [department, setDepartment] = useState('研发部');
  const [calls, setCalls] = useState(0);

  function load(name) {
    setCalls((n) => n + 1); // 只统计实际进入服务函数的次数。
    return respond(name + ' · 本月考勤');
  }

  const request = Hooks.use(load, [department], {
    manual: !ready, // 尚未执行过请求时，首次变成 false 会使用当时最新的默认参数。
  });

  return (
    <Example
      steps="选择部门后勾选条件已就绪。请求完成后取消勾选，换个部门再勾选，最后点击手动查询。"
      expected="首次勾选自动查询所选部门。已有请求记录后再次切换开关不会重发，手动查询才会提交新的部门。"
    >
      <div className="actions">
        <label>
          部门
          <select value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option>研发部</option>
            <option>财务部</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} />
          条件已就绪
        </label>
        {/* manual 控制首次自动执行的时机，手动操作始终可以明确传参。 */}
        <button
          type="button"
          disabled={request.isPending}
          onClick={() => request.reload(department)}
        >
          手动查询
        </button>
      </div>
      <p>
        当前 manual 为 {String(!ready)} · 实际请求 {calls} 次
      </p>
      <RequestState request={request} />
    </Example>
  );
}
