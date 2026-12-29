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

export default function PopoverDescriptionExample() {
  const [monthly, setMonthly] = useState(true);
  return (
    <Example
      title="对比计费说明"
      description="在面板里切换月付和年付，比较每次扣费金额和续订周期。"
      column
    >
      <GlassPopover>
        <GlassPopoverTrigger>了解计费方式</GlassPopoverTrigger>
        <GlassPopoverContent>
          <GlassPopoverTitle>团队空间</GlassPopoverTitle>
          <GlassPopoverDescription aria-live="polite">
            {monthly
              ? '每月支付 30 元，下月同日续订。'
              : '一次支付 300 元，可用一年，平均每月 25 元。'}
          </GlassPopoverDescription>
          <label className="lg-row">
            <input
              type="checkbox"
              checked={!monthly}
              onChange={(event) => setMonthly(!event.target.checked)}
            />
            按年计费
          </label>
          <GlassPopoverClose>关闭说明</GlassPopoverClose>
        </GlassPopoverContent>
      </GlassPopover>
      <output className="lg-result">费用预览 · {monthly ? '月付 30 元' : '年付 300 元'}</output>
    </Example>
  );
}
