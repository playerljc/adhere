/**
 * @file 一次取消同一实例中已经发出的两个请求。手动控制服务返回时刻，验证迟到的值不会写回。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { Example, RequestState } from './shared';

export default function CancelInFlight() {
  const [pending, setPending] = useState([]); // 只用于模拟服务端尚未发送的响应，独立于 Hook 的加载状态。
  const [result, setResult] = useState('尚未手动刷新');

  function load(version) {
    if (!version) return Promise.resolve('原始报表'); // 首次挂载立即准备一份数据。
    return new Promise((resolve) => {
      // 只有点击“模拟服务返回”才交付结果，便于分开观察取消和服务完成两个时刻。
      setPending((prev) => [...prev, { version, resolve }]);
    });
  }

  const request = Hooks.use(load, []);
  const { reload, cancel, isPending } = request;

  async function refresh() {
    setResult('等待 A 和 B');
    // reload 保留已有报表。用 allSettled 独立观察两个 Promise，避免第一次拒绝掩盖第二次的结果。
    const responses = await Promise.allSettled([reload('A'), reload('B')]);
    const messages = responses.map((item) =>
      item.status === 'rejected' ? item.reason.name : item.value,
    );
    setResult('A · ' + messages[0] + '，B · ' + messages[1]);
  }

  function finish() {
    pending.forEach(({ version, resolve }) => resolve('报表 ' + version)); // 底层服务仍能完成。
    setPending([]); // 清空模拟响应，下轮可重新发起。
  }

  return (
    <Example
      steps="并发刷新后点击取消，先看两个 Promise 的结果，再模拟服务返回。第二轮跳过取消，直接让服务返回。"
      expected="取消后立刻结束加载，两次调用都收到 AbortError。迟到的响应不覆盖原始报表。第二轮正常完成，页面显示报表 B。"
    >
      <div className="actions">
        <button type="button" disabled={isPending || pending.length > 0} onClick={refresh}>
          并发刷新 A 和 B
        </button>
        {/* cancel 是同步方法，取消原因由各次 reload 返回的 Promise 传给调用方。 */}
        <button type="button" disabled={!isPending || !pending.length} onClick={cancel}>
          取消本轮
        </button>
        <button type="button" className="secondary" disabled={!pending.length} onClick={finish}>
          模拟服务返回
        </button>
      </div>
      <RequestState request={request} />
      <p role="status">Promise 结果 · {result}</p>
      <p>底层服务仍待返回 {pending.length} 次</p>
    </Example>
  );
}
