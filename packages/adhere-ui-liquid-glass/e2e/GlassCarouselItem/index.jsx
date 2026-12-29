import React from 'react';

import {
  GlassCarousel,
  GlassCarouselControls,
  GlassCarouselItem,
  GlassCarouselSlides,
} from '../../es';
import { Poster } from '../GlassCarousel/Gallery';
import { Example } from '../_shared';

const rooms = ['青湖厅', '落霞厅', '星空厅'];

export default function CarouselItemExample() {
  return (
    <Example
      title="选择会议室"
      description="每张卡片读取自己的选中状态。拖动或翻页时，只有当前会议室显示“已选”。"
    >
      <div className="lg-carousel-demo">
        <GlassCarousel aria-label="会议室" defaultPage={2}>
          <GlassCarouselSlides>
            {rooms.map((room, index) => (
              <GlassCarouselItem key={room} aria-label={room}>
                {({ active }) => (
                  <Poster title={room} caption={`可容纳 ${(index + 1) * 6} 人`} index={index}>
                    <span>{active ? '✓ 已选' : '可预约'}</span>
                  </Poster>
                )}
              </GlassCarouselItem>
            ))}
          </GlassCarouselSlides>
          <GlassCarouselControls />
        </GlassCarousel>
      </div>
    </Example>
  );
}
