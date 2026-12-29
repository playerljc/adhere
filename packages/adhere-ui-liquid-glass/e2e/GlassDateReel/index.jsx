import React, { useState } from 'react';

import { GlassDateReel } from '../../es';
import { Example } from '../_shared';

export default function DateReelExample() {
  const [date, setDate] = useState('2027-04-17');
  const [time, setTime] = useState('10:30');

  return (
    <>
      <Example
        column
        title="选择参观日期"
        description="拖动或滚动各列，选择春季展期内的日期。聚焦后也可以按上下方向键。"
      >
        <GlassDateReel
          aria-label="参观日期"
          mode="date"
          locale="zh-CN"
          min="2027-03-01"
          max="2027-05-31"
          value={date}
          onValueChange={setDate}
        />
        <div className="lg-row">
          <output className="lg-result">{date || '请选择日期'}</output>
          <button type="button" className="lg-action" onClick={() => setDate('2027-03-01')}>
            回到开幕日
          </button>
        </div>
      </Example>
      <Example
        column
        title="预约入场时段"
        description="按 15 分钟选择入场时间，下方汇总两个滚轮的预约结果。"
      >
        <GlassDateReel
          aria-label="入场时间"
          mode="time"
          hourCycle={24}
          minuteStep={15}
          min="09:00"
          max="17:00"
          value={time}
          onValueChange={setTime}
          intro={false}
        />
        <output className="lg-result">
          {date && time ? `预约入场 · ${date} ${time}` : '请选择完整的日期和时间'}
        </output>
      </Example>
    </>
  );
}
