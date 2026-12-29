import React from 'react';

import { GlassTabBar, GlassTabBarPanel, Icon } from '../../es';
import { Example } from '../_shared';

const notes = [
  { value: 'day', label: '日间', icon: <Icon name="sun" />, hint: '上午交付样册' },
  { value: 'night', label: '夜间', icon: <Icon name="moon" />, hint: '闭店前核对库存' },
];

export default function TabBarPanelExample() {
  return (
    <Example
      column
      title="交接便笺"
      description="给两个班次各写一句话，往返切换后输入内容依然保留。"
    >
      <GlassTabBar aria-label="交接班次" items={notes} defaultValue="day">
        {notes.map(({ value, label, hint }) => (
          <GlassTabBarPanel key={value} value={value} keepMounted>
            <label>
              <strong>{label}交接事项</strong>
              <textarea
                rows={3}
                placeholder={hint}
                style={{
                  display: 'block',
                  marginTop: 8,
                  maxWidth: '100%',
                  width: 240,
                  padding: 10,
                  border: '1px solid #93b4bd',
                  borderRadius: 12,
                  boxSizing: 'border-box',
                  resize: 'vertical',
                }}
              />
            </label>
          </GlassTabBarPanel>
        ))}
      </GlassTabBar>
    </Example>
  );
}
