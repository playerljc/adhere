import React, { useState } from 'react';

import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassButtonGroupText,
  Icon,
} from '../../es';
import { Example } from '../_shared';

const floors = ['3 楼 · 摄影展', '2 楼 · 油画展', '1 楼 · 服务台'];

export default function ButtonGroupDemo() {
  const [zoom, setZoom] = useState(100);
  const [floor, setFloor] = useState(2);

  return (
    <>
      <Example
        title="阅读缩放"
        description="使用加减按钮调整字号，或按左右方向键移动焦点。分隔线右侧可恢复原始大小。"
        column
      >
        <span style={{ fontSize: `${zoom}%` }}>城市漫步手册</span>
        <GlassButtonGroup aria-label="阅读缩放" tempo="quick">
          <GlassButtonGroupItem
            aria-label="缩小"
            disabled={zoom === 75}
            onClick={() => setZoom(zoom - 25)}
          >
            <Icon name="minus" />
          </GlassButtonGroupItem>
          <GlassButtonGroupText aria-live="polite">{zoom}%</GlassButtonGroupText>
          <GlassButtonGroupItem
            aria-label="放大"
            disabled={zoom === 150}
            onClick={() => setZoom(zoom + 25)}
          >
            <Icon name="plus" />
          </GlassButtonGroupItem>
          <GlassButtonGroupSeparator />
          <GlassButtonGroupItem disabled={zoom === 100} onClick={() => setZoom(100)}>
            还原
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </Example>
      <Example
        title="展馆楼层"
        description="竖向工具栏使用上下方向键移动焦点，到达边界后停止。按回车选择楼层。"
        column
      >
        <GlassButtonGroup
          aria-label="展馆楼层"
          orientation="vertical"
          loop={false}
          surface="frosted"
          size="lg"
        >
          {floors.map((name, index) => (
            <GlassButtonGroupItem
              key={name}
              aria-pressed={floor === index}
              onClick={() => setFloor(index)}
              style={{ background: floor === index ? '#fff' : undefined }}
            >
              {name}
            </GlassButtonGroupItem>
          ))}
        </GlassButtonGroup>
        <span className="lg-result" role="status">
          当前位置为 {floors[floor]}
        </span>
      </Example>
    </>
  );
}
