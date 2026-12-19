/**
 * @file 防抖和节流示例共用的本地服务、连续调用按钮和时间记录。
 * 只模拟用户触发 reload 的时机。哪些调用会执行、何时执行，均由各示例的 Hooks.use 决定。
 */
import React, { useEffect, useRef, useState } from 'react';

// 每次点击开始一轮实验，字母 A、B、C 等分别代表不同的请求参数。
export function useScheduleDemo() {
  const [rows, setRows] = useState([]); // 每次调用占一行，包括被合并而未进入服务的调用。
  const [playing, setPlaying] = useState(false); // 隔开两轮操作，避免前一轮的时间窗口干扰下一轮。
  const start = useRef(0); // 所有时间都相对于本轮的第一次触发。
  const timers = useRef([]); // 这里只管理演示用的定时器。
  const mounted = useRef(false); // 组件卸载后仍需接住拒绝，但不再更新表格。

  useEffect(() => {
    mounted.current = true; // 开始接收本页面的记录。
    return () => {
      mounted.current = false; // 切换示例后忽略迟到的结果。
      timers.current.forEach(clearTimeout); // 停止后续模拟点击。
    };
  }, []);

  function update(value, changes) {
    if (!mounted.current) return; // 清理调度器产生的 AbortError 可能在卸载之后才到达。
    setRows((prev) => prev.map((row) => (row.value === value ? { ...row, ...changes } : row)));
  }

  async function service(value) {
    update(value, { sent: Date.now() - start.current }); // 进入本地服务才算实际请求。
    return value; // 原样返回参数，便于核对每个 Promise 和最终的 data。
  }

  async function submit(reload, value) {
    const called = Date.now() - start.current; // 调用时间可能比实际请求时间早。
    setRows((prev) => [...prev, { value, called }]); // 同一时刻触发多次也保留各自的记录。
    try {
      const result = await reload(value); // 每次调用单独等待自己的 Promise。
      update(value, { result: `返回 ${result}` }); // 已执行的调用各自返回结果。
    } catch (error) {
      const canceled = error.name === 'AbortError'; // 区分排队取消与真正的请求失败。
      update(value, {
        canceled,
        result: canceled ? '拒绝 · AbortError' : `失败 · ${error.message}`,
      });
    }
  }

  // times 是相对触发时间，pause 是最后一次触发后留给调度器的间隔，单位均为毫秒。
  function play(reload, times, pause) {
    start.current = Date.now(); // 每轮独立计时和计数。
    setRows([]); // 清空上轮表格，保留 Hook 本身的数据。
    setPlaying(true); // 当前轮次结束前禁用重复点击。
    timers.current = []; // 上轮的模拟点击已全部完成。
    times.forEach((time, index) => {
      const value = String.fromCharCode(65 + index); // 依次生成 A、B、C 等参数。
      if (time === 0) submit(reload, value); // 同步触发，便于观察首次执行和立即卸载。
      else timers.current.push(setTimeout(() => submit(reload, value), time)); // 后续调用互不等待。
    });
    const until = times[times.length - 1] + pause; // 留出本轮最后一个防抖或节流窗口。
    timers.current.push(setTimeout(() => setPlaying(false), until));
  }

  const busy = playing || rows.some((row) => !row.result); // 还需等所有 Promise 成功或被拒绝。
  return { service, play, rows, busy };
}

// 卸载示例由父组件保留表格，子组件消失后也能看到拒绝结果。
export function ScheduleResults({ rows }) {
  const sent = rows.filter((row) => row.sent !== undefined); // 首次立即执行时可能恰好是 0 ms。
  const canceled = rows.filter((row) => row.canceled); // 取消次数由真实的 AbortError 统计。
  return (
    <>
      <div className="stats" aria-live="polite">
        <span>
          触发 <b>{rows.length}</b> 次
        </span>
        <span>
          实际请求 <b>{sent.length}</b> 次
        </span>
        <span>
          取消 <b>{canceled.length}</b> 次
        </span>
      </div>
      {rows.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>参数</th>
              <th>触发时间</th>
              <th>请求时间</th>
              <th>Promise 结果</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ value, called, sent: time, result }) => (
              <tr key={value}>
                <td>{value}</td>
                <td>{called} ms</td>
                <td>{time === undefined ? '—' : `${time} ms`}</td>
                <td>{result ?? '等待中'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

// 默认每隔 100 ms 触发一次，共四次。另提供单次触发按钮，对照只有一次调用时的行为。
export default function ScheduleDemo({ demo, request, times = [0, 100, 200, 300], pause = 700 }) {
  const { rows, play, busy } = demo;
  const { data, reload, isValidate } = request;
  return (
    <>
      <div className="actions">
        <button type="button" disabled={busy} onClick={() => play(reload, times, pause)}>
          连续触发 {times.length} 次
        </button>
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={() => play(reload, [0], pause)}
        >
          单独触发 1 次
        </button>
      </div>
      {/* reload 在新结果到达前保留上次的数据。取消不会把错误写入 data。 */}
      <output>当前 data · {isValidate ? data?.message : data ?? 'null'}</output>
      <ScheduleResults rows={rows} />
    </>
  );
}
