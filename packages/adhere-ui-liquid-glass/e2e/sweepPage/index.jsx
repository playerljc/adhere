import React, { useState } from 'react';

import { GlassButton, useLiquidGlass } from '../../es';
import { Example } from '../_shared';

export default function Transition() {
  const [evening, setEvening] = useState(false);
  const { sweepFrom, sweepPage } = useLiquidGlass();
  const [edge, setEdge] = useState(/** @type {import('../../es').SweepFrom} */ ('center'));
  function turn(event) {
    const change = () => setEvening((value) => !value);
    const started = sweepPage({
      ...sweepFrom(event.currentTarget, edge),
      work: Promise.resolve(),
      change,
      colors: evening
        ? ['#1b568e', '#1c92cb', '#80d7ee', '#d4fff0']
        : ['#312664', '#7557b1', '#db94b3', '#ffdbb0'],
    });
    if (!started) change();
  }
  return (
    <Example
      title="从触点切换场景"
      description="支持 WebGL2 和视图过渡的环境会播放整页波纹。关闭动画或浏览器不支持时直接切换。"
    >
      <div
        className="lg-stack"
        style={{
          justifyItems: 'center',
          padding: 28,
          borderRadius: 24,
          color: evening ? 'white' : '#133856',
          background: evening
            ? 'linear-gradient(150deg,#271b58,#91598b)'
            : 'linear-gradient(150deg,#a5e8ff,#effede)',
        }}
      >
        <strong>{evening ? '暮色' : '晴空'}</strong>
        <label>
          转场起点{' '}
          <select
            value={edge}
            style={{ color: '#133856' }}
            onChange={(event) =>
              setEdge(/** @type {import('../../es').SweepFrom} */ (event.target.value))
            }
          >
            <option value="center">触点中心</option>
            <option value="start">逻辑起点</option>
            <option value="end">逻辑终点</option>
            <option value="left">固定左侧</option>
            <option value="right">固定右侧</option>
          </select>
        </label>
        <GlassButton onClick={turn}>{evening ? '切换到晴空' : '切换到暮色'}</GlassButton>
      </div>
    </Example>
  );
}
