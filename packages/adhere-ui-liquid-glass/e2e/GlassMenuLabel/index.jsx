import React, { useState } from 'react';

import { GlassMenuGroup, GlassMenuItem, GlassMenuLabel, LiquidGlassProvider } from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuLabelDemo() {
  const [tasks, setTasks] = useState(['检查文案', '核对图片', '确认发布日期']);
  return (
    <Example
      title="带数量的分组标题"
      description="标题显示剩余任务数，选择一项完成任务后再次打开菜单。"
      column
    >
      <LiquidGlassProvider theme={{ components: { GlassMenuLabel: { labelColor: '#1a569e' } } }}>
        <ActionMenu
          label="待办事项"
          result={tasks.length ? '剩余 ' + tasks.length + ' 项' : '全部完成'}
        >
          <GlassMenuGroup>
            <GlassMenuLabel>待办 · {tasks.length}</GlassMenuLabel>
            {tasks.map((task) => (
              <GlassMenuItem
                key={task}
                onSelect={() => setTasks(tasks.filter((name) => name !== task))}
              >
                {task}
              </GlassMenuItem>
            ))}
            {!tasks.length && (
              <GlassMenuItem onSelect={() => setTasks(['检查文案', '核对图片', '确认发布日期'])}>
                重置任务
              </GlassMenuItem>
            )}
          </GlassMenuGroup>
        </ActionMenu>
      </LiquidGlassProvider>
    </Example>
  );
}
