import React from 'react';

import { GlassCarouselControls, GlassCarouselPrevious } from '../../es';
import Gallery from '../GlassCarousel/Gallery';
import { Example } from '../_shared';

const archive = [
  ['春季刊', '第 1 期'],
  ['夏季刊', '第 2 期'],
  ['秋季刊', '第 3 期'],
  ['冬季刊', '第 4 期'],
];

export default function CarouselPreviousExample() {
  return (
    <Example
      title="翻阅往期杂志"
      description="从最新一期往前翻，回到春季刊后无法再往前。向左滑动可重新查看后面的期刊。"
    >
      <Gallery label="往期杂志" cards={archive} initial={archive.length}>
        <GlassCarouselControls style={{ justifyContent: 'center' }}>
          <GlassCarouselPrevious aria-label="查看上一期" />
        </GlassCarouselControls>
      </Gallery>
    </Example>
  );
}
