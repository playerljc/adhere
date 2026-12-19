/**
 * @file 直接传入一份完整资料，观察 mutate 写入当前组件和内置缓存的效果。
 */
import React, { useLayoutEffect, useState } from 'react';

import Hooks from '../../src';
import { Example, respond } from './shared';

const cacheKey = 'hooks-use:mutate-value:profile'; // 同一份用户资料使用固定键。

function Profile({ load, remount }) {
  const [name, setName] = useState('林溪'); // 输入框只保存待提交的姓名。
  const { data, isPending, mutate } = Hooks.use(load, [], {
    cacheKey, // 直接写入的数据同样会被放进此键的缓存。
    staleTime: -1, // 重新挂载时直接使用上次写入的资料。
  });

  function save() {
    const next = { id: data.id, name: name.trim() }; // 直接赋值会替换整个对象，要保留的字段需明确提供。
    mutate(next); // 同步替换本地结果，无需等待 Promise，也不会调用 load。
  }

  return (
    <div>
      <output aria-live="polite">
        {isPending ? '读取资料中…' : `用户 ${data.id} · ${data.name}`}
      </output>
      <div className="actions">
        <label>
          新姓名 <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <button type="button" disabled={isPending || !name.trim()} onClick={save}>
          写入完整资料
        </button>
        <button type="button" className="secondary" disabled={isPending} onClick={remount}>
          重新挂载
        </button>
      </div>
    </div>
  );
}

export default function MutateValue() {
  const [calls, setCalls] = useState(0); // 与子组件分开计数，以便对照重挂载前后的实际请求数。
  const [version, setVersion] = useState(0);
  useLayoutEffect(() => () => Hooks.clearCache(cacheKey), []); // 在下一次演示读取缓存前清除旧资料。

  function load() {
    setCalls((n) => n + 1); // 只有实际查询才增加次数。
    return respond({ id: 101, name: '陈雨' }); // 用固定返回值区分服务数据和手动写入值。
  }

  return (
    <Example
      steps="等待初始资料出现，填入新姓名并写入完整资料。再点击重新挂载。"
      expected="姓名立即变化，用户编号仍是 101。写入和重新挂载都不增加请求次数。这里只修改本地数据，不会保存到服务端。"
    >
      <Profile key={version} load={load} remount={() => setVersion((v) => v + 1)} />
      <p>实际请求总数 {calls}</p>
    </Example>
  );
}
