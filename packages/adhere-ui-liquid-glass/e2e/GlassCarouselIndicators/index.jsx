import React from 'react';

import { GlassCarouselControls, GlassCarouselIndicators } from '../../es';
import Gallery from '../GlassCarousel/Gallery';
import { Example } from '../_shared';

const chapters = [
  ['河流', '第一章'],
  ['灯火', '第二章'],
  ['群山', '第三章'],
  ['森林', '第四章'],
];

export default function CarouselIndicatorsExample() {
  return (
    <Example
      title="画册章节"
      description="点圆点直接跳到指定章节，也可以聚焦指示器后按 Home 或 End 跳到首尾。"
    >
      <Gallery label="画册章节" cards={chapters}>
        <GlassCarouselControls style={{ justifyContent: 'center' }}>
          <GlassCarouselIndicators
            count={chapters.length}
            aria-label="选择章节"
            label={(page) => `${chapters[page - 1][1]}，${chapters[page - 1][0]}`}
          />
        </GlassCarouselControls>
      </Gallery>
    </Example>
  );
}
