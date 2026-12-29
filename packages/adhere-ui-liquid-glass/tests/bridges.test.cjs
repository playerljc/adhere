const assert = require('node:assert/strict');
const { registerHooks } = require('node:module');
const test = require('node:test');
const { createElement: h } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const { name } = require('../package.json');

// Exercise the actual package entrypoints before loading either host in this process.
test('核心包与单宿主入口不会解析未启用的可选依赖', { skip: !registerHooks }, async () => {
  let allowed;
  const hook = registerHooks({
    resolve(specifier, context, next) {
      if (
        specifier === '#adhere-context' ||
        specifier.startsWith('@baifendian/adhere-ui-configprovider')
      ) {
        assert.equal(allowed, 'adhere', specifier);
      }
      if (/^antd(?:\/|$)/.test(specifier)) assert.equal(allowed, 'antd', specifier);
      return next(specifier, context);
    },
  });
  try {
    for (const source of ['', 'adhere', 'antd']) {
      allowed = source;
      const path = source ? `${name}/${source}` : name;
      assert.equal(typeof require(path).LiquidGlassProvider, 'function');
      assert.equal(typeof (await import(path)).LiquidGlassProvider, 'function');
    }
  } finally {
    hook.deregister();
  }
});

function readTokens(glass, wrap) {
  let token;
  function Probe() {
    token = glass.theme.useToken().token;
    return null;
  }
  renderToStaticMarkup(wrap(h(Probe)));
  assert.ok(token);
  return token;
}

