import React, { useState } from 'react';

import { GlassDropdownMenuItem } from '../../es';
import Actions from '../GlassDropdownMenu/Actions';
import { Example } from '../_shared';

export default function GlassDropdownMenuItemDemo() {
  const [format, setFormat] = useState('未选择格式');
  return (
    <Example
      title="启用和禁用选项"
      description="选择不同的下载格式。已停止提供的格式保持禁用。"
      column
    >
      <Actions label="下载报表">
        <GlassDropdownMenuItem onSelect={() => setFormat('已选择 CSV')}>CSV</GlassDropdownMenuItem>
        <GlassDropdownMenuItem onSelect={() => setFormat('已选择 Excel')}>
          Excel
        </GlassDropdownMenuItem>
        <GlassDropdownMenuItem disabled>旧版 XLS</GlassDropdownMenuItem>
      </Actions>
      <output className="lg-result">{format}</output>
    </Example>
  );
}
