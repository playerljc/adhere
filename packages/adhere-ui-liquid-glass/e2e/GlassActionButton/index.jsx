import React, { useState } from 'react';

import { GlassActionButton, Icon } from '../../es';
import { Example } from '../_shared';

const wait = () => new Promise((resolve) => setTimeout(resolve, 900));
const syncLabels = {
  idle: '待同步',
  pending: '正在同步…',
  error: '连接中断，请重试',
  success: '3 份文档已同步',
};

export default function ActionButtonDemo() {
  const [version, setVersion] = useState(0);
  const [reset, setReset] = useState(0);
  const [result, setResult] = useState('idle');

  async function sync() {
    setResult('pending');
    await wait();
    if (result === 'idle') throw new Error(syncLabels.error);
    setResult('success');
  }

  return (
    <>
      <Example
        title="保存草稿"
        description="模拟本地保存。请求完成前不能重复提交，成功后 1.5 秒可再次保存。"
        column
      >
        <GlassActionButton
          material="tinted"
          style={{ backgroundColor: '#2456ad', color: '#fff' }}
          pendingLabel="保存中"
          successLabel="已保存"
          resetAfter={1500}
          onAction={async () => {
            await wait();
            setVersion((previous) => previous + 1);
          }}
        >
          保存草稿
        </GlassActionButton>
        <span className="lg-result" role="status">
          {version ? `当前草稿版本 v${version}` : '尚未保存'}
        </span>
      </Example>
      <Example
        title="失败后重试"
        description="第一次同步会模拟断线。再次点击可完成同步，成功状态会保留到重置。"
        column
      >
        <GlassActionButton
          size="lg"
          icon={<Icon name="arrow-right" />}
          onAction={sync}
          onActionError={() => setResult('error')}
          pendingLabel="同步中"
          errorLabel="重新同步"
          successLabel="同步完成"
          resetKey={reset}
        >
          同步文档
        </GlassActionButton>
        <span role="status" className="lg-result">
          {syncLabels[result]}
        </span>
        <button
          type="button"
          className="lg-action"
          disabled={result === 'idle' || result === 'pending'}
          onClick={() => {
            setReset(reset + 1);
            setResult('idle');
          }}
        >
          重置演示
        </button>
      </Example>
    </>
  );
}
