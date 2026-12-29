import React, { useState } from 'react';

import { GlassMenuRadioGroup, GlassMenuRadioItem } from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuRadioGroupDemo() {
  const [density, setDensity] = useState('标准');
  return (
    <Example
      title="切换列表密度"
      description="整组共享一个受控值，重新打开菜单后保留选中标记。"
      column
    >
      <ActionMenu label="列表密度" result={'当前密度 · ' + density}>
        <GlassMenuRadioGroup aria-label="密度" value={density} onValueChange={setDensity}>
          {['紧凑', '标准', '宽松'].map((item) => (
            <GlassMenuRadioItem key={item} value={item}>
              {item}
            </GlassMenuRadioItem>
          ))}
        </GlassMenuRadioGroup>
      </ActionMenu>
    </Example>
  );
}
