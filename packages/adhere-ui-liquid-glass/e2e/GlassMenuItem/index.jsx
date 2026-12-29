import React, { useState } from 'react';

import { GlassMenuItem } from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuItemDemo() {
  const [copies, setCopies] = useState(0);
  return (
    <Example
      title="文件操作"
      description="创建副本后可以移除副本。没有副本时，移除操作不可用。"
      column
    >
      <ActionMenu label="文件操作" result={'副本数量 · ' + copies}>
        <GlassMenuItem onSelect={() => setCopies(copies + 1)}>创建副本</GlassMenuItem>
        <GlassMenuItem disabled={!copies} destructive onSelect={() => setCopies(copies - 1)}>
          移除一个副本
        </GlassMenuItem>
      </ActionMenu>
    </Example>
  );
}
