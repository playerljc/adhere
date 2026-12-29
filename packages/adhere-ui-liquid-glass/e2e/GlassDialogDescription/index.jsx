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

export default function DialogDescriptionExample() {
  const [full, setFull] = useState(false);
  return (
    <Example
      title="解释备份范围"
      description="在面板内勾选附件，描述会同步说明包含的内容和预计大小。"
      column
    >
      <GlassDialog>
        <GlassDialogTrigger>备份偏好</GlassDialogTrigger>
        <GlassDialogContent>
          <GlassDialogTitle>备份笔记</GlassDialogTitle>
          <GlassDialogDescription aria-live="polite">
            {full
              ? '包含正文、图片及音频附件，预计占用 182 MB。'
              : '只包含正文和标签，预计占用 4 MB。附件保留在原位置。'}
          </GlassDialogDescription>
          <label className="lg-row">
            <input
              type="checkbox"
              checked={full}
              onChange={(event) => setFull(event.target.checked)}
            />
            包含全部附件
          </label>
          <GlassDialogFooter>
            <GlassDialogClose variant="solid">完成</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
      <output className="lg-result">预计大小 · {full ? '182 MB' : '4 MB'}</output>
    </Example>
  );
}
