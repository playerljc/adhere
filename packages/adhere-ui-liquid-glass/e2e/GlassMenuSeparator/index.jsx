import React, { useState } from 'react';

import { GlassMenuItem, GlassMenuSeparator, LiquidGlassProvider } from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuSeparatorDemo() {
  const [state, setState] = useState('未读');
  return (
    <Example
      title="区分普通操作和移除操作"
      description="分隔线使用组件 Token 着色。选择移除后可以在同一菜单里恢复记录。"
      column
    >
      <LiquidGlassProvider
        theme={{ components: { GlassMenuSeparator: { separatorColor: '#90aec9' } } }}
      >
        <ActionMenu label="消息操作" result={'当前状态 · ' + state}>
          <GlassMenuItem onSelect={() => setState('已读')}>标为已读</GlassMenuItem>
          <GlassMenuItem onSelect={() => setState('未读')}>标为未读</GlassMenuItem>
          <GlassMenuSeparator />
          <GlassMenuItem destructive onSelect={() => setState('已移除')}>
            移除消息
          </GlassMenuItem>
        </ActionMenu>
      </LiquidGlassProvider>
    </Example>
  );
}
