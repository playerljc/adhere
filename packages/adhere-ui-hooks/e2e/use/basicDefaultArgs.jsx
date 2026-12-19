/**
 * @file 挂载时传入多个默认参数。修改表单后，显式提交新参数才会重新查询。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { Example, RequestState, respond } from './shared';

// 数组的每一项都对应一个位置参数，顺序要和服务签名一致。
function findBooks(category, page) {
  return respond(category + ' · 第 ' + page + ' 页');
}

export default function BasicDefaultArgs() {
  const [category, setCategory] = useState('历史');
  const [page, setPage] = useState(1);
  const request = Hooks.use(findBooks, [category, page]); // 挂载时相当于 findBooks('历史', 1)。

  return (
    <Example
      steps="选择其他分类或页码，先观察数据，再点击查询。"
      expected="更改输入只会重渲染。点击查询后，reload 接收本次传入的分类和页码。"
    >
      <div className="actions">
        <label>
          分类{' '}
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>历史</option>
            <option>科学</option>
            <option>艺术</option>
          </select>
        </label>
        <label>
          页码{' '}
          <select value={page} onChange={(e) => setPage(Number(e.target.value))}>
            {[1, 2, 3].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        {/* 这里不会沿用首次参数，必须把当前表单值传给 reload。 */}
        <button type="button" onClick={() => request.reload(category, page)}>
          查询
        </button>
      </div>
      <RequestState request={request} />
    </Example>
  );
}
