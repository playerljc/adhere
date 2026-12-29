import React, { useState } from 'react';

import {
  GlassMenuItem,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  RangeSlider,
} from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuSubContentDemo() {
  const [offset, setOffset] = useState(14);
  const [speed, setSpeed] = useState(1);
  return (
    <Example
      title="设置子菜单间距"
      description="调整面板偏移后展开子菜单，对比它与主菜单之间的距离。"
      column
    >
      <ActionMenu label="播放器" result={'播放速度 · ' + speed + '×'}>
        <GlassMenuSub>
          <GlassMenuSubTrigger>播放速度</GlassMenuSubTrigger>
          <GlassMenuSubContent sideOffset={offset} alignOffset={-4}>
            {[0.75, 1, 1.5, 2].map((value) => (
              <GlassMenuItem key={value} onSelect={() => setSpeed(value)}>
                {value}×
              </GlassMenuItem>
            ))}
          </GlassMenuSubContent>
        </GlassMenuSub>
      </ActionMenu>
      <div className="lg-stack">
        <RangeSlider label="面板偏移" value={offset} min={6} max={24} onChange={setOffset} />
      </div>
    </Example>
  );
}
