/**
 * @file 把业务参数写进 cacheKey。切换分类时只读取当前分类的数据。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import CachePanel, { useCacheDemo } from './cachePanel';
import { Example } from './shared';

const categories = ['图书', '文具']; // 模拟会返回不同数据的两个查询条件。
const keyFor = (category) => `hooks-use:isolation:${category}`; // 参数不会自动追加到键上。
const keys = categories.map(keyFor); // 退出示例时清理两个分类的记录。

export default function CacheKeyIsolation() {
  const [category, setCategory] = useState(categories[0]); // 当前分类同时决定请求参数和缓存键。
  const { load, calls, busy } = useCacheDemo(keys); // 按分类分别给请求编号。
  const cacheKey = keyFor(category); // 普通状态变化不会更换 React 组件，只更换资源键。
  const request = Hooks.use(load, [category], {
    cacheKey, // 新键首次使用时会查询对应分类，旧键的记录仍然保留。
    staleTime: -1, // 切回已访问的分类时始终复用未清除的记录。
  });

  return (
    <Example
      steps="首次读取图书后切到文具，再切回图书。刷新图书，然后再切到文具。"
      expected="两个分类各自首次读取都发请求，切回已读分类时请求总数不变。刷新图书只增加图书的请求编号。"
    >
      <div className="actions">
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={category === name}
            disabled={busy || category === name}
            onClick={() => setCategory(name)}
          >
            切到{name}
          </button>
        ))}
        {/* 手动请求显式传入当前分类，防止把其他分类的数据写进当前键。 */}
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={() => request.reload(category)}
        >
          刷新{category}
        </button>
      </div>
      <p>
        当前键 <code>{cacheKey}</code> · 实际请求总数 {calls}
      </p>
      <CachePanel request={request} />
    </Example>
  );
}
