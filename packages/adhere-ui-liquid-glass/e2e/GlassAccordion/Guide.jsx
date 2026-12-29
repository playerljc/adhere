import React, { useState } from 'react';

import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionTrigger,
} from '../../es';

export default function Guide({ steps, initial, children }) {
  const [open, setOpen] = useState([initial]);
  const current = steps.findIndex((step) => step.title === open[0]);

  return (
    <div className="lg-stack">
      <GlassAccordion value={open} onValueChange={setOpen} tempo="quick">
        <GlassAccordionList>
          {steps.map(({ title, detail, disabled }) => (
            <GlassAccordionItem key={title} value={title} disabled={disabled}>
              <GlassAccordionTrigger>{title}</GlassAccordionTrigger>
              <GlassAccordionContent>
                <strong>{title}</strong>
                {detail}
              </GlassAccordionContent>
            </GlassAccordionItem>
          ))}
        </GlassAccordionList>
        <div className="lg-row" style={{ marginTop: 16 }}>
          {children}
        </div>
      </GlassAccordion>
      <output className="lg-result">
        {current === -1
          ? '全部收起，可以重新选择'
          : `${current + 1} / ${steps.length} · ${open[0]}`}
      </output>
    </div>
  );
}
