/**
 * @file 用 getCache 和 setCache 接管一个示例内的 Map。只在业务存储中读写及删除记录。
 */
import React, { useEffect, useState } from 'react';

import Hooks from '../../src';
import CachePanel, { useCacheDemo } from './cachePanel';
import { Example } from './shared';

const product = '台灯'; // 模拟请求的第一个参数。
const keyFor = (name) => `hooks-use:custom:${name}`; // 自定义存储与 Hook 选用同一资源标识。
const cacheKey = keyFor(product);

function Product({ load, records, report }) {
  const request = Hooks.use(load, [product], {
    cacheKey, // 仍需提供 cacheKey，配对的读写函数才会生效。
    cacheTime: 0, // 只控制内置记录的回收，无法移除业务 Map 中的数据。
    staleTime: -1, // 返回已有记录时允许直接复用。
    getCache(params) {
      const entry = records.get(keyFor(params[0])); // 按本次请求的参数数组查找。
      report(`getCache(${JSON.stringify(params)}) · ${entry ? '命中' : '未命中'}`);
      return entry; // 命中时返回完整记录，未命中返回 undefined。
    },
    setCache(entry) {
      const { data, params, time } = entry; // data 是成功值，params 为请求参数，time 是写入时间戳。
      records.set(keyFor(params[0]), entry); // 保存完整记录以便后续判断新鲜度。
      report(`setCache · 第 ${data.count} 次请求，写入时间 ${time}`);
    },
  });

  return (
    <div>
      <CachePanel request={request} />
      <div className="actions">
        {/* 手动请求跳过 getCache，成功时仍会调用 setCache。 */}
        <button type="button" disabled={request.isPending} onClick={() => request.reload(product)}>
          请求并写入
        </button>
      </div>
    </div>
  );
}

export default function CacheCustom() {
  const [records] = useState(() => new Map()); // 业务存储跨商品组件挂载保留，退出示例时释放。
  const [logs, setLogs] = useState([]); // 记录访问顺序，比对自定义读取和实际请求次数。
  const { load, calls, busy, version, remount } = useCacheDemo(cacheKey);
  useEffect(() => () => records.clear(), [records]); // 自定义存储的清理责任由业务方承担。

  function report(message) {
    setLogs((prev) => [...prev.slice(-5), message]); // 仅保留最近六次操作，按先后顺序显示。
  }

  function clearBuiltIn() {
    Hooks.clearCache(cacheKey); // 不会调用 Map.delete，也不会触发重新请求。
    report('已清理同键内置缓存，业务 Map 未变');
  }

  function clearCustom() {
    records.delete(cacheKey); // 真正移除自定义记录，当前组件仍保留原显示。
    report('已删除业务 Map 记录，重新挂载时将未命中');
  }

  return (
    <Example
      steps="等首次写入后重新挂载。再分别清理内置缓存、删除业务记录，每次操作后都重新挂载，查看下方读写日志。"
      expected="即使 cacheTime 为 0，清理内置缓存后自定义读取仍命中。只有删除业务记录后重挂载才会重新请求。手动请求也会写入 Map。"
    >
      <div className="actions">
        <button type="button" disabled={busy} onClick={remount}>
          重新挂载
        </button>
        <button type="button" className="secondary" disabled={busy} onClick={clearBuiltIn}>
          清理同键内置缓存
        </button>
        <button type="button" className="secondary" disabled={busy} onClick={clearCustom}>
          删除业务记录
        </button>
      </div>
      <p>
        实际请求总数 {calls} · 业务 Map 记录数 {records.size}
      </p>
      <Product key={version} load={load} records={records} report={report} />
      <ol className="log">
        {logs.map((message, index) => (
          <li key={index}>{message}</li>
        ))}
      </ol>
    </Example>
  );
}
