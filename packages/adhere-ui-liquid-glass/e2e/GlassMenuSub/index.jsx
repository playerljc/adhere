import React, { useState } from 'react';

import { GlassMenuItem, GlassMenuSub, GlassMenuSubContent, GlassMenuSubTrigger } from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuSubDemo() {
  const [path, setPath] = useState('收件箱');
  return (
    <Example title="分层归档" description="展开任一子菜单，将文档放入指定位置。" column>
      <ActionMenu label="移动到" result={'所在目录 · ' + path}>
        {['个人', '团队'].map((space) => (
          <GlassMenuSub key={space}>
            <GlassMenuSubTrigger>{space}</GlassMenuSubTrigger>
            <GlassMenuSubContent>
              {['草稿', '归档'].map((folder) => (
                <GlassMenuItem key={folder} onSelect={() => setPath(space + ' / ' + folder)}>
                  {folder}
                </GlassMenuItem>
              ))}
            </GlassMenuSubContent>
          </GlassMenuSub>
        ))}
      </ActionMenu>
    </Example>
  );
}
