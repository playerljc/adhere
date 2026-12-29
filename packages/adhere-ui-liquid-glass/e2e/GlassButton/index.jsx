import React, { useState } from 'react';

import { GlassButton, Icon } from '../../es';
import { Example } from '../_shared';

const sizes = /** @type {const} */ (['sm', 'md', 'lg', 'xl']);

export default function ButtonDemo() {
  const [saved, setSaved] = useState(false);
  const [details, setDetails] = useState(false);
  const [size, setSize] = useState(/** @type {import('../../es').GlassButtonSize} */ ('md'));

  return (
    <>
      <Example
        title="收藏步行路线"
        description="点击收藏，再点一次移除。按住按钮轻轻拖动，松开后观察回弹。"
        column
      >
        <strong>海边栈道 · 3.2 公里</strong>
        <div className="lg-row">
          <GlassButton
            material="tinted"
            style={{ backgroundColor: '#006f66', color: '#fff' }}
            icon={<Icon name={saved ? 'check' : 'plus'} />}
            iconPosition="start"
            aria-pressed={saved}
            tempo="quick"
            onClick={() => setSaved(!saved)}
          >
            {saved ? '已收藏' : '收藏路线'}
          </GlassButton>
          <GlassButton
            surface="frosted"
            pull={false}
            aria-expanded={details}
            icon={<Icon name={details ? 'minus' : 'chevron-down'} />}
            onClick={() => setDetails(!details)}
          >
            {details ? '收起' : '详情'}
          </GlassButton>
        </div>
        {details && <span className="lg-result">从灯塔出发，沿木栈道步行约 45 分钟到达码头。</span>}
        <span className="lg-result" role="status">
          {saved ? '路线已加入周末清单' : '周末清单为空'}
        </span>
      </Example>
      <Example
        title="选择工具栏尺寸"
        description="四种尺寸共用同一种液态材质。选中的按钮会显示对勾。"
        column
      >
        <div className="lg-row">
          {sizes.map((value) => (
            <GlassButton
              key={value}
              size={value}
              surface="liquid"
              tint={size === value ? 0.8 : 0.25}
              aria-pressed={size === value}
              icon={size === value && <Icon name="check" />}
              onClick={() => setSize(value)}
            >
              {value.toUpperCase()}
            </GlassButton>
          ))}
        </div>
        <GlassButton disabled size={size}>
          当前尺寸 {size.toUpperCase()}
        </GlassButton>
      </Example>
    </>
  );
}
