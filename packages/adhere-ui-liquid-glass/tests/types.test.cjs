const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const { name } = require('../package.json');

const root = path.resolve(__dirname, '..');

// 从业务项目视角检查 exports 和声明文件，包括不在主入口静态依赖图中的宿主。
const api = `
import { theme, useDirection, useLiquidGlass, type GlassDirection,
  type GlassDirectionMode, type GlassDirectionPriority, type ComponentsConfig,
  type LiquidGlassThemeConfig, type SweepFrom } from '${name}';
import { LiquidGlassProvider as Adhere } from '${name}/adhere';
import { LiquidGlassProvider as Ant } from '${name}/antd';
import { LiquidGlassProvider as Both } from '${name}/integrations';
import GlassSwitch from '${name}/es/switch';
const config: LiquidGlassThemeConfig = {
  token: { glassPhysics: { springs: { press: { omega: 18, zeta: 0.6 } } } },
  components: {
    GlassButtonGroupSeparator: { separatorWidth: 3 },
    GlassInput: { dimensions: { heightSM: 32, width: 290 } },
    Switch: { refraction: 26, knobBounce: 0.4 },
    GlassDialogTitle: { colorText: 'rebeccapurple' },
  },
};
const props: Parameters<typeof Both>[0] = {
  direction: 'auto', wrapper: true, directionPriority: ['locale', 'host'],
  priority: ['antd', 'adhere'], theme: config,
  rem: { breakPoints: { mobile: { maxWidth: 575.98, rootValue: 37.5 }, pc: { minWidth: 576, designWidth: 1440 } } },
};
const color: string = theme.getDesignToken(config).colorPrimary;
const mode: GlassDirectionMode = 'auto';
const own: GlassDirection = useDirection().direction;
const rtl: boolean = theme.useDirection().isRTL;
const order: GlassDirectionPriority = ['host', 'locale'] as const;
const ant: Parameters<typeof Ant>[0] = { direction: mode, directionPriority: order };
const local: Parameters<typeof Adhere>[0] = { direction: own, wrapper: true };
const edge: SweepFrom = 'end';
const side: Parameters<typeof GlassSwitch>[0] = { dir: 'rtl', labelSide: 'start' };
const api = useLiquidGlass();
declare const el: HTMLElement;
api.sweepFrom(el, edge);
api.warmSweep(el, 'right')();
api.pullPage(el, 'start');
// @ts-expect-error 方向需要完整且不重复的来源顺序
const duplicate: GlassDirectionPriority = ['locale', 'locale'];
// @ts-expect-error 不允许只提供一个来源
const partial: GlassDirectionPriority = ['host'];
// @ts-expect-error 未知方向
const badDirection: GlassDirectionMode = 'right';
const invalid: ComponentsConfig = {
  // @ts-expect-error 对话框的尺寸不属于输入框
  GlassInput: { dimensions: { panelWidth: 40 } },
  // @ts-expect-error 滑块专属配置不能写入开关
  Switch: { pressSpeed: 30 },
};
`;

function check(files, bundler) {
  const options = {
    strict: true,
    noEmit: true,
    moduleResolution: bundler ? ts.ModuleResolutionKind.Bundler : ts.ModuleResolutionKind.NodeNext,
    module: bundler ? ts.ModuleKind.ESNext : ts.ModuleKind.NodeNext,
    target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX,
    types: ['react', 'react-dom'],
    esModuleInterop: true,
  };
  const host = ts.createCompilerHost(options);
  const read = host.readFile.bind(host);
  const virtual = new Map(
    Object.entries(files).map(([file, code]) => [path.resolve(root, file), code]),
  );
  host.readFile = (file) => virtual.get(path.resolve(file)) ?? read(file);
  const program = ts.createProgram([...virtual.keys()], options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  assert.equal(diagnostics.length, 0, ts.formatDiagnostics(diagnostics, host));
  const graph = new Set(program.getSourceFiles().map((source) => path.resolve(source.fileName)));
  for (const dir of bundler ? ['es'] : ['es', 'lib']) {
    assert.ok(graph.has(path.join(root, dir, 'index.d.ts')), dir);
  }
}

test('Bundler 严格检查主题文档的完整 TypeScript 示例和宿主入口', () => {
  const files = { 'api.ts': api };
  for (const doc of ['README', 'THEME', 'COMPONENTS', 'CONTROLS', 'PHYSICS']) {
    const markdown = fs.readFileSync(path.join(root, doc + '.md'), 'utf8');
    for (const [, link] of markdown.matchAll(/\]\((\.\/[^)#]+)\)/g)) {
      assert.ok(fs.existsSync(path.resolve(root, link)), doc + ' ' + link);
    }
    const examples = markdown.matchAll(/```tsx?\r?\n([\s\S]*?)```/g);
    for (const [index, [, code]] of Array.from(examples).entries()) {
      if (code.includes('import ')) files[doc + index + '.tsx'] = code;
    }
  }
  assert.ok(Object.keys(files).length > 1);
  check(files, true);
});

test('NodeNext 严格检查 ESM 和 CommonJS 的主题声明', () => {
  check({ 'api.mts': api, 'api.cts': api }, false);
});
