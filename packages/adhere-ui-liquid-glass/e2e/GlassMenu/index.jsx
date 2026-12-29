import React, { useState } from 'react';

import {
  GlassMenu,
  GlassMenuCheckboxItem,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuSeparator,
  GlassMenuShortcut,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  GlassMenuTrigger,
} from '../../es';
import { Example } from '../_shared';

const notes = [
  { title: '访谈问题', owner: '苏晴', updated: 3 },
  { title: '研究报告', owner: '陈默', updated: 1 },
  { title: '测试记录', owner: '方林', updated: 2 },
];

export default function MenuExample() {
  const [order, setOrder] = useState('recent');
  const [authors, setAuthors] = useState(true);
  const [folder, setFolder] = useState('收件箱');
  const [copies, setCopies] = useState(0);
  const sorted = [...notes].sort((a, b) =>
    order === 'recent' ? b.updated - a.updated : a.title.localeCompare(b.title, 'zh-CN'),
  );

  function reset() {
    setAuthors(true);
    setOrder('recent');
  }

  return (
    <>
      <Example
        title="整理笔记列表"
        description="切换单选排序和作者列。菜单内按 Shift + R 可以恢复默认视图。"
        column
      >
        <GlassMenu>
          <GlassMenuTrigger>视图设置</GlassMenuTrigger>
          <GlassMenuContent
            align="center"
            onKeyDown={(event) => {
              if (event.shiftKey && event.key.toLowerCase() === 'r') {
                event.preventDefault();
                reset();
              }
            }}
          >
            <GlassMenuGroup>
              <GlassMenuLabel>排序方式</GlassMenuLabel>
              <GlassMenuRadioGroup aria-label="排序方式" value={order} onValueChange={setOrder}>
                <GlassMenuRadioItem value="recent">最近更新</GlassMenuRadioItem>
                <GlassMenuRadioItem value="title">标题拼音</GlassMenuRadioItem>
              </GlassMenuRadioGroup>
            </GlassMenuGroup>
            <GlassMenuSeparator />
            <GlassMenuCheckboxItem value="authors" checked={authors} onCheckedChange={setAuthors}>
              显示作者
            </GlassMenuCheckboxItem>
            <GlassMenuItem onSelect={reset}>
              恢复默认<GlassMenuShortcut>⇧ R</GlassMenuShortcut>
            </GlassMenuItem>
          </GlassMenuContent>
        </GlassMenu>
        <ol className="lg-result" aria-live="polite" style={{ margin: 0, paddingInlineStart: 20 }}>
          {sorted.map((note) => (
            <li key={note.title}>
              {note.title}
              {authors && ' · ' + note.owner}
            </li>
          ))}
        </ol>
      </Example>
      <Example
        title="通过子菜单移动笔记"
        description="展开“移动到”选择目标文件夹，也可以创建副本。当前文件夹不可重复选择。"
        column
      >
        <GlassMenu tempo="quick" surface="liquid">
          <GlassMenuTrigger>笔记操作</GlassMenuTrigger>
          <GlassMenuContent align="center">
            <GlassMenuItem onSelect={() => setCopies((count) => count + 1)}>创建副本</GlassMenuItem>
            <GlassMenuSub>
              <GlassMenuSubTrigger>移动到</GlassMenuSubTrigger>
              <GlassMenuSubContent>
                {['收件箱', '调研资料', '已归档'].map((name) => (
                  <GlassMenuItem
                    key={name}
                    disabled={folder === name}
                    onSelect={() => setFolder(name)}
                  >
                    {name}
                  </GlassMenuItem>
                ))}
              </GlassMenuSubContent>
            </GlassMenuSub>
          </GlassMenuContent>
        </GlassMenu>
        <output className="lg-result">
          {folder} / 访谈问题 · {copies} 个副本
        </output>
      </Example>
    </>
  );
}