for (const dir of ['es', 'lib']) {
  const load = (path) => (dir === 'es' ? import(path) : require(path));

  test(`${dir} 单宿主只读取有效的主题差异，并保留 0 和 false`, async () => {
    const glass = await load(name);
    const { LiquidGlassProvider: Ant } = await load(`${name}/antd`);
    const { LiquidGlassProvider: Adhere } = await load(`${name}/adhere`);
    const { ConfigProvider, theme } = require('antd');
    const { Context } = await load(`@baifendian/adhere-ui-configprovider/${dir}/Context.js`);
    const baseline = glass.theme.getDesignToken();
    const fromAnt = (host, own) =>
      readTokens(glass, (child) => h(ConfigProvider, host, h(Ant, { theme: own }, child)));
    assert.deepEqual(fromAnt({ locale: { locale: 'zh-cn' } }), baseline);
    assert.deepEqual(fromAnt({ theme: {} }), baseline);
    const raised = fromAnt({ theme: { token: { zIndexPopupBase: 5300 } } });
    assert.deepEqual(raised, { ...baseline, zIndexPopupBase: 5300 });
    const dark = { theme: { algorithm: theme.darkAlgorithm, token: { motion: false } } };
    assert.equal(fromAnt(dark).mode, 'dark');
    assert.equal(fromAnt(dark).motion, false);
    assert.equal(fromAnt(dark, { algorithm: glass.theme.defaultAlgorithm }).mode, 'light');

    const fromAdhere = (settings) =>
      readTokens(glass, (child) =>
        h(Context.Provider, { value: { theme: settings } }, h(Adhere, null, child)),
      );
    assert.deepEqual(fromAdhere({}), baseline);
    const value = fromAdhere({
      colorPrimary: '#146c46',
      colorTextBase: '#111111',
      colorBgBase: '#fafafa',
      colorBorderBase: '#222222',
      colorSplitBase: '#333333',
      fontSizeBase: '1.2rem',
      borderRadiusBase: 0,
      lineWidth: 0,
      lintType: 'dashed',
    });
    assert.equal(value.colorPrimary, '#146c46');
    assert.equal(value.colorBorder, '#222222');
    assert.equal(value.colorSplit, '#333333');
    assert.equal(value.fontSize, '1.2rem');
    assert.equal(value.borderRadius, 0);
    assert.equal(value.lineWidth, 0);
    assert.equal(value.lineType, 'dashed');
    assert.equal(fromAdhere({ lineType: 'dotted', lintType: 'dashed' }).lineType, 'dotted');
  });

  test(`${dir} 双宿主逐字段合并并支持跨模块 Context、优先级及显式覆盖`, async () => {
    const glass = await load(name);
    const { LiquidGlassProvider: Both } = await load(`${name}/integrations`);
    const { ConfigProvider } = require('antd');
    const { Context } = await import('@baifendian/adhere-ui-configprovider/es/Context.js');
    const sample = (options = {}, adhere = { colorPrimary: '#008844' }) =>
      readTokens(glass, (child) =>
        h(
          ConfigProvider,
          { theme: { token: { colorPrimary: '#1166ff', borderRadius: 13 } } },
          h(
            Context.Provider,
            { value: { theme: adhere } },
            h(Both, { adhereContext: Context, ...options }, child),
          ),
        ),
      );
    assert.equal(sample().colorPrimary, '#008844');
    assert.equal(sample().borderRadius, 13);
    assert.equal(sample({ priority: ['antd', 'adhere'] }).colorPrimary, '#1166ff');
    assert.equal(
      sample({ priority: ['adhere'] }).borderRadius,
      glass.theme.getDesignToken().borderRadius,
    );
    assert.equal(sample({}, {}).colorPrimary, '#1166ff');
    assert.equal(sample({ theme: { token: { colorPrimary: '#bb0033' } } }).colorPrimary, '#bb0033');
  });

  test(`${dir} 控件继承宿主设置，组件主题和实例属性依次覆盖`, async () => {
    const { Checkbox, Switch, RangeSlider, Icon } = await load(name);
    const { LiquidGlassProvider } = await load(`${name}/antd`);
    const { ConfigProvider, theme } = require('antd');
    const html = renderToStaticMarkup(
      h(
        ConfigProvider,
        { theme: { algorithm: theme.darkAlgorithm, token: { motion: false } } },
        h(
          LiquidGlassProvider,
          {
            theme: {
              components: {
                Checkbox: { boxSize: 36 },
                Icon: { size: 29, strokeWidth: 3, color: '#334455' },
              },
            },
          },
          h(Checkbox),
          h(Checkbox, { size: 'sm' }),
          h(Switch, { theme: 'light' }),
          h(RangeSlider, { disabled: true }),
          h(Icon, { color: '#112233' }),
        ),
      ),
    );
    assert.match(html, /<button[^>]*width:36px;height:36px[^>]*role="checkbox"/);
    assert.match(html, /<button[^>]*width:18px;height:18px[^>]*role="checkbox"/);
    assert.match(html, /<canvas[^>]*data-lg-family="Switch"[^>]*data-lg-mode="light"/);
    assert.match(
      html,
      /<canvas[^>]*data-lg-family="RangeSlider"[^>]*data-lg-motion="off"[^>]*data-lg-mode="dark"/,
    );
    assert.match(html, /data-slot="slider"[^>]*data-disabled/);
    assert.match(html, /<svg[^>]*width="29"[^>]*stroke="#112233"[^>]*stroke-width="3"/);
  });
}

test('控件光学系数按原始单位缩放，各实例不修改共享默认值', () => {
  const { controlOptics, sliderOptics } = require('../lib/liquid-glass/controls/glass/physics.js');
  const token = { glassRefraction: 1.2, glassShadow: 0, glassDispersion: 0 };
  assert.equal(controlOptics(token, 26).refraction, 26 * 1.2);
  assert.equal(controlOptics(token).refraction, 37 * 1.2);
  const own = controlOptics({ ...token, lensOptics: { refraction: 30, blurEdge: NaN } });
  assert.equal(own.refraction, 30);
  assert.equal(own.blurEdge, sliderOptics.blurEdge);
  assert.equal(own.shadowOpacity, 0);
  assert.equal(own.dispersion, 0);
  assert.deepEqual(controlOptics({}), sliderOptics);
  assert.equal(sliderOptics.refraction, 37);
});
