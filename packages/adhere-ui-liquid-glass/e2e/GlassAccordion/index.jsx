import React, { useState } from 'react';

import {
  GlassAccordion,
  GlassAccordionClose,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionNext,
  GlassAccordionPrevious,
  GlassAccordionTrigger,
} from '../../es';
import { Example } from '../_shared';

const tour = [
  { value: 'meet', title: '集合签到', detail: '09:00 在东门集合，凭预约码领取导览耳机。' },
  { value: 'visit', title: '展厅导览', detail: '09:30 跟随讲解员参观常设展，约 45 分钟。' },
  { value: 'rest', title: '庭院茶歇', detail: '10:15 在南庭院休息，离场前归还耳机。' },
];

export default function AccordionExample() {
  const [active, setActive] = useState(['meet']);
  const [expanded, setExpanded] = useState([]);

  return (
    <>
      <Example title="半日导览" description="点开胶囊阅读行程，用箭头切换环节，或按 Esc 收起。">
        <div className="lg-stack">
          <GlassAccordion value={active} onValueChange={setActive}>
            <GlassAccordionList>
              {tour.map(({ value, title, detail }) => (
                <GlassAccordionItem key={value} value={value}>
                  <GlassAccordionTrigger>{title}</GlassAccordionTrigger>
                  <GlassAccordionContent>
                    <strong>{title}</strong>
                    {detail}
                  </GlassAccordionContent>
                </GlassAccordionItem>
              ))}
            </GlassAccordionList>
            <div className="lg-row" style={{ marginTop: 16 }}>
              <GlassAccordionPrevious aria-label="上一环节" />
              <GlassAccordionNext aria-label="下一环节" />
              <GlassAccordionClose aria-label="收起导览" />
            </div>
          </GlassAccordion>
          <output className="lg-result">
            {tour.find((item) => item.value === active[0])?.title ?? '已收起全部环节'}
          </output>
        </div>
      </Example>
      <Example title="参观须知" description="分块模式可同时展开多个问题，再次点击标题即可收起。">
        <div className="lg-stack">
          <GlassAccordion
            variant="tiles"
            multiple
            tempo="quick"
            value={expanded}
            onValueChange={setExpanded}
          >
            <GlassAccordionItem value="luggage">
              <GlassAccordionTrigger>哪里可以寄存行李？</GlassAccordionTrigger>
              <GlassAccordionContent>
                入口右侧有自助寄存柜，闭馆前请取回物品。
              </GlassAccordionContent>
            </GlassAccordionItem>
            <GlassAccordionItem value="photo">
              <GlassAccordionTrigger>展厅可以拍照吗？</GlassAccordionTrigger>
              <GlassAccordionContent>
                常设展可拍照，请关闭闪光灯。特展以现场标识为准。
              </GlassAccordionContent>
            </GlassAccordionItem>
          </GlassAccordion>
          <output className="lg-result">已展开 {expanded.length} 个问题</output>
        </div>
      </Example>
    </>
  );
}
