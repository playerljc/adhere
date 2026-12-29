import React, { useState } from 'react';

import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupText } from '../../es';
import { Example } from '../_shared';

const notices = [
  '请在开场前 15 分钟到门厅签到。',
  '向工作人员出示预约码后领取导览耳机。',
  '离场前请将耳机归还至服务台。',
];

export default function ButtonGroupTextDemo() {
  const [page, setPage] = useState(0);

  return (
    <Example
      title="参观须知分页"
      description="中间的页码只用来显示进度。用方向键切换焦点时，会直接跳到另一个按钮。"
      column
    >
      <span role="status">{notices[page]}</span>
      <GlassButtonGroup aria-label="参观须知分页" material="tinted" loop={false}>
        <GlassButtonGroupItem disabled={page === 0} onClick={() => setPage(page - 1)}>
          上一页
        </GlassButtonGroupItem>
        <GlassButtonGroupText aria-live="polite">
          {page + 1} / {notices.length}
        </GlassButtonGroupText>
        <GlassButtonGroupItem
          disabled={page === notices.length - 1}
          onClick={() => setPage(page + 1)}
        >
          下一页
        </GlassButtonGroupItem>
      </GlassButtonGroup>
    </Example>
  );
}
