import React, { useState } from 'react';

import { GlassButton, GlassToast, GlassToastTitle, GlassToaster } from '../../es';
import { labels, textColumn, useQueue } from '../GlassToast/useQueue';
import { Example } from '../_shared';

export default function ToastTitleExample() {
  const queue = useQueue();
  const [unread, setUnread] = useState(0);
  return (
    <Example
      title="在同一条通知中更新标题"
      description="连续点击，通知沿用同一编号。标题中的未读数量会更新，不会重复堆叠。"
      column
    >
      <GlassToaster toaster={queue} labels={labels} aria-label="留言提醒">
        {(item) => (
          <GlassToast icon={null}>
            <div style={textColumn}>
              <GlassToastTitle>留言板 · {item.title}</GlassToastTitle>
            </div>
          </GlassToast>
        )}
      </GlassToaster>
      <div className="lg-row">
        <GlassButton
          onClick={() => {
            const next = unread + 1;
            setUnread(next);
            queue(next + ' 条未读留言', { id: 'inbox' });
          }}
        >
          新增留言
        </GlassButton>
        <button
          type="button"
          className="lg-action"
          onClick={() => {
            queue.dismiss('inbox');
            setUnread(0);
          }}
        >
          全部已读
        </button>
      </div>
      <output className="lg-result">未读 · {unread}</output>
    </Example>
  );
}
