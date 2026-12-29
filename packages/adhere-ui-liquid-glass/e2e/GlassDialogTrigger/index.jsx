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

export default function DialogTriggerExample() {
  const [selected, setSelected] = useState('');
  return (
    <Example
      title="选择交付格式"
      description="打开两个独立对话框。PDF 使用玻璃按钮，PNG 通过 asChild 复用已有按钮。"
      column
    >
      <div className="lg-row">
        {['PDF', 'PNG'].map((format) => (
          <GlassDialog key={format}>
            {format === 'PDF' ? (
              <GlassDialogTrigger size="sm">导出 PDF</GlassDialogTrigger>
            ) : (
              <GlassDialogTrigger asChild>
                <button type="button" className="lg-action">
                  导出 PNG
                </button>
              </GlassDialogTrigger>
            )}
            <GlassDialogContent>
              <GlassDialogTitle>使用 {format} 格式？</GlassDialogTitle>
              <GlassDialogDescription>
                {format === 'PDF'
                  ? '多页合并为单个文档，适合打印。'
                  : '每页保存为单独的图片，适合演示。'}
              </GlassDialogDescription>
              <GlassDialogFooter>
                <GlassDialogClose>返回</GlassDialogClose>
                <GlassDialogClose variant="solid" onClick={() => setSelected(format)}>
                  采用此格式
                </GlassDialogClose>
              </GlassDialogFooter>
            </GlassDialogContent>
          </GlassDialog>
        ))}
      </div>
      <output className="lg-result">{selected ? '交付格式 · ' + selected : '尚未选择格式'}</output>
    </Example>
  );
}
