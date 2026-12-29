import React, { useState } from 'react';

import { GlassLayer, Icon, Switch } from '../../es';
import { Example } from '../_shared';

import './index.less';

export default function Layer() {
  const [pull, setPull] = useState(true);
  const [count, setCount] = useState(0);
  return (
    <Example
      title="原生按钮的玻璃层"
      description="按住按钮拖动，松开时观察回弹。点击一次，计数和脉冲同时更新。"
      column
    >
      <button
        className="lg-layer-host"
        type="button"
        data-glass-host=""
        onClick={() => setCount((value) => value + 1)}
      >
        <GlassLayer pull={pull} pulse={count} surface="liquid" tint={0.52} blur={3} />
        <Icon name="sparkle" /> 点亮 {count} 次
      </button>
      <Switch label="允许拖动" checked={pull} onChange={setPull} />
    </Example>
  );
}
