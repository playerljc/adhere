import React, { useState } from 'react';

import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from '../../es';
import { Example } from '../_shared';

export default function AccordionItemExample() {
  const [paid, setPaid] = useState(false);

  return (
    <Example
      title="订单资料"
      description="收货信息始终可读。模拟完成付款后，可以打开原先禁用的电子票据项。"
    >
      <div className="lg-stack">
        <GlassAccordion variant="tiles" defaultValue={['address']}>
          <GlassAccordionItem value="address">
            <GlassAccordionTrigger>收货信息</GlassAccordionTrigger>
            <GlassAccordionContent>滨江路 12 号 · 一层前台代收</GlassAccordionContent>
          </GlassAccordionItem>
          <GlassAccordionItem value="receipt" disabled={!paid}>
            <GlassAccordionTrigger>{paid ? '电子票据' : '电子票据 · 待付款'}</GlassAccordionTrigger>
            <GlassAccordionContent>电子票据已生成，订单金额为 68 元。</GlassAccordionContent>
          </GlassAccordionItem>
        </GlassAccordion>
        <div className="lg-row">
          <button type="button" className="lg-action" disabled={paid} onClick={() => setPaid(true)}>
            {paid ? '已付款' : '模拟付款'}
          </button>
        </div>
      </div>
    </Example>
  );
}
