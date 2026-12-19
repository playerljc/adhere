/**
 * @file 比较轮询连续失败上限为零、正数或无限时的行为。
 * 每次切换上限都会重新挂载演示，先成功一次，再模拟服务持续故障。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import RefreshTrace, { useRefreshService } from './refreshTrace';
import { Example } from './shared';

const resource = '传感器读数';

function ErrorSequence({ limit }) {
  const [fault, setFault] = useState(true); // 先保留一条成功数据，之后持续失败直到恢复服务。
  const demo = useRefreshService((id) => fault && id > 1); // 让首次请求始终成功。
  const request = Hooks.use(demo.service, [resource], {
    pollingInterval: 1500, // 每轮结束后等待一秒半。
    pollingErrorRetryCount: limit, // 控制一轮失败后，还能继续发起几轮轮询。
    retryCount: 0, // 单轮内部不重试，让日志中一条记录对应一轮请求。
  });

  function restart() {
    // 超过上限后需要手动发起请求。成功会清空连续失败次数并重新开始轮询。
    request.reload(resource).catch(() => {});
  }

  return (
    <>
      <div className="actions">
        {/* 仅改变模拟服务的结果，便于观察已停止的轮询是否会自动恢复。 */}
        <button type="button" disabled={!fault || demo.running} onClick={() => setFault(false)}>
          恢复服务
        </button>
        <button type="button" disabled={fault || demo.running} onClick={restart}>
          手动刷新并恢复轮询
        </button>
      </div>
      <p>
        模拟服务{fault ? '首次成功后持续失败' : '已恢复'}，当前上限为 {limit}。
      </p>
      <RefreshTrace request={request} demo={demo} />
    </>
  );
}

export default function PollingErrorRetryCount() {
  const [limit, setLimit] = useState(2); // 初始演示失败后额外继续两轮。
  return (
    <Example
      steps="等待首次成功和随后的失败，观察约 9 秒。恢复服务后再手动刷新。切换上限会重置本例，可分别观察 0、2 和 -1。"
      expected="上限 0 时失败 1 次就停止，2 时连续失败 3 次才停止，-1 时持续轮询。静默失败保留成功数据，isValidate 仍为 false。已停止时仅恢复服务不会重启，手动成功后才恢复。"
    >
      <div className="actions">
        {[0, 2, -1].map((value) => (
          <button
            type="button"
            className="secondary"
            key={value}
            disabled={limit === value}
            onClick={() => setLimit(value)}
          >
            {value === -1 ? '无限继续（-1）' : `失败后再轮询 ${value} 轮`}
          </button>
        ))}
      </div>
      {/* 独立挂载避免上一种配置的失败次数影响下一次实验。 */}
      <ErrorSequence key={limit} limit={limit} />
    </Example>
  );
}
