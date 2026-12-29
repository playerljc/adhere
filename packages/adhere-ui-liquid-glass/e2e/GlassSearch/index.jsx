import React, { useState } from 'react';

import { GlassSearch, Icon } from '../../es';
import { Example } from '../_shared';

const layers = [
  {
    value: 'events',
    label: '活动',
    icon: <Icon name="sparkle" />,
    items: [
      {
        value: 'walk',
        label: '湖畔夜游',
        description: '周五 19:00 · 东码头集合',
        keywords: ['散步', '游湖'],
      },
      { value: 'market', label: '周末市集', description: '周六 10:00 · 北广场' },
    ],
  },
  {
    value: 'places',
    label: '地点',
    icon: <Icon name="search" />,
    items: [
      { value: 'museum', label: '湖滨博物馆', description: '湖滨路 12 号 · 周一闭馆' },
      { value: 'teahouse', label: '竹林茶室', description: '南门步行 5 分钟' },
    ],
  },
];

const books = [
  { value: 'map', label: '城市地图集', description: '三层 · 地理书架' },
  { value: 'garden', label: '城市花园', description: '二层 · 园艺书架' },
  { value: 'light', label: '光影摄影课', description: '一层 · 艺术书架' },
];

const catalogue = [
  {
    value: 'books',
    label: '图书',
    icon: <Icon name="search" />,
    search: (query, signal) =>
      new Promise((resolve) => {
        const finish = () => resolve(books.filter((item) => item.label.includes(query.trim())));
        const timer = setTimeout(finish, 320);
        signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer);
            resolve([]);
          },
          { once: true },
        );
      }),
  },
];

export default function SearchExample() {
  const [destination, setDestination] = useState('尚未选择目的地');
  const [book, setBook] = useState('请选择一本书');

  return (
    <>
      <Example
        column
        title="城市指南"
        description="输入“湖”跨分类搜索，或在空输入框上停留，选择活动或地点。按回车确认高亮项。"
      >
        <GlassSearch
          label="搜索活动和地点"
          layers={layers}
          layersAfter={400}
          placeholder="搜索活动和地点"
          empty="没有匹配的活动或地点"
          onAction={(item, layer) =>
            setDestination(`${layer.label} · ${item.label} · ${item.description}`)
          }
        />
        <output className="lg-result">{destination}</output>
      </Example>
      <Example
        column
        title="馆藏检索"
        description="输入“城市”查看模拟异步结果。继续输入“花园”可缩小范围，选择图书后显示书架位置。"
      >
        <GlassSearch
          label="检索图书"
          layers={catalogue}
          placeholder="输入书名，如城市花园"
          empty="未找到相关图书"
          tempo="quick"
          arrive
          onAction={(item) => setBook(`《${item.label}》 · ${item.description}`)}
        />
        <output className="lg-result">{book}</output>
      </Example>
    </>
  );
}
