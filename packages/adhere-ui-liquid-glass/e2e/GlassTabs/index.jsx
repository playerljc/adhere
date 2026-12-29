import React, { useState } from 'react';

import { GlassTabs, Icon } from '../../es';
import { Example } from '../_shared';

const periods = [
  { value: 'day', label: '今天', count: 126, returning: 34 },
  { value: 'week', label: '本周', count: 872, returning: 215 },
  { value: 'month', label: '本月', count: 3462, returning: 903 },
];

const shifts = [
  { value: 'morning', icon: <Icon name="sun" />, label: '早班', hours: '08:00 – 14:00' },
  { value: 'evening', icon: <Icon name="moon" />, label: '晚班', hours: '14:00 – 20:00' },
];

export default function TabsExample() {
  const [period, setPeriod] = useState('week');
  const [shift, setShift] = useState('morning');
  const report = periods.find((item) => item.value === period);

  return (
    <>
      <Example column title="门店客流" description="切换统计周期，查看来访人数和回访人数。">
        <GlassTabs
          aria-label="统计周期"
          value={period}
          onValueChange={setPeriod}
          options={periods}
        />
        <output className="lg-result">
          {report.label}到店 {report.count} 人，其中 {report.returning} 人为回访顾客
        </output>
      </Example>
      <Example title="值班安排" description="纵向排列带图标的选项，也可以用上下方向键切换。">
        <GlassTabs
          aria-label="值班班次"
          orientation="vertical"
          surface="liquid"
          options={shifts}
          size="sm"
          value={shift}
          onValueChange={setShift}
        />
        <output className="lg-result">{shifts.find((item) => item.value === shift).hours}</output>
      </Example>
    </>
  );
}
