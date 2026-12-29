import React, { useState } from 'react';

import { GlassMenuGroup, GlassMenuItem, GlassMenuLabel } from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuGroupDemo() {
  const [format, setFormat] = useState('PNG');
  return (
    <Example title="按用途分组" description="同一菜单内分开显示图片格式与文档格式。" column>
      <ActionMenu label="另存为" result={'导出格式 · ' + format}>
        {Object.entries({ 图片: ['PNG', 'JPEG'], 文档: ['PDF', 'Markdown'] }).map(
          ([group, names]) => (
            <GlassMenuGroup key={group}>
              <GlassMenuLabel>{group}</GlassMenuLabel>
              {names.map((name) => (
                <GlassMenuItem key={name} onSelect={() => setFormat(name)}>
                  {name}
                </GlassMenuItem>
              ))}
            </GlassMenuGroup>
          ),
        )}
      </ActionMenu>
    </Example>
  );
}
