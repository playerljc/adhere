/**
 * @file 挂载即请求，无参数服务。观察重新渲染与重新挂载的区别。
 */
import React, { useRef, useState } from 'react';

import Hooks from '../../src';
import { Example, RequestState, respond } from './shared';

// 每次挂载只发起一次初始请求。即使下面的 [] 在每次渲染时都是新数组，也不会重发。
function Greeting({ load }) {
  const request = Hooks.use(load, []); // 显式传空数组，表示无需业务参数就可以执行。
  return <RequestState request={request} />;
}

export default function BasicAuto() {
  const calls = useRef(0); // 计数放在父组件，子组件重挂载后仍可观察累计次数。
  const [version, setVersion] = useState(0); // 改变 key 才会创建新的 Hook 实例。
  const [renders, setRenders] = useState(0); // 仅改变普通状态，用于对照。

  function load() {
    calls.current += 1;
    return respond('欢迎回来 · 第 ' + calls.current + ' 次请求');
  }

  return (
    <Example
      steps="等待首次加载，再分别点击普通渲染和重新挂载。"
      expected="普通渲染不会发请求。重新挂载会短暂显示 null，然后请求编号增加。"
    >
      <div className="actions">
        <button type="button" onClick={() => setVersion((v) => v + 1)}>
          重新挂载
        </button>
        <button type="button" className="secondary" onClick={() => setRenders((v) => v + 1)}>
          普通渲染（{renders}）
        </button>
      </div>
      <Greeting key={version} load={load} />
    </Example>
  );
}
