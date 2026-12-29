import React, { useState } from 'react';

import { GlassCarousel, GlassCarouselControls, GlassCarouselSlides } from '../../es';
import { Posters } from '../GlassCarousel/Gallery';
import { Example } from '../_shared';

const cards = [
  ['青绿', '春日色卡 · 01'],
  ['霞红', '春日色卡 · 02'],
  ['雾蓝', '春日色卡 · 03'],
];

export default function CarouselSlidesExample() {
  const [fade, setFade] = useState(true);
  const [bend, setBend] = useState(false);

  return (
    <Example
      column
      title="色卡预览窗口"
      description="拖动色卡观察窗口两端。可独立切换渐隐和折射，折射效果需要 WebGL2。"
    >
      <div className="lg-carousel-demo">
        <GlassCarousel aria-label="春日色卡" defaultPage={2} slideSize="min(60cqw, 230px)">
          <GlassCarouselSlides fade={fade} bend={bend}>
            <Posters cards={cards} />
          </GlassCarouselSlides>
          <GlassCarouselControls />
        </GlassCarousel>
        <div className="lg-row">
          <label>
            <input
              type="checkbox"
              checked={fade}
              onChange={(event) => setFade(event.target.checked)}
            />{' '}
            边缘渐隐
          </label>
          <label>
            <input
              type="checkbox"
              checked={bend}
              onChange={(event) => setBend(event.target.checked)}
            />{' '}
            边缘折射
          </label>
        </div>
      </div>
    </Example>
  );
}
