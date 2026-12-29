import React, { useState } from 'react';

import { GlassCarouselControls, GlassCarouselNext, GlassCarouselPrevious } from '../../es';
import Gallery from '../GlassCarousel/Gallery';
import { Example } from '../_shared';

const cards = [
  ['清晨班', '第一场 · 08:00'],
  ['午间班', '第二场 · 12:00'],
  ['傍晚班', '第三场 · 17:00'],
];

export default function CarouselControlsExample() {
  const [simple, setSimple] = useState(false);

  return (
    <Example
      column
      title="课程排期"
      description="对比默认控制栏和仅有两个翻页按钮的精简控制栏，切换布局会保留当前场次。"
    >
      <Gallery label="课程排期" cards={cards} initial={2}>
        {simple ? (
          <GlassCarouselControls style={{ justifyContent: 'center' }}>
            <GlassCarouselPrevious aria-label="上一场" />
            <GlassCarouselNext aria-label="下一场" />
          </GlassCarouselControls>
        ) : (
          <GlassCarouselControls />
        )}
      </Gallery>
      <button type="button" className="lg-action" onClick={() => setSimple(!simple)}>
        {simple ? '恢复默认控制栏' : '只显示翻页按钮'}
      </button>
    </Example>
  );
}
