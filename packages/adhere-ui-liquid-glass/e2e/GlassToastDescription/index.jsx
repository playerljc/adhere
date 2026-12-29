import React from 'react';

import {
  GlassButton,
  GlassToast,
  GlassToastDescription,
  GlassToastTitle,
  GlassToaster,
} from '../../es';
import { labels, textColumn, useQueue } from '../GlassToast/useQueue';
import { Example } from '../_shared';

export default function ToastDescriptionExample() {
  const queue = useQueue();
  return (
    <Example
      title="显示日程变动详情"
      description="切换两种会议变动，标题保持一致，说明会补充新的时间或地点。"
    >
      <GlassToaster toaster={queue} labels={labels} aria-label="日程变动" side="bottom">
        {(item) => (
          <GlassToast>
            <div style={textColumn}>
              <GlassToastTitle />
              <GlassToastDescription>
                {item.description}
                <br />
                <small>组织者 · 产品设计组</small>
              </GlassToastDescription>
            </div>
          </GlassToast>
        )}
      </GlassToaster>
      <GlassButton
        onClick={() =>
          queue.info('周例会有变动', {
            description: '时间从周一 10:00 调整为周二 14:30。',
            id: 'meeting',
          })
        }
      >
        调整时间
      </GlassButton>
      <GlassButton
        onClick={() =>
          queue.info('周例会有变动', {
            description: '地点改为 3 楼青松厅，视频会议链接保持不变。',
            id: 'meeting',
          })
        }
      >
        更换会议室
      </GlassButton>
    </Example>
  );
}
