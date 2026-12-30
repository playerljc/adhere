import { ConfigProvider } from 'antd';
import React, { useState } from 'react';

import {
  GlassButton,
  GlassInput,
  GlassSlideToConfirm,
  LiquidGlassProvider,
  RangeSlider,
  Switch,
  theme,
  useDirection,
  useLiquidGlass,
  useRem,
} from '../../es';
import { LiquidGlassProvider as HostProvider } from '../../es/integrations';
import breakPoints from './breakPoints.json';

function Sample({ name, override = false }) {
  const { direction, isRTL } = useDirection();
  const { enabled, breakPoint } = useRem();
  const { toast } = useLiquidGlass();
  const { token } = theme.useToken();
  const [value, setValue] = useState(35);

  return (
    <article className="lg-direction-sample" data-direction={direction} data-mode={token.mode}>
      <header>
        <h3>{name}</h3>
        <output dir="ltr">
          {direction.toUpperCase()} · {enabled ? breakPoint || 'rem' : 'px'}
        </output>
      </header>
      <div className="lg-direction-flow" dir={direction}>
        <span>起点</span>
        <span aria-hidden="true">{isRTL ? '⟵' : '⟶'}</span>
        <span>终点</span>
      </div>
      <GlassInput
        aria-label={name + '输入'}
        placeholder="输入后切换方向"
        defaultValue="Glass 2026"
      />
      <Switch label="接收提醒" labelSide="end" />
      <RangeSlider label="音量" value={value} onChange={setValue} />
      <GlassButton onClick={() => toast.success(name + ' · 已保存')}>显示局部通知</GlassButton>
      <GlassSlideToConfirm
        dir={override ? 'ltr' : undefined}
        onConfirm={() => {
          toast.success(name + ' · 已确认');
        }}
        resetAfter={1400}
        successLabel="已确认"
      >
        {override ? '固定向右确认' : isRTL ? '向左滑动确认' : '向右滑动确认'}
      </GlassSlideToConfirm>
    </article>
  );
}

export default function DirectionPreview({ language, languages, onLanguageChange }) {
  const [host, setHost] = useState('');
  const [localeFirst, setLocaleFirst] = useState(false);
  const [dark, setDark] = useState(false);
  const [compact, setCompact] = useState(false);
  const algorithm = dark ? theme.darkAlgorithm : theme.defaultAlgorithm;
  const [wrapper, setWrapper] = useState(false);
  const [unit, setUnit] = useState('px');
  const [fixed, setFixed] = useState(false);
  const [override, setOverride] = useState(false);

  return (
    <section className="lg-direction">
      <h2>RTL 与方向继承</h2>
      <p>
        顶部“示例方向”保持跟随时，切换到阿拉伯语并把宿主设为
        LTR。比较三个区域，再交换宿主与语言的优先级。
      </p>
      <div className="lg-direction-settings">
        <label>
          当前语言
          <select
            aria-label="方向示例语言"
            value={language || 'zh_CN'}
            onChange={onLanguageChange}
            disabled={!language}
          >
            {Object.entries(languages).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Antd 方向
          <select value={host} onChange={(e) => setHost(e.target.value)}>
            <option value="">未指定</option>
            <option value="ltr">LTR</option>
            <option value="rtl">RTL</option>
          </select>
        </label>
        <label>
          尺寸模式
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="px">固定 px</option>
            <option value="breakpoints">六档断点</option>
            <option value="fixed">固定 1440 设计稿</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={localeFirst}
            onChange={(e) => setLocaleFirst(e.target.checked)}
          />
          语言优先
        </label>
        <label>
          <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} />
          深色主题
        </label>
        <label>
          <input type="checkbox" checked={wrapper} onChange={(e) => setWrapper(e.target.checked)} />
          增加方向容器
        </label>
        <label>
          <input type="checkbox" checked={fixed} onChange={(e) => setFixed(e.target.checked)} />
          固定区使用 RTL
        </label>
        <label>
          <input
            type="checkbox"
            checked={override}
            onChange={(e) => setOverride(e.target.checked)}
          />
          滑动确认固定 LTR
        </label>
        <label>
          <input type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)} />
          紧凑布局
        </label>
      </div>
      <ConfigProvider direction={host === 'rtl' || host === 'ltr' ? host : undefined}>
        <HostProvider
          wrapper={wrapper}
          directionPriority={localeFirst ? ['locale', 'host'] : ['host', 'locale']}
          theme={{ algorithm: compact ? [algorithm, theme.compactAlgorithm] : algorithm }}
          rem={
            unit === 'px'
              ? false
              : unit === 'fixed'
              ? { root: 'local', designWidth: 1440 }
              : { root: 'local', breakPoints }
          }
        >
          <div className="lg-direction-grid">
            <LiquidGlassProvider>
              <Sample name="继承" override={override} />
            </LiquidGlassProvider>
            <LiquidGlassProvider direction="auto">
              <Sample name="跟随语言" override={override} />
            </LiquidGlassProvider>
            <LiquidGlassProvider direction={fixed ? 'rtl' : 'ltr'}>
              <Sample name="固定方向" override={override} />
            </LiquidGlassProvider>
          </div>
        </HostProvider>
      </ConfigProvider>
    </section>
  );
}
