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

export default function PopoverCloseExample() {
  const [color, setColor] = useState('#10775d');
  const [draft, setDraft] = useState(color);
  return (
    <Example
      title="取消或应用标签颜色"
      description="点色块修改草稿，点“应用”保存。点“取消”或外部区域则放弃更改。"
      column
    >
      <GlassPopover
        onOpenChange={(open) => {
          if (open) setDraft(color);
        }}
      >
        <GlassPopoverTrigger>编辑标签</GlassPopoverTrigger>
        <GlassPopoverContent>
          <GlassPopoverTitle>项目标签颜色</GlassPopoverTitle>
          <GlassPopoverDescription>仅应用到当前项目的状态标签。</GlassPopoverDescription>
          <div className="lg-row">
            <input
              type="color"
              aria-label="标签颜色"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <span>{draft}</span>
          </div>
          <div className="lg-row">
            <GlassPopoverClose variant="quiet">取消</GlassPopoverClose>
            <GlassPopoverClose variant="solid" onClick={() => setColor(draft)}>
              应用
            </GlassPopoverClose>
          </div>
        </GlassPopoverContent>
      </GlassPopover>
      <output className="lg-row">
        <span
          aria-hidden
          style={{ width: 14, height: 14, borderRadius: '50%', background: color }}
        />
        进行中 · {color}
      </output>
    </Example>
  );
}
