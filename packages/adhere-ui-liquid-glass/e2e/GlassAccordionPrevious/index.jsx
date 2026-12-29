import React from 'react';

import { GlassAccordionPrevious } from '../../es';
import Guide from '../GlassAccordion/Guide';
import { Example } from '../_shared';

const steps = [
  { title: '下单', detail: '08:15 已收到订单，等待仓库备货。' },
  { title: '出库', detail: '09:40 包裹已交给配送员。' },
  { title: '签收', detail: '11:20 包裹已由本人签收。' },
];

export default function AccordionPreviousExample() {
  return (
    <Example
      title="回看订单进度"
      description="从签收记录开始，点击向上箭头逐步回看。到达第一项时按钮变为禁用。"
    >
      <Guide steps={steps} initial="签收">
        <GlassAccordionPrevious aria-label="上一条记录" />
      </Guide>
    </Example>
  );
}
