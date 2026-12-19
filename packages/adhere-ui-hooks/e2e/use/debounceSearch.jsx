/**
 * @file 搜索联想。输入框立即更新，只把真正的查询交给防抖队列。
 */
import React, { useRef, useState } from 'react';

import Hooks from '../../src';
import { Example, respond } from './shared';

const names = ['杭州', '杭州东', '杭州南', '南京', '南京南', '南昌', '上海', '上海南'];

export default function DebounceSearch() {
  const [text, setText] = useState('');
  const [cancelled, setCancelled] = useState(0); // 统计尚未发出就被合并的调用。
  const calls = useRef(0);
  function search(query) {
    calls.current += 1; // 只有真正发出的请求才增加计数。
    const matches = names.filter((name) => name.includes(query));
    return respond({ query, matches, number: calls.current }, 250);
  }

  const { reload, data, isValidate } = Hooks.use(search, undefined, {
    debounceWait: 500, // 每次输入都推迟执行，用户停下半秒后才请求。
    debounceTrailing: true, // 只使用最后一次的输入值。
  });

  async function change(event) {
    const value = event.target.value;
    setText(value); // 输入框不必等待网络结果。
    try {
      await reload(value.trim()); // 清空输入也提交一次，让旧的排队查询失效。
    } catch (error) {
      if (error.name === 'AbortError') setCancelled((n) => n + 1);
      // 真正的请求错误由下方 isValidate 分支展示。
    }
  }

  return (
    <Example
      steps="在半秒内依次输入“杭”“州”“东”，再慢慢逐字删除。"
      expected="快速输入时只查询最后的关键词，被替换的调用计入取消次数。间隔超过半秒时每个关键词都能查询。"
    >
      <label>
        车站名称 <input type="search" value={text} onChange={change} placeholder="试试杭州东" />
      </label>
      <p>排队取消 {cancelled} 次</p>
      {isValidate ? (
        <output>{data.message}</output>
      ) : (
        <output>
          {data
            ? '第 ' +
              data.number +
              ' 次查询 · ' +
              (data.query || '所有车站') +
              ' · ' +
              (data.matches.join('、') || '没有匹配')
            : '等待输入'}
        </output>
      )}
    </Example>
  );
}
