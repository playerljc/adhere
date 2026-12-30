import React, { useState } from 'react';

import { GlassSlideToConfirm, Icon } from '../../es';
import { Example } from '../_shared';

export default function SlideToConfirmDemo() {
  const [checked, setChecked] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [released, setReleased] = useState(false);

  return (
    <>
      <Example
        title="逐件核验包裹"
        description="拖动滑块到轨道另一端，或聚焦后按住空格或回车。每次模拟核验一件，成功后自动复位。"
      >
        <div className="lg-stack">
          <strong style={{ textAlign: 'center' }}>出库批次 · A-108</strong>
          <GlassSlideToConfirm
            pendingLabel="核验中"
            successLabel="核验通过"
            resetAfter={1400}
            mirror
            onConfirm={async () => {
              await new Promise((resolve) => setTimeout(resolve, 750));
              setChecked((value) => value + 1);
            }}
          >
            滑动核验下一件
          </GlassSlideToConfirm>
          <span className="lg-result" role="status">
            累计核验 {checked} 件
          </span>
        </div>
      </Example>
      <Example
        title="交接前解锁"
        description="先确认交接清单，再滑动到约四分之三处松手。本例关闭填充和扫光，确认后保持完成状态。"
        plain
      >
        <div className="lg-stack">
          <label className="lg-row">
            <input
              type="checkbox"
              checked={unlocked}
              disabled={released}
              onChange={(event) => setUnlocked(event.target.checked)}
            />
            已核对交接清单
          </label>
          <GlassSlideToConfirm
            key={unlocked ? 'unlocked' : 'locked'}
            size="sm"
            threshold={0.75}
            icon={<Icon name="arrow-right" />}
            fill={false}
            hint={false}
            shimmer={false}
            disabled={!unlocked}
            successLabel="交接完成"
            onConfirm={() => setReleased(true)}
          >
            滑动确认交接
          </GlassSlideToConfirm>
          <div className="lg-row">
            <span className="lg-result" role="status">
              {released ? '已交接' : unlocked ? '等待滑动确认' : '等待核对'}
            </span>
            <button
              type="button"
              className="lg-action"
              disabled={!released}
              onClick={() => {
                setUnlocked(false);
                setReleased(false);
              }}
            >
              重新演示
            </button>
          </div>
        </div>
      </Example>
    </>
  );
}
