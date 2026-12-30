const assert = require('node:assert/strict');
const test = require('node:test');
const { createElement: h, createContext } = require('react');
const { renderToStaticMarkup: render } = require('react-dom/server');
const catalog = require('@baifendian/adhere-util-intl').default;
const { name } = require('../package.json');

const core = require(name);
const { LiquidGlassProvider: Provider } = core;
const { localeDirection, resolveDirection } = require('../lib/theme/resolveDirection');

function probe(glass = core) {
  function Read() {
    const { direction, isRTL } = glass.useDirection();
    assert.equal(isRTL, direction === 'rtl');
    assert.equal(glass.theme.useDirection().direction, direction);
    return h('output', null, direction);
  }
  return h(Read);
}

function read(tree) {
  return Array.from(render(tree).matchAll(/<output>(ltr|rtl)<\/output>/g), (match) => match[1]);
}

test('识别语言和显式书写系统，非法语言继续回退', () => {
  for (const tag of ['ar_EG', 'ar-EG', 'he', 'fa', 'ur', 'az-Arab', 'pa_PK']) {
    assert.equal(localeDirection(tag), 'rtl', tag);
  }
  for (const tag of ['zh_CN', 'en_US', 'pt_PT', 'ar-Latn', 'az_Latn']) {
    assert.equal(localeDirection(tag), 'ltr', tag);
  }
  for (const tag of [undefined, '', 'en--US', 'und', 'not_a_locale!', 0]) {
    assert.equal(localeDirection(tag), undefined);
  }
  const policy = { lang: 'he', host: 'ltr', localeFirst: true };
  assert.equal(resolveDirection(policy, 'bad tag'), 'rtl');
  assert.equal(resolveDirection(policy, 'en'), 'ltr');
  assert.equal(resolveDirection({ host: 'rtl', mode: 'auto' }), undefined);
});

test('缺少原生 Locale 时仍按语言和脚本判断方向', (t) => {
  const Locale = global.Intl.Locale;
  t.after(() => {
    global.Intl.Locale = Locale;
  });
  global.Intl.Locale = undefined;
  for (const tag of ['ar_EG', 'he', 'fa', 'ur', 'az-Arab']) {
    assert.equal(localeDirection(tag), 'rtl');
  }
  assert.equal(localeDirection('ar-Latn'), 'ltr');
  assert.equal(localeDirection('und'), undefined);
});

test('服务端保留自然继承，默认不包裹，只有显式 wrapper 才添加容器', () => {
  assert.equal(catalog.isInit(), false);
  assert.deepEqual(read(h(Provider, null, probe())), ['ltr']);
  const plain = (props) =>
    render(h(Provider, props, h('p', null, 'A'))).replace(/<style[^>]*>.*?<\/style>/gs, '');
  assert.equal(plain({ direction: 'rtl' }), '<p>A</p>');
  assert.equal(plain({ direction: 'rtl', wrapper: true }), '<div dir="rtl"><p>A</p></div>');
  assert.equal(plain({ direction: 'auto', wrapper: true }), '<div><p>A</p></div>');
  assert.equal(catalog.isInit(), false);
});

for (const format of ['lib', 'es']) {
  test(format + ' 宿主顺序与主题顺序相互独立，嵌套 auto 跳过外层固定方向', async () => {
    const load = (path) => (format === 'es' ? import(path) : require(path));
    const glass = await load(name);
    const { LiquidGlassProvider: Both } = await load(name + '/integrations');
    const { LiquidGlassProvider: Adhere } = await load(name + '/adhere');
    const { LiquidGlassProvider: Ant } = await load(name + '/antd');
    const { ConfigProvider } = require('antd');
    const P = glass.LiquidGlassProvider;
    const context = createContext({ intl: { lang: 'ar_EG' } });
    const sample = probe(glass);
    const localeFirst = ['locale', 'host'];
    assert.deepEqual(read(h(Adhere, { adhereContext: context }, sample)), ['rtl']);
    assert.deepEqual(read(h(ConfigProvider, { direction: 'rtl' }, h(Ant, null, sample))), ['rtl']);
    const result = read(
      h(
        ConfigProvider,
        { direction: 'ltr' },
        h(
          Both,
          { adhereContext: context, priority: ['antd', 'adhere'] },
          sample,
          h(P, { directionPriority: localeFirst }, sample, h(P, null, sample)),
          h(
            P,
            { direction: 'ltr' },
            h(P, { rem: false, theme: { inherit: false } }, sample),
            h(P, { direction: 'auto' }, sample, h(P, null, sample)),
          ),
          sample,
        ),
      ),
    );
    assert.deepEqual(result, ['ltr', 'rtl', 'rtl', 'ltr', 'rtl', 'rtl', 'ltr']);
  });
}

