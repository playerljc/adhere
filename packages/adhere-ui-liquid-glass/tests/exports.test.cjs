const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const test = require('node:test');
const { transformSync } = require('@babel/core');
const postcss = require('postcss');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const { name: libraryName } = require('../package.json');

const cjs = require(libraryName);

const names = Object.keys(cjs).sort();

test('ESM 与 CommonJS 的公开接口一致，包含全部 22 项功能和轮播组件', async () => {
  const esm = await import(libraryName);
  assert.deepEqual(Object.keys(esm).sort(), names);
  const required = [
    'GlassButton',
    'GlassActionButton',
    'GlassTabs',
    'GlassTabBar',
    'GlassBadge',
    'GlassSlideToConfirm',
    'GlassCard',
    'RangeSlider',
    'Switch',
    'Checkbox',
    'GlassSelect',
    'GlassButtonGroup',
    'GlassDropdownMenu',
    'GlassPopover',
    'GlassMenu',
    'GlassSearch',
    'GlassInput',
    'GlassDialog',
    'GlassAccordion',
    'GlassToaster',
    'GlassDateReel',
    'sweepPage',
    'GlassCarousel',
  ];
  for (const name of required) assert.equal(typeof cjs[name], 'function', name);
  for (const name of names) {
    assert.notEqual(cjs[name], undefined, name);
    assert.equal(typeof esm[name], typeof cjs[name], name);
  }
});

for (const libraryDirectory of ['es', 'lib']) {
  test(`${libraryDirectory} 的按需默认导出和样式路径支持 babel-plugin-import`, async () => {
    const esm = libraryDirectory === 'es';
    const root = esm ? await import(libraryName) : cjs;
    const css = require.resolve(`${libraryName}/${libraryDirectory}/index.css`);
    const style = esm ? true : 'css';
    const { ast } = transformSync(`import { ${names} } from '${libraryName}'; [${names}];`, {
      babelrc: false,
      configFile: false,
      ast: true,
      code: false,
      plugins: [[require('babel-plugin-import'), { libraryName, libraryDirectory, style }]],
    });

    // 从实际转换后的引用查找模块路径，避免在测试中重复构建脚本的大小写转换逻辑。
    const imports = new Map();
    const styles = new Set();
    for (const node of ast.program.body) {
      if (node.type !== 'ImportDeclaration') continue;
      if (node.specifiers.length) imports.set(node.specifiers[0].local.name, node.source.value);
      else styles.add(node.source.value);
    }
    const references = ast.program.body.at(-1).expression.elements;
    for (const [index, name] of names.entries()) {
      const path = imports.get(references[index].name);
      assert.ok(path?.startsWith(`${libraryName}/${libraryDirectory}/`), name);
      const entry = esm ? await import(path) : require(path);
      assert.equal(entry.default, root[name], name);
      assert.ok(styles.has(`${path}/style${style === 'css' ? '/css' : ''}`), path);
      assert.equal(require.resolve(`${path}/style`), css);
      assert.equal(require.resolve(`${path}/style/css`), css);
    }
  });
}

test('服务端渲染透传属性，样式标记只加在组件生成的节点上', () => {
  const child = createElement('span', { className: 'flex' }, '保存');
  const props = { id: 'save', className: 'custom', 'aria-label': '保存', style: { width: 140 } };
  const html = renderToStaticMarkup(createElement(cjs.GlassButton, props, child));
  assert.match(html, /<button [^>]*data-adhere-liquid-glass=""/);
  assert.match(html, /class="[^"]*\bcustom\b[^"]*"/);
  assert.match(html, /id="save"/);
  assert.match(html, /aria-label="保存"/);
  assert.match(html, /style="width:140px"/);
  assert.match(html, /<span class="flex">保存<\/span>/);
});

test('打包样式包含布局工具类，且不影响普通页面节点', () => {
  const css = readFileSync(require.resolve(`${libraryName}/es/index.css`), 'utf8');
  assert.equal(readFileSync(require.resolve(`${libraryName}/lib/index.css`), 'utf8'), css);
  assert.match(css, /:where\(\[data-adhere-liquid-glass\]\)\.flex\s*\{/);
  postcss.parse(css).walkRules((rule) => {
    for (const selector of rule.selectors) {
      assert.ok(selector.includes('[data-adhere-liquid-glass]'), selector);
    }
  });
});
