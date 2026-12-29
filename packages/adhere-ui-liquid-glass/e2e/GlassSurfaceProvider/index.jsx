import React, { useState } from 'react';

import { GlassButton, GlassCard, GlassSurfaceProvider, GlassTabs, useGlassSurface } from '../../es';
import { Example } from '../_shared';

const surfaces = /** @type {const} */ ([
  { value: 'liquid', label: '液态' },
  { value: 'hybrid', label: '混合' },
  { value: 'frosted', label: '磨砂' },
]);
function Material() {
  const current = useGlassSurface();
  return (
    <GlassCard style={{ padding: 24 }}>
      <div className="lg-row">
        <strong>当前材质 · {current}</strong>
        <GlassButton>跟随材质</GlassButton>
        <GlassButton surface="liquid">固定液态</GlassButton>
      </div>
    </GlassCard>
  );
}

export default function Surface() {
  const [selected, setSelected] = useState('hybrid');
  const surface = surfaces.find((item) => item.value === selected).value;
  return (
    <Example
      title="区域材质"
      description="切换材质，比较继承上下文的卡片与按钮。最后一个按钮使用自己的 surface 属性。"
      column
    >
      <GlassTabs
        aria-label="选择材质"
        options={surfaces}
        value={surface}
        onValueChange={setSelected}
      />
      <GlassSurfaceProvider surface={surface}>
        <Material />
      </GlassSurfaceProvider>
    </Example>
  );
}
