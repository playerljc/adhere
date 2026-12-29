import React, { useState } from 'react';

import {
  GlassButton,
  GlassToast,
  GlassToastAction,
  GlassToastClose,
  GlassToastDescription,
  GlassToastTitle,
  GlassToaster,
} from '../../es';
import { Example } from '../_shared';
import { labels, textColumn, useQueue } from './useQueue';

export default function ToastExample() {
  const reviews = useQueue();
  const updates = useQueue();
  const [status, setStatus] = useState('等待分配');

  function assign() {
    setStatus('待处理');
    reviews({
      id: 'review',
      title: '林夏发来评审',
      description: '首页插图 · 第 3 版',
      action: { label: '接手', onAction: () => setStatus('已接手') },
    });
  }

  return (
    <>
      <GlassToaster toaster={reviews} side="top" title="评审" labels={labels} aria-label="评审请求">
        {() => (
          <GlassToast
            icon={
              <strong aria-hidden style={{ color: '#096f5e' }}>
                林
              </strong>
            }
          >
            <div style={textColumn}>
              <GlassToastTitle />
              <GlassToastDescription />
            </div>
            <GlassToastAction />
            <GlassToastClose action={() => setStatus('已推迟')}>稍后</GlassToastClose>
          </GlassToast>
        )}
      </GlassToaster>
      <GlassToaster
        toaster={updates}
        side="bottom"
        title="文件动态"
        labels={labels}
        aria-label="文件动态"
        gather={false}
      >
        {() => (
          <GlassToast icon={null}>
            <div style={textColumn}>
              <GlassToastTitle />
              <GlassToastDescription />
            </div>
            <GlassToastClose>知道了</GlassToastClose>
          </GlassToast>
        )}
      </GlassToaster>
      <Example
        title="带操作的评审请求"
        description="通知带有发送人标识。选择“接手”或“稍后”可更新任务状态。"
        column
      >
        <GlassButton onClick={assign}>收到评审请求</GlassButton>
        <output className="lg-result">首页插图 · {status}</output>
      </Example>
      <Example
        title="独立的文件动态队列"
        description="底部通知省略图标。连续添加几条文件动态，再一次清空这个队列。"
      >
        <GlassButton
          onClick={() => updates('附件已就绪', { description: '首页插图源文件 · 4.2 MB' })}
        >
          新增文件动态
        </GlassButton>
        <button type="button" className="lg-action" onClick={() => updates.dismiss()}>
          清空文件动态
        </button>
      </Example>
    </>
  );
}
