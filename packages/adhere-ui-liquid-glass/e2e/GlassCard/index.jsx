import React, { useState } from 'react';

import { GlassCard, RangeSlider } from '../../es';
import { Example } from '../_shared';

const surfaces = { frosted: '磨砂', clear: '透明', hybrid: '混合', liquid: '液态' };

export default function Cards() {
  const [blur, setBlur] = useState(6);
  return (
    <>
      <Example title="四种表面" description="相同背景下比较边缘的高光和卡片后方的纹理。">
        {/** @type {const} */ (['frosted', 'clear', 'hybrid', 'liquid']).map((surface) => (
          <GlassCard key={surface} surface={surface} style={{ width: 138, padding: '20px 24px' }}>
            <strong>{surfaces[surface]}</strong>
            <br />
            <code>{surface}</code>
          </GlassCard>
        ))}
      </Example>
      <Example
        title="可调磨砂"
        description="调整液态卡片的模糊半径，设为零可看到清晰的背景。"
        column
      >
        <GlassCard
          surface="liquid"
          blur={blur}
          tint={0.42}
          style={{ padding: 24, width: 'min(100%, 340px)' }}
        >
          <div className="lg-stack">
            <strong>背景模糊 · {blur} px</strong>
            <RangeSlider label="模糊半径" min={0} max={24} value={blur} onChange={setBlur} />
          </div>
        </GlassCard>
      </Example>
    </>
  );
}
