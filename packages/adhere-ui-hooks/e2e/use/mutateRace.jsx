/**
 * @file 请求发出后再调用 mutate。旧响应仍能返回给发起方，但不能覆盖新数据。
 */
import React, { useLayoutEffect, useState } from 'react';

import Hooks from '../../src';
import { Example, respond } from './shared';

const cacheKey = 'hooks-use:mutate-race:title'; // 重新挂载时用相同键检查最终缓存。

function Title({ remount }) {
  const [waiting, setWaiting] = useState(false); // 单独跟踪旧 Promise，避免依赖 mutate 后已重置的 isPending。
  const [result, setResult] = useState('尚未发出旧请求'); // 单独展示旧调用的返回值。
  const { data, isPending, reload, mutate } = Hooks.use(
    (title) => respond(title, 1500), // 让旧值延迟返回，留出观察新值的时间。
    ['初始标题'], // 无缓存时加载初始值。
    { cacheKey, staleTime: -1 }, // 重新挂载时优先读取上次写入的缓存。
  );

  async function edit() {
    setWaiting(true); // 防止同时开启多组操作。
    setResult('等待旧响应…');
    const pending = reload('服务端旧标题'); // 第一步，先实际发出旧请求，保留它的 Promise。
    mutate('本地新标题'); // 第二步，不等旧请求返回就写入最新编辑内容。
    try {
      setResult(await pending); // 第三步，原调用者仍可拿到旧结果，但不再把它写回 data。
    } finally {
      setWaiting(false); // 允许重新挂载，检查内置缓存中的最终值。
    }
  }

  return (
    <div>
      <div className="actions">
        <button type="button" disabled={isPending || waiting} onClick={edit}>
          发出旧请求并立即修改
        </button>
        <button
          type="button"
          className="secondary"
          disabled={isPending || waiting}
          onClick={remount}
        >
          重新挂载
        </button>
      </div>
      <output aria-live="polite">当前 data · {data ?? '加载中…'}</output>
      <output aria-live="polite">旧 Promise · {result}</output>
    </div>
  );
}

export default function MutateRace() {
  const [version, setVersion] = useState(0); // 更换 React key，重新从缓存获取标题。
  useLayoutEffect(() => () => Hooks.clearCache(cacheKey), []); // 在下一次演示读取缓存前清除旧标题。

  return (
    <Example
      steps="等初始标题出现，点击发出旧请求并立即修改。等待 1.5 秒，对比两行结果，再重新挂载。"
      expected="第一行立即变为本地新标题。第二行稍后收到服务端旧标题，第一行仍保留新标题。重挂载后读到的也是新标题。"
    >
      <Title key={version} remount={() => setVersion((v) => v + 1)} />
    </Example>
  );
}