test('组件根应用方向，asChild、输入框 auto 和局部覆盖保留各自语义', () => {
  const within = (child) => render(h(Provider, { direction: 'rtl' }, child));
  assert.match(within(h(core.GlassButton, {}, 'A')), /<button[^>]* dir="rtl"/);
  assert.match(
    within(h(core.GlassButton, { asChild: true }, h('a', { dir: 'ltr' }, 'A'))),
    /<a [^>]*dir="ltr"/,
  );
  assert.match(
    within(h(core.GlassInput, { dir: 'auto', defaultValue: 'مرحبا' })),
    /<input[^>]* dir="auto"/,
  );
  assert.deepEqual(
    read(h(Provider, { direction: 'rtl' }, h(core.GlassCard, { dir: 'ltr' }, probe()), probe())),
    ['ltr', 'rtl'],
  );
  assert.match(
    within(h(core.GlassSlideToConfirm, { dir: 'ltr', onConfirm() {} }, 'Go')),
    /dir="ltr"/,
  );
});

test('局部转场绑定方向，物理边和实际坐标保持不变，SSR 无动画时安全退出', (t) => {
  let api;
  function Capture() {
    api = core.useLiquidGlass();
    return null;
  }
  render(h(Provider, { direction: 'rtl' }, h(Capture)));
  const control = {
    closest: () => null,
    matches: () => true,
    querySelector: () => null,
    getAttribute: () => null,
    getBoundingClientRect: () => ({ left: 20, right: 220, top: 50, height: 40, width: 200 }),
  };
  assert.equal(
    api.sweepPage({ at: { x: 10, y: 20 }, from: 'start', work: Promise.resolve(), change() {} }),
    false,
  );
  api.warmSweep(control, 'end')();
  api.pullPage(control, 'start')();
  t.after(() => {
    delete global.document;
    delete global.innerWidth;
    delete global.innerHeight;
  });
  global.document = { querySelectorAll: () => [] };
  global.innerWidth = 900;
  global.innerHeight = 600;
  assert.equal(api.sweepFrom(control, 'start').from, 'right');
  assert.equal(api.sweepFrom(control, 'end').from, 'left');
  assert.deepEqual(api.sweepFrom(control, 'left').at, { x: 0, y: 70 });
  assert.deepEqual(api.sweepFrom(control, 'right').at, { x: 900, y: 70 });
  assert.deepEqual(api.sweepFrom(control, 'top').at, { x: 120, y: 0 });
  assert.deepEqual(api.sweepFrom(control, 'center').at, { x: 40, y: 70 });
  control.getAttribute = () => 'ltr';
  assert.equal(api.sweepFrom(control, 'start').from, 'left');
  assert.deepEqual(core.sweepFrom(control, 'center').at, { x: 200, y: 70 });
});

test('初始化后的 Intl 优先于 Adhere 语言，固定和自动方向随语言独立变化', async () => {
  const { LiquidGlassProvider: Adhere } = require(name + '/adhere');
  const context = createContext({ intl: { lang: 'en_US' } });
  const tree = h(
    Adhere,
    { adhereContext: context },
    probe(),
    h(Provider, { direction: 'ltr' }, probe(), h(Provider, { direction: 'auto' }, probe())),
  );
  for (const code of ['ar_EG', 'zh_CN', 'ar_EG']) {
    const locales = { [code]: require('@baifendian/adhere-util-intl/lib/locales/' + code).default };
    await catalog.init({ currentLocale: code, mainLanguage: code, locales }, catalog.isInit());
    const dir = code === 'ar_EG' ? 'rtl' : 'ltr';
    assert.deepEqual(read(tree), [dir, 'ltr', dir]);
  }
});
