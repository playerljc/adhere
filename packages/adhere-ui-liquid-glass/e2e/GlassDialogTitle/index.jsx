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

export default function DialogTitleExample() {
  const [count, setCount] = useState(2);
  const [approved, setApproved] = useState(0);
  return (
    <Example
      title="随勾选数量变化的标题"
      description="先调整待审核的稿件数，再打开对话框确认数量。"
      column
    >
      <label className="lg-row">
        待审核稿件
        <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
          {[1, 2, 5, 10].map((n) => (
            <option value={n} key={n}>
              {n} 篇
            </option>
          ))}
        </select>
      </label>
      <GlassDialog>
        <GlassDialogTrigger>提交审核</GlassDialogTrigger>
        <GlassDialogContent>
          <GlassDialogTitle>提交这 {count} 篇稿件？</GlassDialogTitle>
          <GlassDialogDescription>审核期间仍可查看历史版本。</GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>返回</GlassDialogClose>
            <GlassDialogClose variant="solid" onClick={() => setApproved(count)}>
              提交
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
      <output className="lg-result">上次提交 · {approved} 篇</output>
    </Example>
  );
}
