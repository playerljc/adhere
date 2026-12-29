const assert = require('node:assert/strict');
const test = require('node:test');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const {
  theme,
  LiquidGlassProvider: Provider,
  GlassButton,
  GlassCard,
  Switch,
  GlassButtonGroupSeparator,
  useLiquidGlass,
  toast,
  useToken,
} = require('../lib');
const { resolveTheme, forComponent } = require('../lib/theme/resolve');
const { useGlassTokens } = require('../lib/theme/context');

const h = React.createElement;

test('基础色、梯度与语义值可分别覆盖，纯计算不会污染下一次解析', () => {
  const base = theme.getDesignToken();
  const cfg = {
    token: {
      colorPrimary: '#408040',
      colorPrimaryHover: '#ddeeff',
      borderRadius: 0,
      glassTint: 0,
      motion: false,
    },
  };
  const t = theme.getDesignToken(cfg);
  assert.notEqual(t.colorPrimaryBg, base.colorPrimaryBg);
  assert.equal(t.colorLink, cfg.token.colorPrimary);
  assert.equal(t.colorLinkHover, '#ddeeff');
  assert.equal(t.borderRadiusLG, 0);
  assert.equal(t.glassTint, 0);
  assert.equal(t.motionDurationFast, '0ms');
  assert.equal(
    theme.getDesignToken({ token: { ...cfg.token, colorLink: '#432123' } }).colorLink,
    '#432123',
  );
  assert.deepEqual(theme.getDesignToken(), base);
});

test('暗色与紧凑算法可组合，自定义算法能读到上一步结果', () => {
  const compact = theme.compactAlgorithm;
  const dark = theme.darkAlgorithm;
  const base = theme.getDesignToken();
  for (const algorithm of [
    [compact, dark],
    [dark, compact],
  ]) {
    const t = theme.getDesignToken({ algorithm });
    assert.equal(t.mode, 'dark');
    assert.notEqual(t.colorBgBase, base.colorBgBase);
    assert.ok(t.controlHeight < base.controlHeight);
    assert.ok(t.padding < base.padding);
  }
  const t = theme.getDesignToken({
    algorithm: [dark, (_, prev) => ({ ...prev, colorTextTertiary: '#e0dada' })],
  });
  assert.equal(t.colorTextPlaceholder, '#e0dada');
  assert.equal(t.mode, 'dark');
});

test('用户算法覆盖宿主明暗，组件派生仅限指定家族', () => {
  const host = {
    antd: { mode: 'light', colorBgBase: '#fff', colorPrimary: '#228822', colorLink: '#228822' },
  };
  const scope = resolveTheme(
    {
      algorithm: theme.darkAlgorithm,
      components: {
        GlassButton: { colorPrimary: '#ee7744', algorithm: true },
        GlassCard: { colorPrimary: '#112233' },
      },
    },
    undefined,
    host,
  );
  assert.equal(scope.token.mode, 'dark');
  const button = forComponent(scope, 'GlassButton');
  assert.equal(button.colorLink, '#ee7744');
  assert.notEqual(button.colorPrimaryBg, scope.token.colorPrimaryBg);
  assert.equal(forComponent(scope, 'GlassCard').colorLink, '#228822');
  assert.equal(scope.token.colorPrimary, '#228822');
});

test('参数按层级校验，非法值回退，保留合法零值和特定模式负值', () => {
  const outer = resolveTheme({
    token: {
      glassBlur: 20,
      glassPhysics: { springs: { press: { omega: 25, zeta: 0.4 } } },
      optics: { bendMode: 'bezel', refraction: -1 },
    },
  });
  const inner = resolveTheme(
    {
      token: {
        glassBlur: Infinity,
        glassTint: 0,
        glassShadow: 0,
        glassPhysics: { springs: { press: { omega: NaN, zeta: -2 } } },
        optics: { borderAlpha: 8 },
      },
    },
    outer,
  );
  assert.equal(inner.token.glassBlur, 20);
  assert.equal(inner.token.optics.refraction, -1);
  assert.equal(inner.token.optics.borderAlpha, 1);
  assert.deepEqual(inner.token.glassPhysics.springs.press, { omega: 25, zeta: 0.05 });
  assert.equal(inner.token.glassShadow, 0);
  assert.equal(outer.token.glassPhysics.springs.press.zeta, 0.4);
  assert.equal(inner.token.glassTint, 0);
});

test('嵌套局部主题隔离、CSS 作用域和独立通知队列', () => {
  const snapshots = [];
  function Read() {
    const { token, hashId } = useToken();
    const api = useLiquidGlass();
    const button = useGlassTokens('GlassButton');
    snapshots.push({ token, hashId, api, button });
    return h(GlassButton, { material: 'tinted' }, '保存');
  }
  const content = h(
    Provider,
    {
      theme: {
        token: { colorPrimary: '#117744', glassBlur: 8 },
        components: { GlassButton: { borderRadius: 23 } },
      },
    },
    h(Read),
    h(
      Provider,
      {
        theme: { algorithm: theme.darkAlgorithm, cssVar: { key: 'settings', prefix: 'settings' } },
      },
      h(Read),
      h(Read),
    ),
    h(Provider, { theme: { inherit: false } }, h(Read)),
    h(Read),
  );
  const html = renderToStaticMarkup(content);
  const [outside, inside, again, isolated, last] = snapshots;
  assert.equal(outside.api.toast, last.api.toast);
  assert.notEqual(outside.api.toast, toast);
  assert.notEqual(outside.api.toast, inside.api.toast);
  assert.equal(inside.api.toast, again.api.toast);
  assert.notEqual(outside.hashId, inside.hashId);
  assert.equal(inside.button.borderRadius, 23);
  assert.equal(inside.token.mode, 'dark');
  assert.equal(inside.token.glassBlur, 8);
  assert.equal(isolated.button.borderRadius, undefined);
  assert.deepEqual(isolated.token, theme.getDesignToken());
  assert.match(html, /data-lg-mode="dark"/);
  assert.match(html, /--settings-color-primary:/);
  assert.match(html, /--lg-glass-blur:8px/);
  assert.doesNotMatch(html, /<section/);
});

