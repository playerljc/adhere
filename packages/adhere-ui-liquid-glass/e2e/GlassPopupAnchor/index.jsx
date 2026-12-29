import React, { useState } from 'react';

import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@ui-sdk/react/popover';

import { GlassPopupAnchor, GlassPopupSurface, Switch, useGlassPopup } from '../../es';
import { Example } from '../_shared';

import './index.less';

export default function Anchor() {
  const [match, setMatch] = useState(true);
  const popup = useGlassPopup({ matchWidth: match, opening: 'stretch' });
  return (
    <Example
      title="用原生锚点展开浮层"
      description="把 GlassPopupAnchor 放在触发器的第一个子节点。切换等宽模式后再次打开浮层。"
      column
    >
      <Popover>
        <PopoverTrigger className="lg-popup-trigger" data-glass-host="">
          <GlassPopupAnchor popup={popup} />
          <span>查看行程安排</span>
        </PopoverTrigger>
        <PopoverContent
          data-glass-popup=""
          data-glass-skip=""
          sideOffset={10}
          className="lg-popup-panel"
        >
          <GlassPopupSurface popup={popup} />
          <div data-glass-list="">
            <PopoverTitle>周五行程</PopoverTitle>
            <p>上午九点在东门集合</p>
            <PopoverClose className="lg-action">知道了</PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      <Switch label="与锚点等宽" checked={match} onChange={setMatch} />
    </Example>
  );
}
