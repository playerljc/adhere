import React, { useState } from 'react';

import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from '../../es';
import { Example } from '../_shared';

export default function DialogContentExample() {
  const [frost, setFrost] = useState(12);
  return (
    <Example
      title="调整阅读面板"
      description="打开行程详情，移动滑块改变面板的背景模糊。关闭后保留本次设置。"
      column
    >
      <GlassDialog>
        <GlassDialogTrigger>查看行程</GlassDialogTrigger>
        <GlassDialogContent dim={0.22} tint={0.55} blur={frost}>
          <GlassDialogTitle>周六 · 西湖骑行</GlassDialogTitle>
          <GlassDialogDescription>
            上午九点在断桥入口集合，沿北山街骑行至曲院风荷。
          </GlassDialogDescription>
          <label style={{ display: 'grid', gap: 8 }}>
            背景模糊 · {frost} px
            <input
              type="range"
              min="0"
              max="30"
              value={frost}
              onChange={(event) => setFrost(Number(event.target.value))}
            />
          </label>
          <GlassDialogFooter>
            <GlassDialogClose variant="solid">完成</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
      <output className="lg-result">阅读面板 · {frost} px</output>
    </Example>
  );
}
