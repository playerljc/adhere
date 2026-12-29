import React, { useState } from 'react';

import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from '../../es';
import { Example } from '../_shared';

const priorities = ['紧急', '普通', '稍后处理'];

export default function DropdownMenuExample() {
  const [priority, setPriority] = useState('普通');
  const [pinned, setPinned] = useState(false);
  const [archived, setArchived] = useState(false);

  return (
    <>
      <Example title="安排工单优先级" description="选择一个新级别，当前级别会在菜单中禁用。" column>
        <GlassDropdownMenu>
          <GlassDropdownMenuTrigger>优先级 · {priority}</GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent align="center">
            {priorities.map((value) => (
              <GlassDropdownMenuItem
                key={value}
                disabled={value === priority}
                onSelect={() => setPriority(value)}
              >
                {value}
              </GlassDropdownMenuItem>
            ))}
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
        <output className="lg-result">工单 #307　更新门店地址 · {priority}</output>
      </Example>
      <Example
        title="管理项目文件"
        description="快速模式下，菜单从按钮边缘展开。分隔线将归档操作与置顶操作分开。"
        column
      >
        <GlassDropdownMenu over="edge" tempo="quick" surface="frosted">
          <GlassDropdownMenuTrigger>报价单操作</GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent align="center">
            <GlassDropdownMenuItem disabled={archived} onSelect={() => setPinned(!pinned)}>
              {pinned ? '取消置顶' : '置顶文件'}
            </GlassDropdownMenuItem>
            <GlassDropdownMenuSeparator />
            <GlassDropdownMenuItem
              destructive={!archived}
              onSelect={() => {
                setArchived(!archived);
                setPinned(false);
              }}
            >
              {archived ? '移回工作区' : '归档文件'}
            </GlassDropdownMenuItem>
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
        <output className="lg-result">
          春季报价单.pdf · {archived ? '已归档' : pinned ? '工作区置顶' : '工作区'}
        </output>
      </Example>
    </>
  );
}
