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

export default function DialogFooterExample() {
  const [choice, setChoice] = useState('正在编辑');
  return (
    <Example
      title="多项操作纵向排列"
      description="离开编辑器前选择保存、舍弃或继续编辑。纵向页脚将主要操作放在上方。"
      column
    >
      <GlassDialog alert>
        <GlassDialogTrigger>离开编辑器</GlassDialogTrigger>
        <GlassDialogContent>
          <GlassDialogTitle>如何处理未保存的更改？</GlassDialogTitle>
          <GlassDialogDescription>当前草稿为《夏日计划》。</GlassDialogDescription>
          <GlassDialogFooter stack>
            <GlassDialogClose onClick={() => setChoice('继续编辑')}>继续编辑</GlassDialogClose>
            <GlassDialogClose variant="destructive" onClick={() => setChoice('已舍弃修改')}>
              舍弃修改
            </GlassDialogClose>
            <GlassDialogClose variant="solid" onClick={() => setChoice('已保存草稿')}>
              保存并离开
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
      <output className="lg-result">{choice}</output>
    </Example>
  );
}
