import React, { useState } from 'react';

import {
  GlassCarousel,
  GlassCarouselControls,
  GlassCarouselIndicators,
  GlassCarouselItem,
  GlassCarouselNext,
  GlassCarouselPlay,
  GlassCarouselPrevious,
  GlassCarouselSlides,
} from '../../es';
import { Example } from '../_shared';
import { Poster, Posters } from './Gallery';

const cards = [
  ['湖岸晨雾', '06:20 · 东堤'],
  ['落日渡口', '18:15 · 西岸'],
  ['暮色山脊', '19:30 · 北峰'],
  ['林间小径', '08:00 · 南岭'],
];

export default function CarouselExample() {
  const [page, setPage] = useState(1);

  return (
    <>
      <Example
        title="城市取景手册"
        description="拖动海报、点选圆点或用左右箭头浏览。点击播放后移开指针，每 4 秒切换一次。"
      >
        <div className="lg-carousel-demo">
          <GlassCarousel aria-label="城市取景手册" interval={4000} loop onPageChange={setPage}>
            <GlassCarouselSlides fade={{ edge: '14cqw', blur: 6 }}>
              {cards.map(([title, caption], index) => (
                <GlassCarouselItem key={title} aria-label={title}>
                  <Poster title={title} caption={caption} index={index} />
                </GlassCarouselItem>
              ))}
            </GlassCarouselSlides>
            <GlassCarouselControls style={{ justifyContent: 'center' }}>
              <GlassCarouselPlay labels={{ play: '播放手册', pause: '暂停播放' }} />
              <GlassCarouselIndicators
                count={cards.length}
                label={(n) => `查看${cards[n - 1][0]}`}
              />
              <GlassCarouselPrevious aria-label="上一处取景地" />
              <GlassCarouselNext aria-label="下一处取景地" />
            </GlassCarouselControls>
          </GlassCarousel>
          <output className="lg-result">
            第 {page} 处 · {cards[page - 1].join(' · ')}
          </output>
        </div>
      </Example>
      <Example title="纵向画廊" description="上下滑动切换画面。纵向布局将翻页按钮放在画面右侧。">
        <div className="lg-carousel-demo" style={{ maxWidth: 380 }}>
          <GlassCarousel
            aria-label="纵向画廊"
            orientation="vertical"
            height="300px"
            slideSize="180px"
          >
            <GlassCarouselSlides>
              <Posters cards={cards} />
            </GlassCarouselSlides>
            <GlassCarouselControls>
              <GlassCarouselPrevious aria-label="向上翻页" />
              <GlassCarouselNext aria-label="向下翻页" />
            </GlassCarouselControls>
          </GlassCarousel>
        </div>
      </Example>
    </>
  );
}
