/**
 * @file 手动请求的失败与恢复。没有配置 retryCount 时，第一次失败就会结束本轮。
 */
import React, { useState } from 'react';

import Hooks from '../../src';
import { Example, RequestState } from './shared';

async function fetchReport(fail) {
  if (fail) throw new Error('报表暂不可用'); // 演示拒绝时 data 里保存的错误对象。
  return '报表已生成';
}

export default function BasicError() {
  const request = Hooks.use(fetchReport); // 等待按钮主动触发请求。
  const [message, setMessage] = useState('尚未请求');

  async function submit(fail) {
    try {
      const report = await request.reset(fail); // 新请求开始时会清除上次的错误标记。
      setMessage('成功返回 · ' + report);
    } catch (error) {
      setMessage('进入 catch · ' + error.message); // 手动调用者应处理拒绝，防止产生未捕获异常。
    }
  }

  return (
    <Example
      steps="先模拟一次失败，再点击恢复服务。"
      expected="失败时 isValidate 为 true，data 存放错误对象。恢复后错误标记消失，data 变为报表内容。"
    >
      <div className="actions">
        <button type="button" onClick={() => submit(true)}>
          模拟失败
        </button>
        <button type="button" className="secondary" onClick={() => submit(false)}>
          恢复服务
        </button>
      </div>
      {/* RequestState 会先检查 isValidate，再选择显示错误消息或业务数据。 */}
      <RequestState request={request} />
      <p role="status">{message}</p>
    </Example>
  );
}
