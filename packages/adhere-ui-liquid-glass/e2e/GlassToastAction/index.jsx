import React, { useState } from 'react';

import {
  GlassButton,
  GlassToast,
  GlassToastAction,
  GlassToastDescription,
  GlassToastTitle,
  GlassToaster,
} from '../../es';
import { labels, textColumn, useQueue } from '../GlassToast/useQueue';
import { Example } from '../_shared';

export default function ToastActionExample() {
  const queue = useQueue();
  const [archived, setArchived] = useState(false);

  function restore() {
    setArchived(false);
    queue.dismiss('archive');
  }

  function archive() {
    setArchived(true);
    queue({
      id: 'archive',
      title: '笔记已归档',
      description: '用户访谈提纲',
      action: { label: '撤销', onAction: () => setArchived(false) },
    });
  }

  return (
    <Example
      title="在通知内撤销归档"
      description="归档后，点击通知内的“撤销”即可还原。通知消失后仍可使用页面上的恢复按钮。"
      column
    >
      <GlassToaster toaster={queue} labels={labels} aria-label="归档操作">
        {() => (
          <GlassToast>
            <div style={textColumn}>
              <GlassToastTitle />
              <GlassToastDescription />
            </div>
            <GlassToastAction />
          </GlassToast>
        )}
      </GlassToaster>
      <GlassButton onClick={archived ? restore : archive}>
        {archived ? '恢复笔记' : '归档笔记'}
      </GlassButton>
      <output className="lg-result">用户访谈提纲 · {archived ? '归档区' : '工作区'}</output>
    </Example>
  );
}
