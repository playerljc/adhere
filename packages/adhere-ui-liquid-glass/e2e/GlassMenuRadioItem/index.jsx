import React, { useState } from 'react';

import { GlassMenuRadioGroup, GlassMenuRadioItem } from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuRadioItemDemo() {
  const [quality, setQuality] = useState('普通');
  return (
    <Example
      title="禁用单个选项"
      description="在普通和高清之间切换。原片暂不可用，键盘导航会跳过它。"
      column
    >
      <ActionMenu label="播放质量" result={'当前画质 · ' + quality}>
        <GlassMenuRadioGroup value={quality} onValueChange={setQuality} aria-label="画质">
          <GlassMenuRadioItem value="普通">普通 · 480p</GlassMenuRadioItem>
          <GlassMenuRadioItem value="高清">高清 · 1080p</GlassMenuRadioItem>
          <GlassMenuRadioItem disabled value="原片">
            原片 · 4K
          </GlassMenuRadioItem>
        </GlassMenuRadioGroup>
      </ActionMenu>
    </Example>
  );
}
