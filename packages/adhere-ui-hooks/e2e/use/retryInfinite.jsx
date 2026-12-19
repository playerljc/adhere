/**
 * @file 无限重试的两种结束方式。服务恢复时自然成功，或用 mutate 使旧的重试失效。
 */
import React, { useRef } from 'react';

import Hooks from '../../src';
import { RetryTrace, useRetryTrace } from './retryTrace';
import { Example } from './shared';

export default function RetryInfinite() {
  const trace = useRetryTrace();
  const available = useRef(false); // 重试函数通过引用读取最新开关，切换时无需重发请求。

  async function reconnect() {
    trace.attempt();
    if (!available.current) throw new Error('网络中断');
    return '已重新连接';
  }

  const request = Hooks.use(reconnect, undefined, {
    retryCount: -1, // 失败时持续等待，直到成功、被取代或最后一个使用者卸载。
    retryInterval: 1000, // 限制尝试频率，避免在服务故障时密集调用。
  });

  function start() {
    available.current = false; // 每轮都从断网状态开始。
    trace.submit(request.reload);
  }

  return (
    <Example
      steps="启动后等待两次尝试，点击恢复网络。再启动一轮，点击切换为离线资料。"
      expected="恢复网络后下一次尝试成功。手动写入会终止等待中的无限重试，Promise 以 AbortError 结束，新资料保留。"
    >
      <div className="actions">
        <button type="button" disabled={trace.running} onClick={start}>
          启动重连
        </button>
        <button
          type="button"
          disabled={!trace.running}
          onClick={() => {
            available.current = true;
          }}
        >
          恢复网络
        </button>
        {/* 此处不需要调用接口，mutate 会推进版本，阻止旧请求写回。 */}
        <button
          type="button"
          disabled={!trace.running}
          className="secondary"
          onClick={() => request.mutate('本地资料')}
        >
          切换为离线资料
        </button>
      </div>
      <RetryTrace request={request} trace={trace} />
    </Example>
  );
}
