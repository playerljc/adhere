const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const postcss = require('postcss');
const { createElement: h } = require('react');
const { renderToStaticMarkup: render } = require('react-dom/server');

const breakPoints = require('../e2e/LiquidGlassProvider/breakPoints.json');
const lib = require('../lib');
const { useGlassTokens } = require('../lib/theme/context');
const { pxOnly, resolveRem } = require('../lib/theme/rem');

const { LiquidGlassProvider: Provider, GlassButton, useRem } = lib;

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-6, actual + ' != ' + expected);
}

test('原始断点文件按视口宽度命中六档，包含小数上下界', () => {
  const edges = [
    [0, 575.98, 'mobile', 37.5],
    [576, 767.98, 'mobileSM', 57.6],
    [768, 991.98, 'tablet', 76.8],
    [992, 1199.98, 'tabletLG', 102.4],
    [1200, 1399.98, 'laptop', 144],
    [1400, 3840, 'desktop', 192],
  ];
  for (const [min, max, name, divisor] of edges) {
    for (const width of [min, max]) {
      const current = resolveRem({ breakPoints }, width, 144);
      assert.equal(current.breakPoint, name);
      assert.equal(current.rootValue, divisor);
      close(parseFloat(current.cssLength(40)), 40 / divisor);
      close(current.pixels(40), (40 / divisor) * 144);
    }
  }
});

test('支持自定义键名、缺省边界和断点回退，保留原始设计参数', () => {
  const points = Object.freeze({
    wide: { minWidth: 1200, rootValue: 100, designWidth: 1920 },
    thin: { maxWidth: 600, designWidth: 375 },
  });
  const config = Object.freeze({ breakPoints: points, designWidth: 1440 });
  assert.equal(resolveRem(config, 1500).rootValue, 100);
  assert.equal(resolveRem(config, 390).rootValue, 37.5);
  assert.equal(resolveRem(config, 940).rootValue, 144);
  assert.equal(resolveRem({ breakPoints }, 575.99), pxOnly);
  assert.equal(resolveRem({ breakPoints }, undefined), pxOnly);
  for (const designWidth of [0, -120, NaN, Infinity, 1e-305, 1e307]) {
    assert.equal(resolveRem({ designWidth }, 1440), pxOnly);
  }
  assert.equal(resolveRem({ breakPoints: { wide: { rootValue: -1 } } }, 1440), pxOnly);
  assert.equal(resolveRem({ breakPoints: { bad: { minWidth: NaN, rootValue: 1 } } }, 1440), pxOnly);
});

test('切换设计宽度和根字号分别生效，局部缩放只应用一次', () => {
  const state = (designWidth, font, root = 'host') => resolveRem({ designWidth, root }, 1920, font);
  assert.deepEqual(
    [1920, 1440, 1920].map((w) => state(w, 144).pixels(40)),
    [30, 40, 30],
  );
  for (const font of [16, 37.5, 75, 144, 192]) {
    const host = state(1920, font);
    const local = state(1920, font, 'local');
    close(parseFloat(host.cssLength(40)), 40 / 192);
    close(host.pixels(40), (40 * font) / 192);
    close(parseFloat(local.cssLength(40)) * font, 40);
    close(local.pixels(40), 40);
    assert.equal(pxOnly.cssLength(40), 40);
    assert.equal(pxOnly.pixels(40), 40);
  }
});

test('只转换数值和纯 px 字符串，派生值、零、小数和负值保持单位语义', () => {
  const { cssLength } = resolveRem({ designWidth: 1000 });
  assert.equal(cssLength('-0.5px'), '-0.005rem');
  assert.equal(cssLength('0px'), '0rem');
  assert.equal(cssLength(2.5), '0.025rem');
  for (const length of ['1.5rem', '100%', 'var(--x)', 'calc(100% - 8px)', '10vw', undefined]) {
    assert.equal(cssLength(length), length);
  }
  const raw = lib.getDesignToken({ token: { controlHeight: '40px' } });
  assert.equal(raw.controlHeightSM, '32px');
  assert.equal(cssLength(raw.controlHeightSM), '0.32rem');
});

