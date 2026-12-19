/**
 * @file 本组示例的本地模拟服务和请求记录。
 * 每个组件实例独立记录服务调用。计时器只模拟服务耗时，轮询和聚焦均交给 Hooks.use。
 */
import React, { useEffect, useRef, useState } from 'react';

// 保留毫秒，方便对照发送时间、完成时间和两次重试之间的间隔。
function formatTime(timestamp) {
  const time = new Date(timestamp);
  return `${time.toLocaleTimeString('zh-CN', { hour12: false })}.${String(
    time.getMilliseconds(),
  ).padStart(3, '0')}`;
}

// 可以按调用序号制造故障，未指定规则时每次都成功。
export function useRefreshService(shouldFail = () => false) {
  const count = useRef(0); // 只累计本实例已完成的服务调用，包括失败和重试。
  const tasks = useRef(new Map()); // 用定时器编号定位尚未完成的模拟请求。
  const [running, setRunning] = useState(false); // 与 Hook 的 isPending 对照观察静默刷新。
  const [history, setHistory] = useState([]); // 保存最近几次调用，避免长时间轮询占用过多内存。

  useEffect(() => {
    const pending = tasks.current; // 捕获本次挂载对应的任务表。
    return () => {
      pending.forEach((reject, timer) => {
        clearTimeout(timer); // 卸载后不再写入日志或更新组件。
        reject(new DOMException('示例已卸载', 'AbortError')); // 让等待结果的调用正常退出。
      });
      pending.clear(); // 释放计时器和回调的引用。
    };
  }, []);

  function service(resource) {
    const start = Date.now(); // 记录真正进入服务的时间，命中缓存不会走到这里。
    const hidden = document.hidden; // 记录发送时的真实页面状态，切回标签页后仍可查看。
    setRunning(true); // 此时可观察后台请求是否改变了 isPending。
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        tasks.current.delete(timer); // 该请求已完成，卸载时不必再取消。
        setRunning(tasks.current.size > 0); // 其他请求未完成时仍显示执行中。
        count.current += 1; // 以完成序号标识结果版本。
        const id = count.current;
        const failed = shouldFail(id); // 按本次调用开始时的规则决定结果。
        const record = { id, resource, start, end: Date.now(), hidden, failed };
        setHistory((previous) => [record, ...previous].slice(0, 10)); // 最近的调用排在最上方。
        if (failed) {
          reject(new Error(`${resource} 模拟故障`)); // 交给 Hooks.use 决定是否重试。
        } else {
          resolve(record); // 只有成功结果才能成为新的展示数据。
        }
      }, 500); // 半秒延迟便于观察正在刷新时的界面。
      tasks.current.set(timer, reject); // 允许卸载时取消尚未完成的模拟响应。
    });
  }

  return { service, running, history }; // 示例直接把 service 传给 Hooks.use。
}

// 同时展示 Hook 状态和底层服务记录，便于区分缓存命中、请求失败和真正的数据更新。
export default function RefreshTrace({ request, demo }) {
  const { data, isPending, isValidate } = request;
  const { history, running } = demo;
  return (
    <>
      <div className="stats">
        <span>
          服务已完成 <b>{history[0]?.id ?? 0} 次</b>
        </span>
        <span>
          模拟服务 <b>{running ? '执行中' : '空闲'}</b>
        </span>
        <span>
          isPending <b>{String(isPending)}</b>
        </span>
        <span>
          isValidate <b>{String(isValidate)}</b>
        </span>
      </div>
      {/* 手动请求失败时 data 可能包含错误，不能将其当成成功记录展示。 */}
      <output aria-live="polite">
        当前结果 ·{' '}
        {isValidate ? data?.message : data ? `${data.resource} · 第 ${data.id} 次调用` : '暂无数据'}
      </output>
      <p>最近 10 次服务调用，按完成时间倒序显示。时间为发起 → 完成。</p>
      <ol className="log" aria-label="最近的服务调用">
        {history.map(({ id, resource, start, end, hidden, failed }) => (
          <li key={id}>
            #{id} · {resource} · {hidden ? '后台' : '前台'} · {failed ? '失败' : '成功'} ·{' '}
            {formatTime(start)} → {formatTime(end)}
          </li>
        ))}
      </ol>
    </>
  );
}
