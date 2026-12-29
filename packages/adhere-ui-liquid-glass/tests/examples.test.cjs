const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const catalog = require('../e2e/catalog.json');
const library = require('../lib');

const root = path.join(__dirname, '../e2e');
const pages = Object.values(catalog)
  .flat()
  .flatMap(([name, , parts]) => [name, ...Object.keys(parts ?? {})]);

test('目录与示例一一对应，每个导出的 React 组件都在自己的页面中使用', () => {
  const directories = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  assert.deepEqual([...pages].sort(), directories.sort());

  for (const [name, component] of Object.entries(library)) {
    if (!/^[A-Z]/.test(name) || typeof component !== 'function') continue;
    assert.ok(pages.includes(name), name + ' 缺少示例');
    const file = path.join(root, name, 'index.jsx');
    const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest);
    function rendered(node) {
      if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
        if (node.tagName.getText(source) === name) return true;
      }
      return ts.forEachChild(node, rendered);
    }
    assert.ok(rendered(source), name + ' 页面未使用该组件');
  }
});

test('所有示例的 JSX 用法与 es 类型声明一致', () => {
  const program = ts.createProgram(ts.sys.readDirectory(root, ['.jsx', '.js']), {
    allowJs: true,
    checkJs: true,
    jsx: ts.JsxEmit.ReactJSX,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
    noEmit: true,
    esModuleInterop: true,
    resolveJsonModule: true,
    skipLibCheck: true,
    types: ['react', 'react-dom'],
  });
  const errors = ts.getPreEmitDiagnostics(program);
  assert.equal(
    errors.length,
    0,
    ts.formatDiagnostics(errors, ts.createCompilerHost(program.getCompilerOptions())),
  );
});