test('SSR 同时输出作用域单位、CSS 变量和内联样式，子区域可独立关闭并保留原始 Token', () => {
  const seen = [];
  function Read() {
    const rem = useRem();
    const button = useGlassTokens('GlassButton');
    seen.push([rem.rootValue, button.controlHeight, button.dimensions.gapMD]);
    return h(GlassButton, null, '提交');
  }
  const html = render(
    h(
      Provider,
      {
        rem: { designWidth: 1000 },
        theme: {
          token: { controlHeight: 40, fontSize: '16px', lineHeight: 1.5, zIndexPopupBase: 2500 },
          components: { GlassButton: { dimensions: { gapMD: 9 } } },
        },
      },
      h(Read),
      h(Provider, null, h(Read)),
      h(Provider, { rem: false }, h(Read)),
    ),
  );
  assert.deepEqual(seen, [
    [100, 40, 9],
    [100, 40, 9],
    [undefined, 40, 9],
  ]);
  for (const value of [
    '--lg-unit:0.01rem',
    '--lg-font-size:0.16rem',
    '--lg-line-height:1.5',
    '--lg-z-index-popup-base:2500',
    '--lg-unit:1px',
    'height:0.4rem',
    'gap:0.09rem',
    'height:40px',
    'gap:9px',
  ])
    assert.ok(html.includes(value), value);
  assert.doesNotMatch(html, /(NaN|Infinity|undefined)(px|rem)/);
  assert.equal(lib.defaultDimensions.GlassButton.gapMD, 8);
});

test('组件的显式尺寸覆盖全局高度，局部区域保留父级设计值和独立尺寸', () => {
  const html = render(
    h(
      Provider,
      {
        rem: { designWidth: 1000 },
        theme: {
          token: { controlHeight: 38, boxShadow: '0 -2px 6px rgba(0,0,0,.2)' },
          components: {
            GlassButton: { dimensions: { heightMD: 40 } },
            GlassInput: { dimensions: { heightMD: 52 } },
          },
        },
      },
      h(GlassButton, null, '提交'),
      h(lib.GlassInput),
      h(
        Provider,
        {
          theme: { components: { GlassButton: { dimensions: { gapMD: 10 } } } },
        },
        h(GlassButton, null, '提交'),
      ),
    ),
  );
  assert.match(html, /--lg-box-shadow:0 -0.02rem 0.06rem rgba/);
  assert.match(html, /height:0.4rem;gap:0.1rem/);
  assert.match(html, /height:0.52rem/);
  assert.equal(lib.defaultDimensions.GlassInput.heightMD, 40);
});

test('SSR 无视口时优先使用显式设计宽度，局部模式等待实测，不写根字号', () => {
  const seen = [];
  function Read() {
    seen.push(useRem().cssLength(40));
    return null;
  }
  for (const rem of [
    { breakPoints },
    { designWidth: 1000, breakPoints },
    { root: 'local', designWidth: 1000 },
  ]) {
    const html = render(h(Provider, { rem }, h(Read)));
    assert.doesNotMatch(html, /html\s*\{|body\s*\{|:root/);
  }
  assert.deepEqual(seen, [40, '0.4rem', 40]);
});

test('Adhere 的 media.designWidth 已是除数，仅显式继承时读取，优先使用外部配置', () => {
  const { Context } = require('@baifendian/adhere-ui-configprovider/lib/Context.js');
  const { LiquidGlassProvider: Adhere } = require('../lib/adhere');
  const seen = [];
  function Read() {
    seen.push(useRem().rootValue);
    return null;
  }
  for (const [active, rem] of [
    [true, undefined],
    [true, false],
    [false, { inheritAdhere: true }],
    [true, { inheritAdhere: true }],
    [true, { inheritAdhere: true, designWidth: 375 }],
  ]) {
    const value = { theme: {}, media: { isUseMedia: active, designWidth: 192 } };
    render(h(Context.Provider, { value }, h(Adhere, { rem }, h(Read))));
  }
  assert.deepEqual(seen, [undefined, undefined, undefined, 192, 37.5]);
});

test('预编译 CSS 中设计长度不依赖宿主 rem，保留容器限制和断点', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../es/index.css'), 'utf8');
  const sheet = postcss.parse(css);
  sheet.walkDecls((decl) => {
    assert.doesNotMatch(decl.value, /\drem\b/);
  });
  sheet.walkAtRules(/^(media|container)$/, (query) => {
    assert.doesNotMatch(query.params, /\drem\b|var\(--lg-unit/);
  });
  assert.match(css, /\.h-10\s*\{[^}]*--lg-unit, 1px/);
  assert.match(css, /@media \(width >= 640px\)/);
  assert.match(css, /max-width:\s*100%/);
});
