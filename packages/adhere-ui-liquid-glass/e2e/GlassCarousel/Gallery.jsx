import React, { useState } from 'react';

import { GlassCarousel, GlassCarouselItem, GlassCarouselSlides } from '../../es';

import './posters.less';

export function Poster({ index, title, caption, children = null }) {
  return (
    <div className="lg-carousel-poster" data-palette={index % 4}>
      <span>{caption}</span>
      <strong>{title}</strong>
      {children}
    </div>
  );
}

export function Posters({ cards }) {
  return cards.map(([title, caption], index) => (
    <GlassCarouselItem key={title} aria-label={title}>
      <Poster title={title} caption={caption} index={index} />
    </GlassCarouselItem>
  ));
}

export default function Gallery({ cards, label, initial = 1, children, ...options }) {
  const [page, setPage] = useState(initial);

  return (
    <div className="lg-carousel-demo">
      <GlassCarousel aria-label={label} defaultPage={initial} onPageChange={setPage} {...options}>
        <GlassCarouselSlides>
          <Posters cards={cards} />
        </GlassCarouselSlides>
        {children}
      </GlassCarousel>
      <output className="lg-result">
        {page} / {cards.length} · {cards[page - 1][0]}
      </output>
    </div>
  );
}
