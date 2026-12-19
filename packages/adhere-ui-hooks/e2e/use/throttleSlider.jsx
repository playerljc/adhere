/**
 * @file 拖动价格滑块时限制估价请求频率。界面数值始终跟手，计算结果按节流周期更新。
 */
import React, { useRef, useState } from 'react';

import Hooks from '../../src';
import { Example, respond } from './shared';

export default function ThrottleSlider() {
  const [quantity, setQuantity] = useState(10); // 草稿数量不依赖接口返回速度。
  const calls = useRef(0); // 记录真正进入估价服务的次数。
  function estimate(count) {
    calls.current += 1;
    return respond({ count, amount: count * 12, number: calls.current }, 150);
  }

  const { data, reload, isValidate } = Hooks.use(estimate, [10], {
    throttleWait: 800, // 连续拖动期间，大约每 800 毫秒更新一次。
    throttleLeading: true, // 第一次拖动立即查询。
    throttleTrailing: true, // 手指松开后也要提交最后一次选择。
  });

  function change(event) {
    const count = Number(event.target.value); // 从输入控件读取数值而非字符串。
    setQuantity(count);
    // 被节流替换的调用会拒绝。真正的请求错误由 isValidate 分支提示。
    reload(count).catch(() => {});
  }

  return (
    <Example
      steps="持续拖动滑块几秒后停下，比较选择的数量、报价中的数量和请求编号。"
      expected="数量实时变化，报价按窗口更新。停止拖动后会补发末次调用，最终报价与所选数量一致。"
    >
      <label>
        选择 {quantity} 件{' '}
        <input
          type="range"
          min="1"
          max="100"
          value={quantity}
          onChange={change}
          aria-label="购买数量"
        />
      </label>
      {isValidate ? (
        <output>{data.message}</output>
      ) : (
        <output>
          {data
            ? '第 ' + data.number + ' 次报价 · ' + data.count + ' 件 · ¥' + data.amount
            : '正在获取初始报价'}
        </output>
      )}
    </Example>
  );
}
