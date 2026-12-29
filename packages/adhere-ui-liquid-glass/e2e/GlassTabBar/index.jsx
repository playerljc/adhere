import React, { useState } from 'react';

import { GlassTabBar, GlassTabBarPanel, Icon } from '../../es';
import { Example } from '../_shared';

const sections = [
  {
    value: 'discover',
    label: '发现',
    icon: <Icon name="sparkle" />,
    title: '今日推荐',
    detail: '城市漫步 · 沿河骑行 8 公里',
  },
  {
    value: 'notice',
    label: '提醒',
    icon: <Icon name="bell" />,
    title: '出发提醒',
    detail: '周六 09:30 在南门集合',
  },
  {
    value: 'saved',
    label: '已约',
    icon: <Icon name="check" />,
    title: '我的报名',
    detail: '河畔骑行 · 已预留 2 个名额',
  },
];

export default function TabBarExample() {
  const [liquid, setLiquid] = useState(false);

  return (
    <Example column title="活动中心" description="点按或拖动底部导航，切换活动、提醒和报名记录。">
      <GlassTabBar
        aria-label="活动中心"
        items={sections}
        defaultValue="discover"
        lens={liquid ? 'liquid' : 'frosted'}
        surface={liquid ? 'liquid' : 'hybrid'}
      >
        {sections.map((section) => (
          <GlassTabBarPanel
            key={section.value}
            value={section.value}
            style={{ textAlign: 'center' }}
          >
            <strong>{section.title}</strong>
            <div className="lg-result">{section.detail}</div>
          </GlassTabBarPanel>
        ))}
      </GlassTabBar>
      <button
        className="lg-action"
        type="button"
        aria-pressed={liquid}
        onClick={() => setLiquid(!liquid)}
      >
        {liquid ? '切换到磨砂透镜' : '切换到液态透镜'}
      </button>
    </Example>
  );
}
