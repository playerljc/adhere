import React, { useState } from 'react';

import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from '../../es';
import { Example } from '../_shared';

export default function PopoverContentExample() {
  const [above, setAbove] = useState(false);
  const side = above ? 'top' : 'bottom';
  return (
    <Example
      title="切换预览面板的位置"
      description="选择首选方向后打开图纸信息。按钮与面板之间留出 12 像素，空间不足时自动避让。"
      column
    >
      <label className="lg-row">
        首选位置
        <select value={side} onChange={(event) => setAbove(event.target.value === 'top')}>
          <option value="bottom">按钮下方</option>
          <option value="top">按钮上方</option>
        </select>
      </label>
      <GlassPopover from={side === 'top' ? 'bottom' : 'top'}>
        <GlassPopoverTrigger>图纸信息</GlassPopoverTrigger>
        <GlassPopoverContent side={side} sideOffset={12} align="center">
          <GlassPopoverTitle>一层平面图</GlassPopoverTitle>
          <GlassPopoverDescription>版本 3.2 · A3 横版 · 比例 1∶100</GlassPopoverDescription>
          <GlassPopoverClose variant="solid">完成</GlassPopoverClose>
        </GlassPopoverContent>
      </GlassPopover>
    </Example>
  );
}
