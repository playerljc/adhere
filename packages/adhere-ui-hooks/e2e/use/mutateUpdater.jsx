/**
 * @file 函数式 mutate 从最近的成功值计算新值。未提供缓存键时，只更新当前实例。
 */
import React from 'react';

import Hooks from '../../src';
import { Example, respond } from './shared';

async function loadCount() {
  await respond(null); // 模拟一次失败的计数查询，以便观察更新函数是否读到错误对象。
  throw new Error('计数查询失败');
}

function Counter({ title }) {
  const { data, isValidate, mutate, reset } = Hooks.use(loadCount); // 不传默认参数，初始不发请求。
  const add = (prev) => (prev ?? 0) + 1; // 尚无成功数据时 prev 为 null，从零开始计算。

  function addTwice() {
    mutate(add); // 先写入加一后的结果。
    mutate(add); // 同一次点击内立即读到上一步的新值，再增加一。
  }

  async function fail() {
    try {
      await reset(); // 清空当前显示后制造错误，原成功数值仍可供后续 mutate 使用。
    } catch {
      // 这里由 isValidate 渲染错误，调用方同时接住对应 Promise 的拒绝。
    }
  }

  return (
    <div>
      <output aria-live="polite">
        {title} · {isValidate ? data.message : data ?? '尚无数值'}
      </output>
      <div className="actions">
        <button type="button" onClick={() => mutate(add)}>
          加一
        </button>
        <button type="button" onClick={addTwice}>
          连续加两次
        </button>
        <button type="button" className="secondary" onClick={fail}>
          模拟查询失败
        </button>
      </div>
    </div>
  );
}

export default function MutateUpdater() {
  return (
    <Example
      steps="在计数器 A 点连续加两次，然后模拟查询失败。等错误出现后点加一，观察计数器 B。"
      expected="A 从空值变为 2。失败后再次更新会基于最近成功值变为 3，并清除错误。两个实例没有设置 cacheKey，B 的数值独立。"
    >
      <Counter title="计数器 A" />
      <Counter title="计数器 B" />
    </Example>
  );
}
