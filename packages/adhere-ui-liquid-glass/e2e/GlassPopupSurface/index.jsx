import React, { useState } from 'react';

import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@ui-sdk/react/popover';

import { GlassPopupAnchor, GlassPopupSurface, useGlassPopup } from '../../es';
import { Example } from '../_shared';

import '../GlassPopupAnchor/index.less';

export default function Surface() {
  const [quality, setQuality] = useState('原图');
  const popup = useGlassPopup({ opening: 'grow', surface: 'liquid' });
  return (
    <Example
      title="从按钮生长的面板"
      description="锚点和浮层使用同一个 popup，选择图片质量后收起面板。"
      column
    >
      <Popover>
        <PopoverTrigger data-glass-host="" className="lg-popup-trigger">
          <GlassPopupAnchor popup={popup} />
          <span>图片质量</span>
        </PopoverTrigger>
        <PopoverContent
          data-glass-popup=""
          data-glass-skip=""
          sideOffset={8}
          className="lg-popup-panel"
        >
          <GlassPopupSurface popup={popup} />
          <div data-glass-list="">
            <PopoverTitle>选择质量</PopoverTitle>
            {['原图', '高清', '压缩'].map((item) => (
              <PopoverClose
                key={item}
                data-glass-item=""
                className="lg-action"
                onClick={() => setQuality(item)}
              >
                {quality === item ? '✓ ' : ''}
                {item}
              </PopoverClose>
            ))}
          </div>
        </PopoverContent>
      </Popover>
      <output className="lg-result">导出质量 · {quality}</output>
    </Example>
  );
}