test('实例显式属性最后生效，组合组件独立覆盖，原样透传子节点', () => {
  const html = renderToStaticMarkup(
    h(
      Provider,
      {
        theme: {
          token: { borderRadius: 5, colorPrimary: '#557799', glassBlur: 9 },
          components: {
            GlassButton: { borderRadius: 12 },
            GlassCard: { glassBlur: 20 },
            GlassButtonGroupSeparator: { separatorWidth: 5 },
          },
        },
      },
      h(GlassButton, { material: 'tinted', style: { borderRadius: 33 } }, '提交'),
      h(GlassCard, { blur: 0 }, h('span', { id: 'child' }, '原生节点')),
      h(GlassButtonGroupSeparator),
      h(Switch, { label: '通知', checked: true, color: '#aa5544' }),
    ),
  );
  assert.match(html, /border-radius:33px/);
  assert.match(html, /background-color:#557799/);
  assert.match(html, /--glass-card-blur:0px/);
  assert.match(html, /<span id="child">原生节点<\/span>/);
  assert.match(html, /data-lg-component="GlassButtonGroupSeparator"/);
  assert.match(html, /data-lg-component="Switch"[^>]+aria-checked="true"/);
});

test('Provider 未接入时全局调用和组件默认行为保持不变', () => {
  function App() {
    assert.equal(useLiquidGlass().toast, toast);
    return h(GlassButton, null, '按钮');
  }
  const html = renderToStaticMarkup(h(App));
  assert.doesNotMatch(
    html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, ''),
    /data-lg-(scope|theme)|border-radius:|--lg-/,
  );
});

test('动态主题样式不允许注入额外选择器或 HTML', () => {
  const html = renderToStaticMarkup(
    h(
      Provider,
      {
        theme: {
          cssVar: { key: 'unsafe"{}', prefix: '</style>' },
          token: {
            fontFamily: '</style><script>bad()</script>',
            colorLink: 'red;} body{color:red',
          },
        },
      },
      h(GlassButton, null, 'test'),
    ),
  );
  assert.doesNotMatch(html, /<script>|body\{color:red/);
});

test('显式模式、组件算法和局部隔离不会修改父主题', () => {
  const outer = resolveTheme({
    token: { mode: 'dark', glassBlur: 7 },
    components: {
      Switch: { mode: 'light', algorithm: true },
      GlassButton: { algorithm: theme.compactAlgorithm },
      GlassCard: { algorithm: false, colorPrimary: '#112233' },
    },
  });
  const inner = resolveTheme({ algorithm: theme.defaultAlgorithm }, outer);
  assert.equal(outer.inputs.mode, 'dark');
  assert.equal(outer.token.mode, 'dark');
  assert.equal(inner.token.mode, 'light');
  assert.equal(inner.token.glassBlur, 7);
  assert.equal(forComponent(outer, 'Switch').colorBgBase, theme.defaultSeed.colorBgBase);
  assert.equal(forComponent(outer, 'GlassButton').controlHeight, 32);
  assert.equal(forComponent(outer, 'GlassCard').colorPrimary, '#112233');
  const control = forComponent(outer, 'Checkbox', undefined, 'light');
  assert.equal(control.colorText, theme.getDesignToken().colorText);
  const isolated = resolveTheme({ inherit: false }, outer);
  assert.deepEqual(isolated.token, theme.getDesignToken());
  assert.equal(isolated.components.Switch, undefined);
});

test('非数值弹簧参数回退，允许零缩放，CSS 长度和嵌套表面设置按字段保留', () => {
  const parent = resolveTheme({
    token: {
      glassPhysics: { springs: { press: { omega: 18 } } },
      glassBlur: 15,
      glassSurface: 'liquid',
    },
  });
  const scope = resolveTheme(
    {
      token: {
        glassPhysics: { springs: { press: { omega: 'bad' } }, morph: { zoom: 0 } },
        glassBlur: '15px',
        fontSize: '1.2rem',
        glassSurface: 'missing',
      },
    },
    parent,
  );
  assert.equal(scope.token.glassPhysics.springs.press.omega, 18);
  assert.equal(scope.token.glassPhysics.morph.zoom, 0);
  assert.equal(scope.token.fontSize, '1.2rem');
  assert.equal(scope.token.glassSurface, 'liquid');
  assert.equal(scope.token.glassBlur, 15);
});

test('公开变量包含默认梯度，局部语义颜色和浮层层级都限定在作用域中', () => {
  const html = renderToStaticMarkup(
    h(
      Provider,
      {
        theme: {
          cssVar: true,
          token: {
            colorTextDisabled: '#716450',
            zIndexPopupBase: 2700,
          },
          components: { GlassButton: { colorLink: '#123456' } },
        },
      },
      h(GlassButton, { asChild: true }, h('a', { href: '#x' }, 'go')),
    ),
  );
  assert.match(html, /--adhere-glass-font-size:var\(--lg-font-size,14px\)/);
  assert.match(html, /--lg-z-index-popup-base:2700;/);
  assert.match(
    html,
    /\[data-lg-component="GlassButton"\]:is\(a\[href\]\)\{color:var\(--lg-color-link\)\}/,
  );
  assert.match(html, /color:var\(--lg-color-text-disabled\)/);
  assert.match(html, /z-index:var\(--lg-z-index-popup-base\)/);
});
