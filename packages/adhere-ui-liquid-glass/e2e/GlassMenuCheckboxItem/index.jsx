import React, { useState } from 'react';

import { GlassMenuCheckboxItem } from '../../es';
import ActionMenu from '../GlassMenu/ActionMenu';
import { Example } from '../_shared';

export default function GlassMenuCheckboxItemDemo() {
  const [visible, setVisible] = useState(['姓名', '部门']);
  return (
    <Example
      title="多选显示项"
      description="连续选择多个选项时菜单保持打开，按 Esc 或点击外部关闭。"
      column
    >
      <ActionMenu label="设置可见列" result={visible.join(' · ') || '未显示任何列'}>
        {['姓名', '部门', '城市'].map((field) => (
          <GlassMenuCheckboxItem
            key={field}
            value={field}
            checked={visible.includes(field)}
            onCheckedChange={(checked) =>
              setVisible(checked ? [...visible, field] : visible.filter((v) => v !== field))
            }
          >
            {field}
          </GlassMenuCheckboxItem>
        ))}
      </ActionMenu>
    </Example>
  );
}
