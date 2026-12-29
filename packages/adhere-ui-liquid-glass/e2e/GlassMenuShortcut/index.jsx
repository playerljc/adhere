import React, { useState } from 'react';

import { GlassMenuItem, GlassMenuShortcut } from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuShortcutDemo() {
  const [zoom, setZoom] = useState(100);
  return (
    <Example
      title="快捷键提示"
      description="右侧标注快捷键。示例只演示提示样式，点击菜单项可调整缩放比例。"
      column
    >
      <ActionMenu label="调整视图" result={'缩放 · ' + zoom + '%'}>
        <GlassMenuItem onSelect={() => setZoom(zoom + 10)}>
          放大<GlassMenuShortcut>Ctrl +</GlassMenuShortcut>
        </GlassMenuItem>
        <GlassMenuItem disabled={zoom <= 50} onSelect={() => setZoom(zoom - 10)}>
          缩小<GlassMenuShortcut>Ctrl −</GlassMenuShortcut>
        </GlassMenuItem>
        <GlassMenuItem onSelect={() => setZoom(100)}>
          重置<GlassMenuShortcut>Ctrl 0</GlassMenuShortcut>
        </GlassMenuItem>
      </ActionMenu>
    </Example>
  );
}
