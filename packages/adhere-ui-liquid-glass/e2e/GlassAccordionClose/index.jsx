import React from 'react';

import { GlassAccordionClose, Icon } from '../../es';
import Guide from '../GlassAccordion/Guide';
import { Example } from '../_shared';

const steps = [
  { title: '入场须知', detail: '请提前十分钟到场，凭电子票在南门签到。' },
  { title: '退票须知', detail: '活动开始前一天可在订单页申请退票。' },
];

export default function AccordionCloseExample() {
  return (
    <Example title="收起购票须知" description="点对勾或按 Esc 关闭当前卡片，焦点返回原来的标题。">
      <Guide steps={steps} initial="入场须知">
        <GlassAccordionClose aria-label="已阅读，收起须知">
          <Icon name="check" />
        </GlassAccordionClose>
      </Guide>
    </Example>
  );
}
