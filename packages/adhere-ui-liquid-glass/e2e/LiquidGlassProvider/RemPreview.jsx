import React, { useEffect, useRef, useState } from 'react';

import { GlassButton, GlassInput, LiquidGlassProvider, defaultDimensions, useRem } from '../../es';
import breakPoints from './breakPoints.json';

function MeasuredControls({ height }) {
  const { breakPoint, rootValue, enabled, root, cssLength } = useRem();
  const output = cssLength(height);
  const [name, setName] = useState('春季展览');
  const button = useRef(null);
  const [measured, setMeasured] = useState('');
  const [rootSize, setRootSize] = useState('');

  useEffect(() => {
    // 实测组件的布局高度，避免用换算结果反推预览值。
    const observer = new ResizeObserver(([entry]) => {
      setMeasured(getComputedStyle(entry.target).height);
      setRootSize(getComputedStyle(document.documentElement).fontSize);
    });
    observer.observe(button.current, { box: 'border-box' });
    return () => observer.disconnect();
  }, [enabled, root]);

  return (
    <>
      <div className="lg-rem-stage">
        <GlassInput
          aria-label="展览名称"
          placeholder="输入名称后切换模式"
          value={name}
          onValueChange={setName}
          clearable={false}
        />
        <GlassButton ref={button} material="tinted" onClick={() => setName('')}>
          清空
        </GlassButton>
      </div>
      <dl className="lg-rem-readings">
        <div>
          <dt>匹配断点</dt>
          <dd>{enabled ? breakPoint ?? '固定宽度' : '未启用'}</dd>
        </div>
        <div>
          <dt>换算基准</dt>
          <dd>{rootValue ?? '—'}</dd>
        </div>
        <div>
          <dt>CSS 输出高度</dt>
          <dd>
            {typeof output === 'number'
              ? output + 'px'
              : Number(parseFloat(output).toFixed(6)) + 'rem'}
          </dd>
        </div>
        <div>
          <dt>实测按钮高度</dt>
          <dd>{measured || '—'}</dd>
        </div>
      </dl>
      {enabled && root === 'host' && (
        <p>
          宿主模式使用页面当前根字号 {rootSize}。若页面未按视口宽度设置根字号，控件可能很小。
          切换到局部模式可直接体验等比缩放。
        </p>
      )}
      {enabled && root === 'local' && (
        <p>局部模式根据视口宽度与根字号修正 rem 输出。改用宿主模式可查看直接除以换算基准的结果。</p>
      )}
    </>
  );
}

export default function RemPreview() {
  const [mode, setMode] = useState('local');
  const [width, setWidth] = useState('auto');
  const [height, setHeight] = useState(40);

  return (
    <section className="lg-rem">
      <h2>尺寸与断点</h2>
      <p>调整窗口宽度观察六档断点，或选择固定设计稿。设置只影响下方输入框和按钮。</p>
      <div className="lg-rem-editor">
        <label>
          单位模式
          <select value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="px">固定 px</option>
            <option value="host">宿主 rem</option>
            <option value="local">局部 rem</option>
          </select>
        </label>
        <label>
          设计稿宽度
          <select
            disabled={mode === 'px'}
            value={width}
            onChange={(event) => setWidth(event.target.value)}
          >
            <option value="auto">自动匹配断点</option>
            {Object.values(breakPoints).map(({ designWidth }) => (
              <option key={designWidth} value={designWidth}>
                {designWidth} px
              </option>
            ))}
          </select>
        </label>
        <label>
          控件高度 · {height} px
          <input
            type="range"
            aria-label="控件高度"
            min="28"
            max="64"
            value={height}
            onChange={(event) => setHeight(event.target.valueAsNumber)}
          />
        </label>
      </div>
      <LiquidGlassProvider
        rem={
          mode === 'px'
            ? false
            : {
                root: mode === 'host' ? 'host' : 'local',
                ...(width === 'auto' ? { breakPoints } : { designWidth: Number(width) }),
              }
        }
        theme={{
          token: { controlHeight: height, colorPrimary: '#176b57', colorTextLightSolid: '#fff' },
        }}
      >
        <MeasuredControls height={height} />
      </LiquidGlassProvider>
      <details>
        <summary>查看 breakPoints.json</summary>
        <pre>{JSON.stringify(breakPoints, null, 2)}</pre>
      </details>
      <details>
        <summary>查看组件默认尺寸（px）</summary>
        <pre>{JSON.stringify(defaultDimensions, null, 2)}</pre>
      </details>
    </section>
  );
}
