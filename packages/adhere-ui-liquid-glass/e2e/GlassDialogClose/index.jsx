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

export default function DialogCloseExample() {
  const [status, setStatus] = useState('未同步');
  async function sync() {
    setStatus('同步中…');
    await new Promise((resolve) => setTimeout(resolve, 900));
    setStatus('已同步');
  }
  return (
    <Example
      title="操作完成后关闭"
      description="点“同步”模拟异步任务，按钮等待任务完成再关闭弹窗。稍后处理会立即关闭。"
      column
    >
      <GlassDialog>
        <GlassDialogTrigger>同步日程</GlassDialogTrigger>
        <GlassDialogContent>
          <GlassDialogTitle>同步本周日程？</GlassDialogTitle>
          <GlassDialogDescription>本地日历有 3 条更新。</GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose onClick={() => setStatus('已推迟')}>稍后处理</GlassDialogClose>
            <GlassDialogClose variant="solid" action={sync}>
              {status === '同步中…' ? status : '同步'}
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
      <output className="lg-result">{status}</output>
    </Example>
  );
}
