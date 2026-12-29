import React, { useState } from 'react';

import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
  Icon,
} from '../../es';
import { Example } from '../_shared';

export default function GlassDropdownMenuTriggerDemo() {
  const [result, setResult] = useState('尚未保存');
  return (
    <Example
      title="拆分按钮"
      description="左侧使用默认保存流程，右侧触发器借用现有按钮组展开其他操作。"
      column
    >
      <GlassDropdownMenu>
        <GlassButtonGroup aria-label="保存选项">
          <GlassButtonGroupItem onClick={() => setResult('已保存')}>保存</GlassButtonGroupItem>
          <GlassButtonGroupSeparator />
          <GlassDropdownMenuTrigger asChild>
            <GlassButtonGroupItem aria-label="更多保存方式">
              <Icon name="chevron-down" />
            </GlassButtonGroupItem>
          </GlassDropdownMenuTrigger>
        </GlassButtonGroup>
        <GlassDropdownMenuContent>
          <GlassDropdownMenuItem onSelect={() => setResult('已另存为副本')}>
            另存为副本
          </GlassDropdownMenuItem>
          <GlassDropdownMenuItem onSelect={() => setResult('已存为模板')}>
            存为模板
          </GlassDropdownMenuItem>
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>
      <output className="lg-result">{result}</output>
    </Example>
  );
}
