import React, { useState } from 'react';

import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
  Icon,
} from '../../es';
import { Example } from '../_shared';

const shifts = [
  { label: '早班', icon: <Icon name="sun" />, task: '08:30 开门，准备前台登记表。' },
  { label: '晚班', icon: <Icon name="moon" />, task: '19:30 清点物资，整理当日记录。' },
];

export default function AccordionTriggerExample() {
  const [open, setOpen] = useState(['早班']);

  return (
    <Example
      title="查看值班任务"
      description="图标和文字都在触发器中。按方向键移动焦点，按回车切换班次，始终保留一项展开。"
    >
      <div className="lg-stack">
        <GlassAccordion variant="tiles" collapsible={false} value={open} onValueChange={setOpen}>
          {shifts.map(({ label, icon, task }) => (
            <GlassAccordionItem key={label} value={label}>
              <GlassAccordionTrigger>
                <span className="lg-row">
                  {icon}
                  {label}安排
                </span>
              </GlassAccordionTrigger>
              <GlassAccordionContent>{task}</GlassAccordionContent>
            </GlassAccordionItem>
          ))}
        </GlassAccordion>
        <output className="lg-result">正在查看 · {open[0]}</output>
      </div>
    </Example>
  );
}
