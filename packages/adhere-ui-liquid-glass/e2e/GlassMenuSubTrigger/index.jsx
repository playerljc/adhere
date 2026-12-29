import React, { useState } from 'react';

import {
  GlassMenuItem,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  Icon,
} from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuSubTriggerDemo() {
  const [language, setLanguage] = useState('简体中文');
  return (
    <Example
      title="用键盘打开子菜单"
      description="将焦点移到带箭头的行，按右方向键展开，左方向键返回。"
      column
    >
      <ActionMenu label="偏好设置" result={'界面语言 · ' + language}>
        <GlassMenuSub>
          <GlassMenuSubTrigger>
            <Icon name="settings" />
            选择语言
          </GlassMenuSubTrigger>
          <GlassMenuSubContent>
            {['简体中文', 'English', 'Português'].map((lang) => (
              <GlassMenuItem key={lang} onSelect={() => setLanguage(lang)}>
                {lang}
              </GlassMenuItem>
            ))}
          </GlassMenuSubContent>
        </GlassMenuSub>
      </ActionMenu>
    </Example>
  );
}
