import React, { useState } from 'react';

import { GlassBadge } from '../../es';
import { Example } from '../_shared';

export default function BadgeDemo() {
  const [reserved, setReserved] = useState(false);
  const [speed, setSpeed] = useState(0.4);

  return (
    <>
      <Example
        title="展览预约状态"
        description="切换预约状态，观察徽标的文字、分隔点和滚动速度。将指针移到展览名称附近可加速滚动。"
        column
      >
        <div className="lg-row" style={{ position: 'relative', padding: 8 }} aria-live="polite">
          <strong>海洋摄影展</strong>
          <GlassBadge
            speed={reserved ? 0.2 : 0.5}
            dotColor={reserved ? '#9bffe3' : '#fae095'}
            tint={0.85}
          >
            {reserved ? '已预约' : '可预约'}
          </GlassBadge>
        </div>
        <button type="button" className="lg-action" onClick={() => setReserved(!reserved)}>
          {reserved ? '取消预约' : '预约周六场'}
        </button>
        <span className="lg-result" role="status">
          周六 14:00 · 剩余 {reserved ? 7 : 8} 个名额
        </span>
      </Example>
      <Example
        title="调节上新提示"
        description="对照两种滚动速度。设为 0 或开启系统减少动态效果偏好，可查看静止状态。"
        plain
        column
      >
        <div className="lg-row">
          <span className="lg-row" style={{ position: 'relative' }}>
            默认 <GlassBadge>上新</GlassBadge>
          </span>
          <span className="lg-row" style={{ position: 'relative' }}>
            自定{' '}
            <GlassBadge speed={speed} dotColor="#9bffe3" tint={0.6}>
              上新
            </GlassBadge>
          </span>
        </div>
        <label className="lg-row">
          <span className="lg-result">每秒 {speed.toFixed(1)} 圈</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={speed}
            onChange={(event) => setSpeed(event.target.valueAsNumber)}
          />
        </label>
      </Example>
    </>
  );
}
