import React, { useState } from 'react';

import { GlassCounter } from '../../es';
import { Example } from '../_shared';

export default function CounterDemo() {
  const [visits, setVisits] = useState(9988);
  const [quantity, setQuantity] = useState(2);
  const amount = quantity * 39.9;

  return (
    <>
      <Example
        title="展馆累计客流"
        description="单人或团队入场时更新计数。连续点击，观察跨过一万时的进位与千位分隔符。"
        column
      >
        <div className="lg-row" style={{ fontSize: 36, fontWeight: 700 }} aria-live="polite">
          <GlassCounter value={visits} locales="zh-CN" />
          <span className="lg-result">人次</span>
        </div>
        <div className="lg-row">
          <button type="button" className="lg-action" onClick={() => setVisits(visits + 1)}>
            单人 +1
          </button>
          <button type="button" className="lg-action" onClick={() => setVisits(visits + 20)}>
            团队 +20
          </button>
          <button type="button" className="lg-action" onClick={() => setVisits(9988)}>
            重置
          </button>
        </div>
      </Example>
      <Example
        title="纪念册小计"
        description="调整购买数量。开启 follow 后，数字会随金额的增减向不同方向滚动。"
        column
        plain
      >
        <strong style={{ fontSize: 30 }} aria-live="polite">
          <GlassCounter
            value={amount}
            follow
            locales="zh-CN"
            format={{ style: 'currency', currency: 'CNY' }}
          />
        </strong>
        <div className="lg-row">
          <button
            type="button"
            className="lg-action"
            disabled={quantity === 1}
            onClick={() => setQuantity(quantity - 1)}
          >
            减一本
          </button>
          <span>{quantity} 本</span>
          <button
            type="button"
            className="lg-action"
            disabled={quantity === 10}
            onClick={() => setQuantity(quantity + 1)}
          >
            加一本
          </button>
        </div>
        <span className="lg-result">每本 39.90 元，最多 10 本</span>
      </Example>
    </>
  );
}
