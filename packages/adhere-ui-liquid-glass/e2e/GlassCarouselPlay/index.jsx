import React, { useState } from 'react';

import { GlassCarouselControls, GlassCarouselIndicators, GlassCarouselPlay } from '../../es';
import Gallery from '../GlassCarousel/Gallery';
import { Example } from '../_shared';

const cards = [
  ['海风', '自然放映 · 01'],
  ['晚霞', '自然放映 · 02'],
  ['星夜', '自然放映 · 03'],
];

export default function CarouselPlayExample() {
  const [playing, setPlaying] = useState(false);

  return (
    <Example
      column
      title="自然风景放映"
      description="点播放后将指针移出画廊，每 3 秒循环切换。鼠标悬停时暂缓，手动切换会停止放映。"
    >
      <Gallery label="自然风景放映" cards={cards} interval={3000} onPlayingChange={setPlaying} loop>
        <GlassCarouselControls style={{ justifyContent: 'center' }}>
          <GlassCarouselPlay labels={{ play: '开始放映', pause: '暂停放映' }} />
          <GlassCarouselIndicators count={cards.length} label={(n) => cards[n - 1][0]} />
        </GlassCarouselControls>
      </Gallery>
      <output className="lg-result">{playing ? '自动放映已开启' : '自动放映已关闭'}</output>
    </Example>
  );
}
