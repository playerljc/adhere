import React, { useState } from 'react';

import {
  GlassButton,
  GlassToast,
  GlassToastClose,
  GlassToastDescription,
  GlassToastTitle,
  GlassToaster,
} from '../../es';
import { labels, textColumn, useQueue } from '../GlassToast/useQueue';
import { Example } from '../_shared';

export default function ToastCloseExample() {
  const queue = useQueue();
  const [acknowledged, setAcknowledged] = useState(false);
  return (
    <Example
      title="关闭通知并确认已读"
      description="点“已阅”记录确认。点角落的关闭图标或滑走通知，只会隐藏提示。"
      column
    >
      <GlassToaster toaster={queue} labels={labels} aria-label="维护公告">
        {() => (
          <GlassToast>
            <div style={textColumn}>
              <GlassToastTitle />
              <GlassToastDescription />
            </div>
            <GlassToastClose action={() => setAcknowledged(true)}>已阅</GlassToastClose>
          </GlassToast>
        )}
      </GlassToaster>
      <GlassButton
        onClick={() => {
          setAcknowledged(false);
          queue.warning('夜间维护公告', {
            description: '周六 02:00 至 03:00 暂停同步。',
            id: 'maintenance',
          });
        }}
      >
        显示维护公告
      </GlassButton>
      <output className="lg-result">阅读状态 · {acknowledged ? '已确认' : '待确认'}</output>
    </Example>
  );
}
