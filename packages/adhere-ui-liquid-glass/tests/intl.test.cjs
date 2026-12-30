const assert = require('node:assert/strict');
const test = require('node:test');
const { createElement: h, Fragment } = require('react');
const { renderToStaticMarkup: render } = require('react-dom/server');
const Intl = require('@baifendian/adhere-util-intl').default;
const { name } = require('../package.json');

const locales = Object.fromEntries(
  ['zh_CN', 'en_US', 'pt_PT', 'ar_EG'].map((code) => [
    code,
    require('@baifendian/adhere-util-intl/lib/locales/' + code).default,
  ]),
);

function activate(code) {
  return Intl.init({ currentLocale: code, mainLanguage: code, locales }, Intl.isInit());
}

test('首次渲染不会初始化或改写宿主语言', () => {
  const { Switch } = require(name);
  assert.equal(Intl.isInit(), false);
  assert.ok(render(h(Switch, { label: '业务开关' })).includes('业务开关'));
  assert.doesNotMatch(render(h(Switch)), /Notifications|通知|>notifications</);
  assert.equal(Intl.isInit(), false);
});

test('四种宿主语言在 CommonJS 和 ESM 下都可直接用于 SSR', async () => {
  const entries = [require(name), await import(name)];
  for (const [code, messages] of Object.entries(locales)) {
    await activate(code);
    const dict = Object.assign({}, ...messages);
    for (const glass of entries) {
      function check(component, key, props = {}, attr = 'aria-label') {
        const html = render(h(glass[component], props));
        const value = dict[key];
        assert.ok(
          value && html.includes(attr ? `${attr}="${value}"` : `>${value}<`),
          code + ' ' + component,
        );
      }
      check('Checkbox', 'remember_this_device', {}, null);
      check('Switch', 'notifications', {}, null);
      check('RangeSlider', 'volume', {}, null);
      check('GlassInput', 'clear', { defaultValue: 'A' });
      check('GlassAccordionPrevious', 'previous_item');
      check('GlassAccordionNext', 'next_item');
      check('GlassAccordionClose', 'close');
      check('GlassCarouselPlay', 'start_slide_rotation');
      check('GlassCarouselPrevious', 'previous_slide');
      check('GlassCarouselNext', 'next_slide');
      const html = render(
        h(
          glass.GlassCarousel,
          {},
          h(glass.GlassCarouselSlides, {}, h(glass.GlassCarouselItem, {}, 'A')),
          h(glass.GlassCarouselIndicators, { count: 2 }),
        ),
      );
      for (const role of [dict.carousel, dict.carousel_slide]) {
        assert.ok(html.includes(`aria-roledescription="${role}"`), code + ' ' + role);
      }
      for (const index of [1, 2]) {
        const label = dict.slide_number.replace('{index}', index);
        assert.ok(html.includes(`aria-label="${label}"`), code + ' ' + label);
      }
    }
  }
});

test('显式文案、空标签、序号函数、读屏名称和子内容保持优先', async () => {
  await activate('en_US');
  const g = require(name);
  const html = render(
    h(
      Fragment,
      {},
      h(g.Checkbox, { label: '' }),
      h(g.Switch, { label: '自定义开关' }),
      h(g.RangeSlider, { label: '自定义滑块' }),
      h(g.GlassInput, { defaultValue: 'X', clearLabel: '清空文字', placeholder: '输入名称' }),
      h(g.GlassAccordionClose, { 'aria-label': '收起卡片' }, '完成'),
      h(
        g.GlassCarousel,
        { 'aria-roledescription': '图册' },
        h(
          g.GlassCarouselSlides,
          {},
          h(g.GlassCarouselItem, { 'aria-label': '湖泊', 'aria-roledescription': '海报' }, '风景'),
        ),
        h(g.GlassCarouselPlay, { labels: { play: '开始', pause: '暂停' } }),
        h(g.GlassCarouselPrevious, { 'aria-label': '向前' }),
        h(g.GlassCarouselNext, { 'aria-label': '向后' }),
        h(g.GlassCarouselIndicators, { count: 2, label: (n) => '图片' + n }),
      ),
      h(g.GlassCarouselPlay, { 'aria-label': '播放专辑' }),
    ),
  );
  for (const text of [
    '自定义开关',
    '自定义滑块',
    '清空文字',
    '输入名称',
    '收起卡片',
    '完成',
    '图册',
    '湖泊',
    '海报',
    '风景',
    '开始',
    '向前',
    '向后',
    '图片2',
    '播放专辑',
  ]) {
    assert.ok(html.includes(text), text);
  }
  assert.doesNotMatch(html, /Remember this device|Start slide rotation|Next slide/);
});

test('时间滚轮优先使用原生 locale，缺少 dayPeriod 时取宿主词条', async (t) => {
  await activate('zh_CN');
  const { GlassDateReel } = require(name);
  const reel = h(GlassDateReel, { mode: 'time', hourCycle: 12, locale: 'en-US', value: '10:30' });
  assert.match(render(reel), />AM<.*>PM</s);

  const proto = globalThis.Intl.DateTimeFormat.prototype;
  const nativeParts = proto.formatToParts;
  t.mock.method(proto, 'formatToParts', function (date) {
    return nativeParts.call(this, date).filter((part) => part.type !== 'dayPeriod');
  });
  assert.match(render(reel), />上午<.*>下午</s);
});

test('语言切换和同语言词条更新均发布一次变更，取消订阅后停止通知', async () => {
  await activate('zh_CN');
  const seen = [];
  const before = Intl.getRevision();
  const unsubscribe = Intl.subscribe(() => seen.push(Intl.get('notifications')));
  try {
    await activate('en_US');
    Intl.load({ en_US: { notifications: 'Workspace alerts' } });
    assert.equal(Intl.getRevision(), before + 2);
    assert.ok(render(h(require(name).Switch)).includes('Workspace alerts'));
  } finally {
    unsubscribe();
    await activate('zh_CN');
  }
  assert.deepEqual(seen, ['Notifications', 'Workspace alerts']);
});
