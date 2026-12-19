/**
 * @file 启动 Hooks 示例页。地址带有 ?demo=use 时展示请求示例，默认展示 useSetState。
 */
import React from 'react';

import e2e from '@baifendian/adhere-e2e';

import Use from './use';
import UseSetState from './useSetState';

// 保留原来的默认示例，并提供可直接访问的请求示例目录。
const showRequestExamples = new URLSearchParams(window.location.search).get('demo') === 'use';

e2e.PC({
  children: showRequestExamples ? (
    <Use />
  ) : (
    <>
      <a style={{ display: 'inline-block', margin: '20px 24px 0' }} href="?demo=use">
        打开 Hooks.use 请求示例
      </a>
      <UseSetState />
    </>
  ),
});
