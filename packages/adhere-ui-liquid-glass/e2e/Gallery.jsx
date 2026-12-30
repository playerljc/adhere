import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';

import { LiquidGlassProvider } from '../es';
import catalog from './catalog.json';

function page(id, title, group, parent) {
  return { id, title, group, parent, Demo: lazy(() => import(`./${id}/index.jsx`)) };
}

const groups = Object.entries(catalog).map(([group, entries]) => ({
  group,
  entries: entries.map(([id, title, children = {}]) => ({
    ...page(id, title, group),
    children: Object.entries(children).map(([part, label]) => page(part, label, group, id)),
  })),
}));
const pages = groups.flatMap(({ entries }) =>
  entries.flatMap((entry) => [entry, ...entry.children]),
);
const byId = new Map(pages.map((item) => [item.id, item]));

function currentPage() {
  const hash = window.location.hash.slice(1).replace(/^\//, '');
  return byId.get(hash === 'theme' ? 'LiquidGlassProvider' : hash) ?? pages[0];
}

function Link({ item, current, onChoose }) {
  return (
    <a
      className="lg-nav-link"
      aria-current={current === item ? 'page' : undefined}
      onClick={onChoose}
      href={'#' + item.id}
    >
      <span>{item.title}</span>
      <small>{item.id}</small>
    </a>
  );
}

function Navigation({ current, onChoose }) {
  const [query, setQuery] = useState('');
  const key = query.trim().toLowerCase();
  const matches = (item) => item.title.includes(key) || item.id.toLowerCase().includes(key);
  const nav = useRef(null);
  const [expanded, setExpanded] = useState({});
  const active = current.parent || current.id;
  useEffect(() => {
    setExpanded((prev) => ({ ...prev, [active]: true }));
  }, [active, current]);
  useEffect(() => {
    const selected = nav.current.querySelector('[aria-current="page"]');
    if (!selected || key) return;
    const rect = selected.getBoundingClientRect();
    const box = nav.current.getBoundingClientRect();
    if (rect.top < box.top || rect.bottom > box.bottom)
      nav.current.scrollTop += rect.top - box.top - 64;
  }, [current, expanded, key]);
  const filter = groups
    .map(({ group, entries }) => ({
      group,
      entries: entries.filter((item) => matches(item) || item.children.some(matches)),
    }))
    .filter(({ entries }) => entries.length);
  const choose = () => {
    setQuery('');
    onChoose();
  };
  return (
    <>
      <label className="lg-filter">
        <svg
          width="17"
          height="17"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="8.5" cy="8.5" r="6" />
          <path d="M13 13l5 5" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索组件或中文名称"
          aria-label="搜索组件"
        />
      </label>
      <nav ref={nav} aria-label="组件目录">
        {filter.map(({ group, entries }) => (
          <section key={group}>
            <h2>{group}</h2>
            {entries.map((item) => {
              const open = key ? true : expanded[item.id];
              return (
                <div key={item.id}>
                  <div className="lg-nav-row">
                    <Link item={item} current={current} onChoose={choose} />
                    {item.children.length > 0 && !key && (
                      <button
                        type="button"
                        aria-expanded={!!open}
                        aria-label={item.title + '的子组件'}
                        onClick={() => setExpanded({ ...expanded, [item.id]: !open })}
                      >
                        <span aria-hidden="true">›</span>
                      </button>
                    )}
                  </div>
                  {open && item.children.length > 0 && (
                    <div className="lg-subnav">
                      {item.children
                        .filter((child) => matches(item) || matches(child))
                        .map((child) => (
                          <Link item={child} key={child.id} current={current} onChoose={choose} />
                        ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        ))}
        {!filter.length && <p role="status">没有匹配的组件</p>}
      </nav>
    </>
  );
}

// 组合组件的独立页会复用父目录内的演示外壳或样式。
const extraSources = {
  Basic: ['index.less'],
  LiquidGlassProvider: ['RemPreview.jsx', 'IntlPreview.jsx', 'DirectionPreview.jsx', 'index.less'],
  GlassAccordion: ['Guide.jsx'],
  GlassCarousel: ['Gallery.jsx', 'posters.less'],
  GlassMenu: ['ActionMenu.jsx'],
  GlassDropdownMenu: ['Actions.jsx'],
  GlassToast: ['useQueue.js'],
  GlassLayer: ['index.less'],
  GlassLens: ['index.less'],
  GlassPopupAnchor: ['index.less'],
};

function Source({ id, group }) {
  const files = [
    id + '/index.jsx',
    ...(extraSources[group] ?? []).map((file) => group + '/' + file),
    '_shared.jsx',
  ];
  const [file, setFile] = useState(files[0]);
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    setCode('');
    setError(false);
    import(/* webpackInclude: /\.(jsx?|less)$/ */ `!!raw-loader!./${file}`).then(
      (module) => {
        if (active) setCode(module.default);
      },
      () => {
        if (active) setError(true);
      },
    );
    return () => {
      active = false;
    };
  }, [file]);
  return (
    <section className="lg-source">
      <label>
        示例文件
        <select value={file} onChange={(event) => setFile(event.target.value)}>
          {files.map((path) => (
            <option key={path} value={path}>
              e2e/{path}
            </option>
          ))}
        </select>
      </label>
      <pre key={file} tabIndex={0}>
        <code>{error ? '请在上方目录中查看源码。' : code || '正在读取源码…'}</code>
      </pre>
    </section>
  );
}

export default function Gallery() {
  const [current, setCurrent] = useState(currentPage);
  const [menu, setMenu] = useState(false);
  const [source, setSource] = useState(false);
  const [direction, setDirection] = useState('');
  const { Demo, id, title, group, parent } = current;
  const position = pages.indexOf(current);
  const menuButton = useRef(null);
  useEffect(() => {
    function navigate() {
      setCurrent(currentPage());
      setMenu(false);
      setSource(false);
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    document.title = title + ' · ' + id + ' | Liquid Glass';
  }, [id, title]);
  return (
    <div
      className="lg-gallery"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menu) {
          setMenu(false);
          menuButton.current.focus();
        }
      }}
    >
      <aside className="lg-sidebar" data-open={menu}>
        <div className="lg-brand">
          <a href="#Basic" onClick={() => setMenu(false)}>
            <i aria-hidden="true" /> Liquid Glass
          </a>
          <button
            ref={menuButton}
            type="button"
            aria-expanded={menu}
            aria-controls="lg-directory"
            onClick={() => setMenu(!menu)}
          >
            {menu ? '收起' : '组件目录'}
          </button>
        </div>
        <div id="lg-directory">
          <Navigation current={current} onChoose={() => setMenu(false)} />
        </div>
      </aside>
      <main className="lg-main" data-example={id}>
        <div className="lg-topline">
          <div>
            {group}
            {parent && (
              <>
                {' '}
                / <a href={'#' + parent}>{byId.get(parent).title}</a>
              </>
            )}
          </div>
          <select
            className="lg-gallery-direction"
            aria-label="示例方向"
            value={direction}
            onChange={(event) => setDirection(event.target.value)}
          >
            <option value="">跟随宿主和语言</option>
            <option value="rtl">RTL · 从右到左</option>
            <option value="ltr">LTR · 从左到右</option>
          </select>
          <button
            className="lg-action"
            type="button"
            aria-expanded={source}
            onClick={() => setSource(!source)}
          >
            <span aria-hidden="true">&lt;/&gt;</span> {source ? '收起源码' : '查看源码'}
          </button>
        </div>
        <h1>
          {title} <code>{id}</code>
        </h1>
        {source && <Source id={id} group={parent ?? id} />}
        <Suspense key={id} fallback={<p role="status">加载示例…</p>}>
          <LiquidGlassProvider
            direction={direction === 'rtl' || direction === 'ltr' ? direction : undefined}
          >
            <Demo />
          </LiquidGlassProvider>
        </Suspense>
        <footer className="lg-pagination">
          {position > 0 && <a href={'#' + pages[position - 1].id}>← {pages[position - 1].title}</a>}
          {position < pages.length - 1 && (
            <a className="lg-next" href={'#' + pages[position + 1].id}>
              {pages[position + 1].title} →
            </a>
          )}
        </footer>
      </main>
    </div>
  );
}
