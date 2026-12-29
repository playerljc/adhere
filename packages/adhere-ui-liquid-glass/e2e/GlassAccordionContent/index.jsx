import React from 'react';

import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from '../../es';
import { Example } from '../_shared';

export default function AccordionContentExample() {
  return (
    <Example
      title="随单留言"
      description="输入留言后收起，再次展开。keepMounted 会保留这个未受控输入框的内容。"
    >
      <div className="lg-stack">
        <GlassAccordion variant="tiles" defaultValue={['note']} bounce={false}>
          <GlassAccordionItem value="note">
            <GlassAccordionTrigger>配送备注</GlassAccordionTrigger>
            <GlassAccordionContent keepMounted>
              <input
                aria-label="给配送员留言"
                placeholder="例如，放在门口即可"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  border: '1px solid #93b4bd',
                  borderRadius: 10,
                  padding: 10,
                }}
              />
            </GlassAccordionContent>
          </GlassAccordionItem>
        </GlassAccordion>
      </div>
    </Example>
  );
}
