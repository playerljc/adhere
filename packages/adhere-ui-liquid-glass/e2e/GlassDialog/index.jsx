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
  GlassInput,
} from '../../es';
import { Example } from '../_shared';

export default function DialogExample() {
  const [name, setName] = useState('春季设计稿');
  const [draft, setDraft] = useState(name);
  const [archived, setArchived] = useState(false);

  return (
    <>
      <Example
        title="重命名项目"
        description="编辑项目名称后保存。取消或按 Esc 关闭时保留原名称。"
        column
      >
        <GlassDialog
          onOpenChange={(open) => {
            if (open) setDraft(name);
          }}
        >
          <GlassDialogTrigger>重命名</GlassDialogTrigger>
          <GlassDialogContent>
            <GlassDialogTitle>修改项目名称</GlassDialogTitle>
            <GlassDialogDescription>新名称将显示在项目列表中。</GlassDialogDescription>
            <GlassInput
              aria-label="项目名称"
              value={draft}
              maxLength={24}
              onValueChange={setDraft}
              clearLabel="清空项目名称"
            />
            <GlassDialogFooter>
              <GlassDialogClose>取消</GlassDialogClose>
              <GlassDialogClose
                variant="solid"
                disabled={!draft.trim()}
                onClick={() => setName(draft.trim())}
              >
                保存
              </GlassDialogClose>
            </GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
        <output className="lg-result" style={{ overflowWrap: 'anywhere' }}>
          项目名称 · {name}
        </output>
      </Example>
      <Example
        title="归档项目"
        description="警示对话框让用户明确选择是否归档。归档后可通过同一入口恢复。"
        column
      >
        <GlassDialog alert>
          <GlassDialogTrigger>{archived ? '恢复项目' : '归档项目'}</GlassDialogTrigger>
          <GlassDialogContent dim={0.45}>
            <GlassDialogIcon>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M3 4h18v5H3zM5 9v11h14V9M9 13h6" />
              </svg>
            </GlassDialogIcon>
            <GlassDialogTitle>
              {archived ? '重新加入工作区？' : '将项目移至归档？'}
            </GlassDialogTitle>
            <GlassDialogDescription>
              {archived ? '恢复后可以继续编辑文件。' : '归档后项目只读，原有文件将保留。'}
            </GlassDialogDescription>
            <GlassDialogFooter>
              <GlassDialogClose>取消</GlassDialogClose>
              <GlassDialogClose
                variant={archived ? 'solid' : 'destructive'}
                onClick={() => setArchived(!archived)}
              >
                {archived ? '恢复' : '确认归档'}
              </GlassDialogClose>
            </GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
        <output className="lg-result">{archived ? '归档区 · 只读' : '工作区 · 可编辑'}</output>
      </Example>
    </>
  );
}
