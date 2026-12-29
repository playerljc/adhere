import React, { useState } from 'react';

import { GlassStyles } from '../../es';
import { Example } from '../_shared';

export default function Styles() {
  const [round, setRound] = useState(0);
  return (
    <Example
      title="原生元素的入场动画"
      description="GlassStyles 注入公共样式。点击重播，勾选路径会重新绘制，文字从模糊过渡到清晰。"
      column
    >
      <GlassStyles />
      <div key={round} className="lg-row">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#146953"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path data-glass-draw="" d="M4 13l5 5L20 6" />
        </svg>
        <strong data-glass-in="">同步完成</strong>
      </div>
      <button type="button" className="lg-action" onClick={() => setRound((value) => value + 1)}>
        重播动画
      </button>
    </Example>
  );
}
