/**
 * @file 显式指定 manual 为 false，比较省略默认参数与提供默认参数时的两种自动请求。
 */
import React from 'react';

import Hooks from '../../src';
import { Example, RequestState, respond } from './shared';

// 用参数个数区分无参调用和传入一个 undefined，方便核对首次请求的实参。
function load(...args) {
  return respond('收到 ' + args.length + ' 个参数 · ' + (args[0] ?? '全部仓库'));
}

export default function ManualAuto() {
  // 第二个参数留空，用第三个参数显式开启挂载请求，此时服务需要允许无参调用。
  const all = Hooks.use(load, undefined, { manual: false });
  // 提供参数时，挂载请求会把数组展开传给服务，效果等同于 load('西湖仓')。
  const local = Hooks.use(load, ['西湖仓'], { manual: false });

  return (
    <Example
      steps="等待两处自动加载完成，比较参数个数。再点击切换到滨江仓，最后点页面上方的重新开始。"
      expected="第一处自动无参查询，第二处自动查询西湖仓。手动刷新仅更新第二处，重新挂载后两处按原配置加载。"
    >
      <h3>省略默认参数</h3>
      <RequestState request={all} />
      <h3>提供默认参数</h3>
      <RequestState request={local} />
      {/* 自动模式仍允许手动请求其他仓库，手动传参不会改写挂载时的默认参数。 */}
      <button type="button" disabled={local.isPending} onClick={() => local.reload('滨江仓')}>
        切换到滨江仓
      </button>
    </Example>
  );
}
