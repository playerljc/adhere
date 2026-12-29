import React from 'react';

import { GlassCarouselControls, GlassCarouselNext, Icon } from '../../es';
import Gallery from '../GlassCarousel/Gallery';
import { Example } from '../_shared';

const routes = [
  ['水岸线', '骑行 · 6 公里'],
  ['旧城线', '步行 · 3 公里'],
  ['山脊线', '徒步 · 9 公里'],
];

export default function CarouselNextExample() {
  return (
    <Example
      title="发现周末路线"
      description="按自定义箭头浏览下一条路线。启用循环后，山脊线的下一条回到水岸线。"
    >
      <Gallery label="周末路线" cards={routes} loop>
        <GlassCarouselControls style={{ justifyContent: 'center' }}>
          <GlassCarouselNext aria-label="下一条路线">
            <Icon name="arrow-right" />
          </GlassCarouselNext>
        </GlassCarouselControls>
      </Gallery>
    </Example>
  );
}
