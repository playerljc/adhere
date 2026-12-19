/**
 * @file 缓存示例通用的模拟服务和结果面板。各示例单独配置 Hooks.use。
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

import Hooks from '../../src';
import { respond } from './shared';

// 在外层组件保留请求记录，内层更换 React key 重新挂载时仍能看到累计次数。
// cacheKeys 使用各示例在组件外定义的字符串或数组，避免普通渲染触发清理。
export function useCacheDemo(cacheKeys) {
  const counts = useRef(new Map()); // 按资源独立编号，便于比较清理前后的变化。
  const [calls, setCalls] = useState(0); // 统计真正调用服务的总次数，包括同键合并后的请求。
  const [pending, setPending] = useState(0); // 同时读取多条记录时，等待最后一条完成再开放按钮。
  const [version, setVersion] = useState(0); // 只用于重建子组件，不能拼进缓存键。

  // 顶栏“重新开始”时，先清理本例的键，再让新实例读取缓存。例内重挂载仅重建子组件。
  useLayoutEffect(() => () => Hooks.clearCache(cacheKeys), [cacheKeys]);

  async function load(name = '商品') {
    const count = (counts.current.get(name) ?? 0) + 1; // 缓存命中时不会执行这里。
    counts.current.set(name, count); // 固定这一轮的请求编号。
    setCalls((n) => n + 1); // 同键合并的自动请求只计一次。
    setPending((n) => n + 1); // 记录新发出的模拟请求。
    try {
      await respond(null, 1000); // 留出一秒钟，方便观察旧数据是否保留。
      return { name, count, time: Date.now() }; // 附带返回时刻，供时效示例展示经过的秒数。
    } finally {
      setPending((n) => n - 1); // 每次完成只减去自己的占用。
    }
  }

  function remount() {
    setVersion((v) => v + 1); // 更新 React key，模拟离开后再次打开同一份数据。
  }

  return { load, calls, busy: pending > 0, version, remount };
}

// 直接显示 Hook 的数据和请求状态，避免使用请求编号猜测是否正在加载。
export default function CachePanel({ request, title }) {
  const { data, isPending } = request; // 此组模拟请求只返回成功结果。
  return (
    <output aria-live="polite">
      {title && <b>{title} · </b>}
      {data ? `${data.name} · 第 ${data.count} 次请求` : '暂无数据'}
      {isPending && ' · 加载中…'}
    </output>
  );
}

// 仅用于有时间限制的示例。时钟只更新提示文字，不触发请求，也不决定缓存是否有效。
export function CacheAge({ time }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!time) return; // 首次加载还未成功时无须计时。
    const timer = setInterval(() => setNow(Date.now()), 200); // 刷新可见的秒数。
    return () => clearInterval(timer); // 数据变化或组件卸载时停止旧时钟。
  }, [time]);
  if (!time) return null;
  const seconds = Math.max(0, Math.floor((now - time) / 1000)); // 取整避免提前显示已满五秒。
  return <p>当前数据已返回 {seconds} 秒</p>;
}

// 清理示例统一使用始终新鲜的缓存。再次请求就表明该键的记录已被删除。
function CacheRow({ cacheKey, load }) {
  const name = cacheKey.split(':').pop(); // 取示例键末尾的资源名作为请求参数。
  const request = Hooks.use(load, [name], { cacheKey, staleTime: -1 });
  return <CachePanel request={request} />;
}

// 各行是独立的 Hook 实例，重挂载后会分别检查自己的缓存。
export function CacheRows({ keys, load }) {
  return keys.map((key) => <CacheRow key={key} cacheKey={key} load={load} />);
}
