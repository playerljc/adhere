import React, { useState } from 'react';

import { RangeSlider } from '../../es';
import { Example } from '../_shared';

export default function RangeSliderDemo() {
  const [volume, setVolume] = useState(60);
  const [muted, setMuted] = useState(false);
  const [budget, setBudget] = useState(500);

  return (
    <>
      <Example
        title="播放音量"
        description="拖动滑块，或聚焦后用方向键逐格调节。静音会禁用滑块并保留上一次设置。"
      >
        <div className="lg-stack">
          <RangeSlider
            label="媒体音量"
            startIcon="minus"
            endIcon="volume"
            size="lg"
            value={volume}
            onChange={setVolume}
            disabled={muted}
            restFrost={0.6}
            lensScale={0.85}
          />
          <div className="lg-row">
            <button
              className="lg-action"
              type="button"
              aria-pressed={muted}
              onClick={() => setMuted(!muted)}
            >
              {muted ? '取消静音' : '静音'}
            </button>
            <span className="lg-result" role="status">
              {muted ? '当前静音' : `输出音量 ${volume}%`}
            </span>
          </div>
        </div>
      </Example>
      <Example
        title="每晚住宿预算"
        description="细轨道的步长为 50 元。关闭内置数值显示，在结果区单独显示金额和匹配的房型。"
        plain
      >
        <div className="lg-stack">
          <RangeSlider
            label="价格上限"
            value={budget}
            min={200}
            max={1000}
            step={50}
            size="sm"
            color="#008269"
            showValue={false}
            onChange={setBudget}
          />
          <div className="lg-row">
            <strong>¥{budget} / 晚</strong>
            <button
              type="button"
              className="lg-action"
              disabled={budget === 500}
              onClick={() => setBudget(500)}
            >
              重置预算
            </button>
          </div>
          <span className="lg-result" role="status">
            {budget >= 800
              ? '可选标准房、庭院房和海景房'
              : budget >= 450
              ? '可选标准房和庭院房'
              : '可选标准房'}
          </span>
        </div>
      </Example>
    </>
  );
}
