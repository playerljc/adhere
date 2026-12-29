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

export default function PopoverTriggerExample() {
  const [connected, setConnected] = useState(false);
  return (
    <Example
      title="根据设备状态启用入口"
      description="先连接模拟耳机，再从玻璃按钮查看电量。断开后入口不可用。"
      column
    >
      <div className="lg-row">
        <button type="button" className="lg-action" onClick={() => setConnected(!connected)}>
          {connected ? '断开耳机' : '连接耳机'}
        </button>
        <GlassPopover>
          <GlassPopoverTrigger disabled={!connected}>查看电量</GlassPopoverTrigger>
          <GlassPopoverContent>
            <GlassPopoverTitle>无线耳机</GlassPopoverTitle>
            <GlassPopoverDescription>左耳 92% · 右耳 88% · 充电盒 64%</GlassPopoverDescription>
            <GlassPopoverClose>收起</GlassPopoverClose>
          </GlassPopoverContent>
        </GlassPopover>
      </div>
      <output className="lg-result">{connected ? '耳机已连接' : '暂无连接设备'}</output>
    </Example>
  );
}
