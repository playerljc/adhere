/**
 * @file 省略默认参数，等待用户操作后才请求。通过返回的 Promise 取得本次结果。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { Example, RequestState, respond } from './shared';

export default function BasicManual() {
  const [keyword, setKeyword] = useState('杭州'); // 表单状态与已提交的查询相互独立。
  const [message, setMessage] = useState('尚未提交');
  const [submitted, setSubmitted] = useState(false); // 区分尚未提交与真正发送中的请求。
  const request = Hooks.use((city) => respond(city + ' · 晴，22 ℃')); // 只有一个参数，不自动发送请求。

  async function search(event) {
    event.preventDefault(); // 允许按回车提交，同时保留当前页面。
    setSubmitted(true);
    setMessage('等待本次请求返回');
    // 模拟服务固定成功。真实业务中若可能失败，应像 basicError.jsx 一样捕获异常。
    const value = await request.reset(keyword.trim());
    setMessage('本次 Promise 返回了「' + value + '」');
  }

  return (
    <Example
      steps="修改城市后按回车，或点击查询天气。"
      expected="初始 isPending 沿用旧接口的 true，此时尚未请求。提交后才调用服务，返回值与界面数据一致。"
    >
      <form className="actions" onSubmit={search}>
        <label>
          城市 <input value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        </label>
        <button type="submit" disabled={!keyword.trim() || (submitted && request.isPending)}>
          查询天气
        </button>
      </form>
      <RequestState request={request} />
      <p role="status">{message}</p>
    </Example>
  );
}
