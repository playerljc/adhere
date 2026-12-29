import React, { useState } from 'react';

import {
  GlassAccordion,
  GlassAccordionClose,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionTrigger,
} from '../../es';
import { Example } from '../_shared';

const stops = [
  ['画廊', '首层看版画，二层看摄影展。'],
  ['书店', '沿树荫向北走五分钟，入口在拐角。'],
  ['咖啡馆', '靠窗有长桌，可以边喝咖啡边看街景。'],
];

export default function AccordionListExample() {
  const [reverse, setReverse] = useState(false);

  return (
    <Example
      column
      title="周末散步路线"
      description="展开一个地点后反转路线，观察列表顺序变化，已选地点仍然展开。"
    >
      <button type="button" className="lg-action" onClick={() => setReverse(!reverse)}>
        {reverse ? '恢复原路线' : '反转路线'}
      </button>
      <div className="lg-stack">
        <GlassAccordion>
          <GlassAccordionList aria-label="沿途地点">
            {(reverse ? [...stops].reverse() : stops).map(([name, detail], index) => (
              <GlassAccordionItem value={name} key={name}>
                <GlassAccordionTrigger>
                  {index + 1} · {name}
                </GlassAccordionTrigger>
                <GlassAccordionContent>
                  <strong>{name}</strong>
                  {detail}
                </GlassAccordionContent>
              </GlassAccordionItem>
            ))}
          </GlassAccordionList>
          <div className="lg-row" style={{ marginTop: 12 }}>
            <GlassAccordionClose aria-label="收起地点" />
          </div>
        </GlassAccordion>
      </div>
    </Example>
  );
}
