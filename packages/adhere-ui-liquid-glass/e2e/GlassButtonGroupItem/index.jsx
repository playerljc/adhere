import React, { useState } from 'react';

import { GlassButtonGroup, GlassButtonGroupItem, Icon } from '../../es';
import { Example } from '../_shared';

const actions = /** @type {const} */ ([
  { name: 'sparkle', label: '置顶' },
  { name: 'bell', label: '提醒' },
  { name: 'check', label: '已读' },
]);

export default function ButtonGroupItemDemo() {
  const [active, setActive] = useState(['提醒']);

  return (
    <Example
      title="收件箱快捷操作"
      description="将指针移到图标上或用方向键聚焦，查看按钮名称。每项都可单独开关。"
      column
    >
      <strong>项目周报 · 第 12 期</strong>
      <GlassButtonGroup aria-label="邮件标记">
        {actions.map(({ name, label }) => {
          const selected = active.includes(label);
          return (
            <GlassButtonGroupItem
              key={name}
              reveal={label}
              aria-pressed={selected}
              style={selected ? { background: '#006e65', color: '#fff' } : undefined}
              onClick={() =>
                setActive(selected ? active.filter((item) => item !== label) : [...active, label])
              }
            >
              <Icon name={name} />
            </GlassButtonGroupItem>
          );
        })}
      </GlassButtonGroup>
      <span className="lg-result" role="status">
        {active.length ? `已标记为${active.join('、')}` : '未添加标记'}
      </span>
    </Example>
  );
}
