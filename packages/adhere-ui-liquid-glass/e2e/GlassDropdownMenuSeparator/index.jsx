import React, { useState } from 'react';

import { GlassDropdownMenuItem, GlassDropdownMenuSeparator } from '../../es';
import Actions from '../GlassDropdownMenu/Actions';
import { Example } from '../_shared';

export default function GlassDropdownMenuSeparatorDemo() {
  const [task, setTask] = useState('进行中');
  return (
    <Example title="分隔任务操作" description="通过分隔线将常用操作与取消操作分开。" column>
      <Actions label="上传任务">
        <GlassDropdownMenuItem onSelect={() => setTask('进行中')}>继续上传</GlassDropdownMenuItem>
        <GlassDropdownMenuItem onSelect={() => setTask('已暂停')}>暂停上传</GlassDropdownMenuItem>
        <GlassDropdownMenuSeparator />
        <GlassDropdownMenuItem destructive onSelect={() => setTask('已取消')}>
          取消上传
        </GlassDropdownMenuItem>
      </Actions>
      <output className="lg-result">{task}</output>
    </Example>
  );
}
