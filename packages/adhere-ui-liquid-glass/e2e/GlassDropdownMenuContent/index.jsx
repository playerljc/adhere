import React, { useState } from 'react';

import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
} from '../../es';
import { Example } from '../_shared';

export default function GlassDropdownMenuContentDemo() {
  const [sort, setSort] = useState('更新时间');
  return (
    <Example
      title="从触发器边缘展开"
      description="使用 over 和 align 配置面板的位置，选择一项修改排序字段。"
      column
    >
      <GlassDropdownMenu over="edge">
        <GlassDropdownMenuTrigger>排序 · {sort}</GlassDropdownMenuTrigger>
        <GlassDropdownMenuContent align="start" side="bottom">
          {['文件名称', '更新时间', '大小'].map((name) => (
            <GlassDropdownMenuItem key={name} onSelect={() => setSort(name)}>
              {name}
            </GlassDropdownMenuItem>
          ))}
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>
    </Example>
  );
}
