import React, { useState } from 'react';

import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger } from '../../es';
import { Example } from '../_shared';

export default function GlassMenuContentDemo() {
  const [file, setFile] = useState('尚未选择格式');
  return (
    <Example
      title="控制对齐方向"
      description="比较顶部左对齐与底部右对齐。空间不足时菜单会自动避让。"
      column
    >
      <div className="lg-row">
        {/** @type {const} */ (['top', 'bottom']).map((side) => (
          <GlassMenu key={side}>
            <GlassMenuTrigger>{side === 'top' ? '向上打开' : '向下打开'}</GlassMenuTrigger>
            <GlassMenuContent side={side} align={side === 'top' ? 'start' : 'end'} sideOffset={14}>
              {['PDF', 'PNG', 'SVG'].map((format) => (
                <GlassMenuItem key={format} onSelect={() => setFile('已选 ' + format)}>
                  导出为 {format}
                </GlassMenuItem>
              ))}
            </GlassMenuContent>
          </GlassMenu>
        ))}
      </div>
      <output className="lg-result">{file}</output>
    </Example>
  );
}
