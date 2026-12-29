import React, { useState } from 'react';

import {
  GlassButton,
  GlassCard,
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
  GlassToaster,
  RangeSlider,
  Switch,
  toast,
} from '../../es';

import './index.less';

const initialBlur = 4;

export default function Basic() {
  const [dark, setDark] = useState(false);
  const [blur, setBlur] = useState(initialBlur);
  const theme = dark ? 'dark' : 'light';

  function reset() {
    setDark(false);
    setBlur(initialBlur);
    toast.success('已恢复默认外观');
  }

  function preview() {
    toast('液态玻璃', {
      description: `${dark ? '深' : '浅'}色背景 · 模糊半径 ${blur} px`,
    });
  }

  return (
    <div className="liquid-glass-demo" data-theme={theme}>
      <GlassCard className="liquid-glass-demo-card" surface="liquid" tint={0.64} blur={blur}>
        <div className="liquid-glass-demo-header">
          <h2>液态玻璃</h2>
          <Switch
            label="深色背景"
            labelSide="left"
            theme={theme}
            checked={dark}
            onChange={setDark}
          />
        </div>
        <RangeSlider
          label="模糊半径（px）"
          theme={theme}
          value={blur}
          min={0}
          max={20}
          onChange={setBlur}
        />
        <div className="liquid-glass-demo-actions">
          <GlassDialog>
            <GlassDialogTrigger>恢复默认</GlassDialogTrigger>
            <GlassDialogContent>
              <GlassDialogTitle>恢复默认外观？</GlassDialogTitle>
              <GlassDialogDescription>
                背景将切换为浅色，模糊半径将恢复为 {initialBlur} px。
              </GlassDialogDescription>
              <GlassDialogFooter>
                <GlassDialogClose>取消</GlassDialogClose>
                <GlassDialogClose variant="solid" onClick={reset}>
                  恢复默认
                </GlassDialogClose>
              </GlassDialogFooter>
            </GlassDialogContent>
          </GlassDialog>
          <GlassButton material="tinted" className="liquid-glass-demo-preview" onClick={preview}>
            预览通知
          </GlassButton>
        </div>
      </GlassCard>
      <GlassToaster title="通知" labels={{ less: '收起', clear: '全部清除' }} />
    </div>
  );
}
