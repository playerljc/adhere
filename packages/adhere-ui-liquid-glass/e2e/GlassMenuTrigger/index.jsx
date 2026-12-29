import React, { useState } from 'react';

import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuTrigger,
  Icon,
} from '../../es';
import { Example } from '../_shared';

export default function GlassMenuTriggerDemo() {
  const [status, setStatus] = useState('草稿');
  return (
    <Example
      title="工具栏中的更多操作"
      description="在按钮组中复用一个分组项作为触发器。主按钮执行默认动作，箭头打开其他选项。"
      column
    >
      <GlassMenu>
        <GlassButtonGroup aria-label="发布工具">
          <GlassButtonGroupItem onClick={() => setStatus('已发布')}>发布</GlassButtonGroupItem>
          <GlassButtonGroupSeparator />
          <GlassMenuTrigger asChild>
            <GlassButtonGroupItem aria-label="更多发布选项">
              <Icon name="chevron-down" />
            </GlassButtonGroupItem>
          </GlassMenuTrigger>
        </GlassButtonGroup>
        <GlassMenuContent>
          <GlassMenuItem onSelect={() => setStatus('明早发布')}>明早发布</GlassMenuItem>
          <GlassMenuItem onSelect={() => setStatus('草稿')}>保留草稿</GlassMenuItem>
        </GlassMenuContent>
      </GlassMenu>
      <output className="lg-result">{status}</output>
    </Example>
  );
}
