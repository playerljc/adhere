import React, { useState } from 'react';

import { Icon, iconNames } from '../../es';
import { Example } from '../_shared';

const labels = {
  sun: '日间',
  moon: '夜间',
  plus: '添加',
  minus: '减少',
  check: '确认',
  close: '关闭',
  search: '搜索',
  'arrow-right': '下一步',
  'chevron-down': '展开',
  settings: '设置',
  bell: '通知',
  volume: '音量',
  sparkle: '推荐',
};

export default function IconDemo() {
  const [name, setName] = useState(/** @type {import('../../es').IconName} */ ('bell'));
  const [size, setSize] = useState(32);
  const [stroke, setStroke] = useState(2);
  const [color, setColor] = useState('#174d92');

  return (
    <>
      <Example
        title="为快捷入口选择图标"
        description="点击图标更新预览。下方可以继续调整尺寸、描边和颜色。"
        column
      >
        <div className="lg-row" role="status" style={{ minHeight: 48 }}>
          <Icon name={name} size={size} strokeWidth={stroke} color={color} />
          <strong>{labels[name]}</strong>
          <code>{name}</code>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(68px, 1fr))',
            gap: 8,
            width: 'min(100%, 530px)',
          }}
        >
          {iconNames.map((value) => (
            <button
              type="button"
              key={value}
              className="lg-action"
              aria-pressed={name === value}
              style={{
                flexDirection: 'column',
                padding: '10px 4px',
                ...(name === value && { background: '#174d92', color: '#fff' }),
              }}
              onClick={() => setName(value)}
            >
              <Icon name={value} size={20} />
              {labels[value]}
            </button>
          ))}
        </div>
      </Example>
      <Example
        title="描边与尺寸"
        description="图标使用 24 × 24 的 SVG 坐标。调节中间的图标尺寸，与两侧的 16 和 40 像素图标对照。"
        column
        plain
      >
        <div className="lg-row" style={{ minHeight: 48 }}>
          <Icon name={name} size={16} color={color} strokeWidth={stroke} />
          <Icon name={name} size={size} color={color} strokeWidth={stroke} />
          <Icon name={name} size={40} color={color} strokeWidth={stroke} />
        </div>
        <label className="lg-row">
          尺寸 {size} px
          <input
            type="range"
            min="12"
            max="48"
            value={size}
            onChange={(event) => setSize(event.target.valueAsNumber)}
          />
        </label>
        <label className="lg-row">
          线宽 {stroke.toFixed(1)}
          <input
            type="range"
            min="1"
            max="4"
            step="0.5"
            value={stroke}
            onChange={(event) => setStroke(event.target.valueAsNumber)}
          />
        </label>
        <label className="lg-row">
          图标颜色
          <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
          <code>{color}</code>
        </label>
      </Example>
    </>
  );
}
