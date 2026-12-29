import React, { useState } from 'react';

import { GlassLens } from '../../es';
import { Example } from '../_shared';

import './index.less';

const periods = ['日', '周', '月', '年'];
export default function Lens() {
  const [selected, setSelected] = useState(1);
  function move(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (selected + step + periods.length) % periods.length;
    setSelected(next);
    event.currentTarget.querySelectorAll('button')[next].focus();
  }
  return (
    <Example
      title="自定义统计周期"
      description="点击或拖动透镜切换选项。键盘聚焦后也可以按左右方向键。"
      column
    >
      <div
        className="lg-lens-track"
        data-glass-host=""
        role="radiogroup"
        aria-label="统计周期"
        onKeyDown={move}
      >
        <GlassLens value={selected} orientation="horizontal" surface="liquid" />
        {periods.map((period, index) => (
          <button
            type="button"
            key={period}
            role="radio"
            aria-checked={selected === index}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
          >
            {index === selected && <span data-glass-highlight="" aria-hidden="true" />}
            <strong>{period}</strong>
          </button>
        ))}
      </div>
      <output className="lg-result">按{periods[selected]}汇总</output>
    </Example>
  );
}
