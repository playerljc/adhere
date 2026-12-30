import { ConfigProvider as AntConfigProvider } from 'antd';
import React, { useContext, useState } from 'react';

import { Context as AdhereContext } from '@baifendian/adhere-ui-configprovider/es/Context.js';

import {
  GlassButton,
  GlassCard,
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
  GlassDialogTrigger,
  GlassInput,
  GlassToaster,
  LiquidGlassProvider,
  RangeSlider,
  Switch,
  theme,
  toast,
  useLiquidGlass,
} from '../../es';
import { LiquidGlassProvider as HostProvider } from '../../es/integrations';
import IntlPreview from './IntlPreview';
import RemPreview from './RemPreview';

import './index.less';

function Sample({ local = false, onModeChange = undefined }) {
  const [updates, setUpdates] = useState(true);
  const [volume, setVolume] = useState(65);
  const { token } = theme.useToken();
  const api = useLiquidGlass();
  const title = local ? '局部主题' : '应用主题';
  const notify = () =>
    (local ? api.toast : toast).success(title + '已保存', { description: token.colorPrimary });

  return (
    <section className="lg-lab-panel" data-mode={token.mode}>
      <GlassCard surface="liquid" className="lg-lab-card">
        <header>
          <h3>{title}</h3>
          <code>
            <i style={{ background: token.colorPrimary }} />
            {token.colorPrimary}
          </code>
        </header>
        <GlassInput aria-label={title + '名称'} placeholder="输入名称，切换主题后保留" />
        <Switch label="接收更新" checked={updates} onChange={setUpdates} />
        <RangeSlider label="音量" value={volume} onChange={setVolume} />
        <footer>
          <GlassButton material="tinted" onClick={notify}>
            {local ? '局部通知' : '全局通知'}
          </GlassButton>
          <GlassDialog>
            <GlassDialogTrigger>查看配置</GlassDialogTrigger>
            <GlassDialogContent>
              <GlassDialogTitle>{title}</GlassDialogTitle>
              <GlassDialogDescription>
                {token.mode === 'dark' ? '深色' : '浅色'} · 模糊 {token.glassBlur} px · 折射{' '}
                {token.glassRefraction} 倍
              </GlassDialogDescription>
              {local && <GlassButton onClick={onModeChange}>切换面板明暗</GlassButton>}
              <GlassDialogClose>关闭</GlassDialogClose>
            </GlassDialogContent>
          </GlassDialog>
        </footer>
      </GlassCard>
    </section>
  );
}

export default function ThemeLab() {
  const context = useContext(AdhereContext);
  const [color, setColor] = useState('#176b57');
  const [adhereFirst, setAdhereFirst] = useState(false);
  const [dark, setDark] = useState(true);
  const [compact, setCompact] = useState(false);
  const [blur, setBlur] = useState(8);
  const [refraction, setRefraction] = useState(1.2);
  const [bounce, setBounce] = useState(0.35);
  const algorithm = dark ? theme.darkAlgorithm : theme.defaultAlgorithm;

  return (
    <div className="lg-lab">
      <div className="lg-lab-body">
        <p>第一张卡片跟随 Ant Design 或 Adhere 的主色。第二张卡片固定为紫色，可单独切换明暗。</p>
        <div className="lg-lab-editor">
          <label>
            <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
            Ant Design 主色
          </label>
          <Switch label="局部深色" checked={dark} onChange={setDark} />
          <Switch label="紧凑布局" checked={compact} onChange={setCompact} />
          <RangeSlider label="模糊半径" value={blur} onChange={setBlur} min={0} max={28} />
          <RangeSlider
            label="折射倍率"
            value={refraction}
            onChange={setRefraction}
            min={0}
            max={3}
            step={0.1}
          />
          <RangeSlider
            label="开关回弹"
            value={bounce}
            onChange={setBounce}
            min={0}
            max={0.9}
            step={0.05}
          />
        </div>
        <AdhereContext.Provider
          value={{ ...context, theme: { ...context.theme, colorPrimary: '#bd482d' } }}
        >
          <AntConfigProvider theme={{ token: { colorPrimary: color } }}>
            <HostProvider
              priority={adhereFirst ? ['adhere', 'antd'] : ['antd', 'adhere']}
              theme={{
                cssVar: true,
                algorithm: compact
                  ? [theme.defaultAlgorithm, theme.compactAlgorithm]
                  : theme.defaultAlgorithm,
                token: {
                  borderRadius: 18,
                  glassTint: 0.66,
                  glassBlur: blur,
                  glassRefraction: refraction,
                  colorTextLightSolid: '#fff',
                },
                components: {
                  Switch: { knobBounce: bounce },
                  GlassButton: { borderRadius: 12 },
                  GlassCard: { borderRadius: 28 },
                },
              }}
            >
              <div className="lg-lab-samples">
                <div className="lg-lab-column">
                  <Switch
                    label="优先使用 Adhere 主色"
                    checked={adhereFirst}
                    onChange={setAdhereFirst}
                  />
                  <Sample />
                </div>
                <LiquidGlassProvider
                  theme={{
                    algorithm: compact ? [algorithm, theme.compactAlgorithm] : algorithm,
                    token: { colorPrimary: '#8355ce' },
                    components: { GlassButton: { borderRadius: 24 } },
                  }}
                >
                  <Sample local onModeChange={() => setDark((d) => !d)} />
                </LiquidGlassProvider>
              </div>
              <GlassToaster />
            </HostProvider>
          </AntConfigProvider>
        </AdhereContext.Provider>
        <RemPreview />
        <IntlPreview />
      </div>
    </div>
  );
}
