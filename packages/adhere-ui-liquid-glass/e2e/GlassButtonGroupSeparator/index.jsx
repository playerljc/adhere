import React, { useState } from 'react';

import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator } from '../../es';
import { Example } from '../_shared';

const tasks = ['校对标题', '复核插图', '补充摘要'];

export default function ButtonGroupSeparatorDemo() {
  const [current, setCurrent] = useState(0);
  const [done, setDone] = useState([]);
  const [vertical, setVertical] = useState(false);
  const completed = done.includes(current);

  return (
    <Example
      title="分开浏览和处理操作"
      description="分隔线把前后切换与任务操作分开。切换工具栏方向，分隔线也会跟着转向。"
      column
    >
      <strong role="status">
        {tasks[current]} · {completed ? '已完成' : '待处理'}
      </strong>
      <GlassButtonGroup
        size="sm"
        orientation={vertical ? 'vertical' : 'horizontal'}
        aria-label="稿件校对"
      >
        <GlassButtonGroupItem disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          上一项
        </GlassButtonGroupItem>
        <GlassButtonGroupItem
          disabled={current === tasks.length - 1}
          onClick={() => setCurrent(current + 1)}
        >
          下一项
        </GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem
          onClick={() =>
            setDone(completed ? done.filter((item) => item !== current) : [...done, current])
          }
        >
          {completed ? '撤销' : '完成'}
        </GlassButtonGroupItem>
      </GlassButtonGroup>
      <div className="lg-row">
        <span className="lg-result">
          已完成 {done.length} / {tasks.length} 项
        </span>
        <button type="button" className="lg-action" onClick={() => setVertical(!vertical)}>
          {vertical ? '横向排列' : '纵向排列'}
        </button>
      </div>
    </Example>
  );
}
