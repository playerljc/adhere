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

const rooms = ['青松厅', '云杉厅', '白桦厅'];

export default function PopoverTitleExample() {
  const [room, setRoom] = useState(0);
  return (
    <Example
      title="对比会议室"
      description="打开预览，切换到下一间。标题同步显示会议室名称和当前位置。"
      column
    >
      <GlassPopover>
        <GlassPopoverTrigger>浏览会议室</GlassPopoverTrigger>
        <GlassPopoverContent>
          <GlassPopoverTitle aria-live="polite">
            {rooms[room]} · {room + 1} / {rooms.length}
          </GlassPopoverTitle>
          <GlassPopoverDescription>
            {['8 人 · 带投影', '12 人 · 视频会议', '4 人 · 白板'][room]}
          </GlassPopoverDescription>
          <button
            type="button"
            className="lg-action"
            onClick={() => setRoom((room + 1) % rooms.length)}
          >
            下一间
          </button>
          <GlassPopoverClose variant="solid">选定此房间</GlassPopoverClose>
        </GlassPopoverContent>
      </GlassPopover>
      <output className="lg-result">当前房间 · {rooms[room]}</output>
    </Example>
  );
}
