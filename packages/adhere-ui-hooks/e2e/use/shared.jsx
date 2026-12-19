/**
 * @file 所有示例共用的操作说明和展示区域。这里只负责排版，具体请求配置写在各自的示例文件里。
 */
import React from 'react';

// 模拟一次有延迟的成功响应，无需后端。可传入不同耗时来复现先发后到的情形。
export function respond(value, delay = 700) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), delay);
  });
}

// 每个用例都把操作、预期与实际界面放在一起，方便对照验证。
export function Example({ steps, expected, children }) {
  return (
    <>
      <div className="use-guide">
        <section>
          <h3>试一试</h3>
          <div>{steps}</div>
        </section>
        <section>
          <h3>预期结果</h3>
          <div>{expected}</div>
        </section>
      </div>
      <section className="use-live" aria-label="交互示例">
        {children}
      </section>
    </>
  );
}

// 用明确的字段名展示原始状态。只用于返回字符串的用例，避免直接把错误对象交给 React。
export function RequestState({ request }) {
  const { data, type, isPending, isValidate } = request;
  // reload 会先把 isValidate 重置为 false，此时 data 仍有可能保留上轮错误。
  const value = data instanceof Error ? data.message : data;
  return (
    <>
      <div className="stats">
        <span>
          type <b>{type}</b>
        </span>
        <span>
          isPending <b>{String(isPending)}</b>
        </span>
        <span>
          isValidate <b>{String(isValidate)}</b>
        </span>
      </div>
      <output aria-live="polite">
        {isValidate ? '错误' : '数据'} · {value ?? 'null'}
      </output>
    </>
  );
}
