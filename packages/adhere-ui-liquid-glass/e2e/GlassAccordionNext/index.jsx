import React from 'react';

import { GlassAccordionNext } from '../../es';
import Guide from '../GlassAccordion/Guide';
import { Example } from '../_shared';

const steps = [
  { title: '主展厅', detail: '从入口领取地图，沿蓝线向前参观。' },
  { title: '光影厅 · 闭馆', disabled: true },
  { title: '露台', detail: '从主展厅东侧楼梯上楼，远眺整个园区。' },
];

export default function AccordionNextExample() {
  return (
    <Example title="参观下一站" description="点击向下箭头，自动跳过暂停开放的光影厅，直达露台。">
      <Guide steps={steps} initial="主展厅">
        <GlassAccordionNext aria-label="下一处开放地点" />
      </Guide>
    </Example>
  );
}
