import React from 'react';

import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@ui-sdk/react/popover';

import { GlassPopupAnchor, GlassPopupSurface, GlassPopupText, useGlassPopup } from '../../es';
import { Example } from '../_shared';

import '../GlassPopupAnchor/index.less';

export default function Text() {
  const popup = useGlassPopup({ opening: 'morph', from: 'top' });
  return (
    <Example title="标签逐字回弹" description="打开提醒后点击关闭，观察触发器上两段文字依次出现。">
      <Popover>
        <PopoverTrigger className="lg-popup-trigger" data-glass-host="">
          <GlassPopupAnchor popup={popup} />
          <span>
            <GlassPopupText>明天</GlassPopupText>{' '}
            <GlassPopupText delay={0.15}>提醒我</GlassPopupText>
          </span>
        </PopoverTrigger>
        <PopoverContent
          data-glass-popup=""
          data-glass-skip=""
          side="bottom"
          sideOffset={-48}
          className="lg-popup-panel"
        >
          <GlassPopupSurface popup={popup} />
          <div data-glass-list="">
            <PopoverTitle>明天上午九点</PopoverTitle>
            <p>提醒你整理本周的工作记录。</p>
            <PopoverClose className="lg-action">关闭</PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </Example>
  );
}
