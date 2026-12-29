import React, { useState } from 'react';

import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogIcon,
  GlassDialogTitle,
  GlassDialogTrigger,
} from '../../es';
import { Example } from '../_shared';

export default function DialogIconExample() {
  const [locked, setLocked] = useState(true);
  return (
    <Example
      title="切换文档访问范围"
      description="锁和链接图标提示不同的共享状态，标题同时说明操作含义。"
      column
    >
      <GlassDialog>
        <GlassDialogTrigger>共享设置</GlassDialogTrigger>
        <GlassDialogContent>
          <GlassDialogIcon style={{ color: locked ? '#08785f' : '#a24d0b' }}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              {locked ? (
                <path d="M8 11V7a4 4 0 0 1 8 0v4M5 11h14v10H5zM12 15v2" />
              ) : (
                <path d="M10 14l4-4M7 11l-2 2a4 4 0 0 0 6 6l2-2M17 13l2-2a4 4 0 0 0-6-6l-2 2" />
              )}
            </svg>
          </GlassDialogIcon>
          <GlassDialogTitle>{locked ? '仅成员可见' : '持链接者可见'}</GlassDialogTitle>
          <GlassDialogDescription>此设置只影响示例中的项目说明文档。</GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>保持不变</GlassDialogClose>
            <GlassDialogClose variant="solid" onClick={() => setLocked(!locked)}>
              {locked ? '开放链接' : '限制访问'}
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
      <output className="lg-result">{locked ? '私密文档' : '链接共享已开启'}</output>
    </Example>
  );
}
