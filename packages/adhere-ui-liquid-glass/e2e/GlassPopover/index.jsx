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

export default function PopoverExample() {
  const [reminder, setReminder] = useState('未设置');
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Example
        title="设置评审提醒"
        description="选择一个时间，面板自动收起。再次打开可以更改或取消提醒。"
        column
      >
        <GlassPopover>
          <GlassPopoverTrigger>提醒我</GlassPopoverTrigger>
          <GlassPopoverContent>
            <GlassPopoverTitle>设计评审</GlassPopoverTitle>
            <GlassPopoverDescription>会议将在周五下午三点开始。</GlassPopoverDescription>
            {['提前 10 分钟', '提前 1 小时'].map((time) => (
              <GlassPopoverClose
                key={time}
                variant={time === reminder ? 'solid' : 'quiet'}
                onClick={() => setReminder(time)}
              >
                {time}
              </GlassPopoverClose>
            ))}
            <GlassPopoverClose onClick={() => setReminder('未设置')}>取消提醒</GlassPopoverClose>
          </GlassPopoverContent>
        </GlassPopover>
        <output className="lg-result">提醒时间 · {reminder}</output>
      </Example>
      <Example
        title="快速查看配送进度"
        description="面板贴近触发器上沿打开。点外部、按 Esc 或点“知道了”即可收起。"
        column
      >
        <GlassPopover
          open={visible}
          onOpenChange={setVisible}
          tempo="quick"
          surface="frosted"
          from="bottom"
        >
          <GlassPopoverTrigger>物流详情</GlassPopoverTrigger>
          <GlassPopoverContent side="top" over="edge">
            <GlassPopoverTitle>包裹已到达杭州</GlassPopoverTitle>
            <GlassPopoverDescription>
              今天 08:40 到达西湖区配送站，预计下午送达。
            </GlassPopoverDescription>
            <GlassPopoverClose variant="solid">知道了</GlassPopoverClose>
          </GlassPopoverContent>
        </GlassPopover>
        <output className="lg-result">{visible ? '正在查看详情' : '物流详情已收起'}</output>
      </Example>
    </>
  );
}
