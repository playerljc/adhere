/**
 * @file Hooks.use 的 E2E 示例入口。按文件名定位示例，一次只挂载一个组件。
 * 使用 ?demo=use&example=retryFixed 可以直接进入固定间隔重试的例子。
 */
import React, { useEffect, useRef, useState } from 'react';

import { examples, groups } from './catalog';

import './index.less';

// 由 E2E 的 Webpack 收集同目录示例。目录只列出 catalog 中登记过的页面。
// 第二个参数为 false，避免意外引入子目录中的测试或其他资源。
const modules = require.context('./', false, /^\.\/(?!index\.jsx$).*\.jsx$/);
// 直接展示同一份原始 JSX，保留注释和格式，避免手写示例片段与实际运行逻辑不一致。
const sources = require.context('!!raw-loader!./', false, /\.jsx$/);

function currentExample() {
  const id = new URLSearchParams(window.location.search).get('example');
  return examples.find((item) => item.id === id) ?? examples[0]; // 未指定示例或旧链接失效时回到首例。
}

function linkTo(item) {
  const url = new URL(window.location.href);
  url.searchParams.set('demo', 'use');
  url.searchParams.set('example', item.id);
  return url.pathname + url.search;
}

// 源码区还列出当前例子引用的演示辅助文件，方便读者追踪模拟服务和日志的实现。
function Source({ id }) {
  const main = './' + id + '.jsx';
  const [file, setFile] = useState(main);
  const code = sources(main).default;
  const related = sources
    .keys()
    .filter((name) => code.includes("from '" + name.slice(0, -4) + "'"));

  return (
    <details className="use-source">
      <summary>
        查看源码 <code>{id}.jsx</code>
      </summary>
      <div className="use-files" aria-label="相关源文件">
        {[main, ...related].map((path) => (
          <button
            type="button"
            key={path}
            aria-pressed={file === path}
            onClick={() => setFile(path)}
          >
            {path.slice(2)}
          </button>
        ))}
      </div>
      {/* 只作为文本展示源码，避免执行其中的 JSX。切换文件时回到该文件的第一行。 */}
      <pre key={file} tabIndex={0}>
        <code>{sources(file).default}</code>
      </pre>
    </details>
  );
}

export default function UseExamples() {
  const [selected, setSelected] = useState(currentExample);
  const [opened, setOpened] = useState(selected.group); // 常态仅展开一个分组。
  const [query, setQuery] = useState(''); // 允许按文件名、中文标题或选项名查找。
  const [version, setVersion] = useState(0); // 主动重置时更换组件 key，清理该例的定时器和订阅。
  const main = useRef(null);
  const keyword = query.trim().toLowerCase();
  const matched = examples.filter(({ group, id, title, keywords }) =>
    [group, id + '.jsx', title, keywords].join(' ').toLowerCase().includes(keyword),
  );
  const index = examples.indexOf(selected);
  const Demo = modules('./' + selected.id + '.jsx').default; // 只渲染当前选中项，其他页面不会启动轮询。

  // 通过浏览器前进或后退时，目录和内容也要一起恢复。
  useEffect(() => {
    function restore() {
      const item = currentExample();
      setSelected(item);
      setOpened(item.group);
      setQuery('');
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  useEffect(() => {
    const original = document.title;
    document.title = selected.title + ' · Hooks.use';
    main.current?.scrollTo(0, 0); // 长示例切换后，新例子从操作说明开始显示。
    return () => {
      document.title = original;
    };
  }, [selected]);

  function open(item) {
    if (item !== selected) window.history.pushState(null, '', linkTo(item));
    setSelected(item);
    setOpened(item.group);
    setQuery('');
  }

  // 使用真实链接，支持复制地址以及 Ctrl / Command 单独打开页面。
  function navigate(event, item) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    open(item);
  }

  return (
    <div className="use-examples">
      <header className="use-top">
        <div className="use-brand">
          <span aria-hidden="true">{'{ }'}</span>Hooks.use
        </div>
        <span>请求示例</span>
        <a href="?demo=useSetState">返回 useSetState ↗</a>
      </header>
      <div className="use-body">
        <aside aria-label="示例目录">
          <div className="use-search">
            <input
              type="search"
              aria-label="搜索示例"
              placeholder="搜索名称或配置项"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <nav aria-label="按特性浏览">
            {groups.map(([group]) => {
              const entries = matched.filter((item) => item.group === group);
              if (!entries.length) return null;
              const expanded = Boolean(keyword) || group === opened; // 搜索期间直接展示全部命中项。
              return (
                <div className="use-group" key={group}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    disabled={Boolean(keyword)}
                    onClick={() => setOpened(expanded ? '' : group)}
                  >
                    {group}
                    <small>{entries.length}</small>
                  </button>
                  {expanded &&
                    entries.map((item) => (
                      <a
                        key={item.id}
                        href={linkTo(item)}
                        aria-current={item === selected ? 'page' : undefined}
                        onClick={(event) => navigate(event, item)}
                      >
                        {item.title}
                      </a>
                    ))}
                </div>
              );
            })}
            {!matched.length && <p>没有匹配项。试试 cacheKey 或重试。</p>}
          </nav>
        </aside>
        {/* 小屏改用分组下拉菜单，避免目录占满首屏。 */}
        <select
          className="use-picker"
          aria-label="选择示例"
          value={selected.id}
          onChange={(e) => open(examples.find((item) => item.id === e.target.value))}
        >
          {groups.map(([group]) => (
            <optgroup label={group} key={group}>
              {examples
                .filter((item) => item.group === group)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <main ref={main}>
          <article>
            <div className="use-heading">
              <div>
                <small>
                  {selected.group}　·　第 {index + 1} 个，共 {examples.length} 个示例
                </small>
                <h1>{selected.title}</h1>
              </div>
              <button
                className="use-restart"
                type="button"
                onClick={() => setVersion((v) => v + 1)}
              >
                ↻ 重新开始
              </button>
            </div>
            {/* 更换文件或点击重新开始时重新挂载，示例内部切换参数时则保留实例。 */}
            <Demo key={selected.id + version} />
            <Source key={selected.id} id={selected.id} />
            <footer>
              {index > 0 && (
                <a
                  rel="prev"
                  href={linkTo(examples[index - 1])}
                  onClick={(e) => navigate(e, examples[index - 1])}
                >
                  ← {examples[index - 1].title}
                </a>
              )}
              {index + 1 < examples.length && (
                <a
                  rel="next"
                  href={linkTo(examples[index + 1])}
                  onClick={(e) => navigate(e, examples[index + 1])}
                >
                  {examples[index + 1].title} →
                </a>
              )}
            </footer>
          </article>
        </main>
      </div>
    </div>
  );
}
