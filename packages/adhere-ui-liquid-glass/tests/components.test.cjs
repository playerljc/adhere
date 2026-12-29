const assert = require('node:assert/strict');
const test = require('node:test');
const { createElement: h } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const glass = require('../lib');

// 分离主题样式表，避免仅生成了 CSS 变量就误判为组件已应用样式。
function render(family, tokens, props, ...children) {
  const theme = {
    token: { glassTint: 0.5, glassShadow: 0 },
    components: { [family]: tokens },
  };
  const html = renderToStaticMarkup(
    h(glass.LiquidGlassProvider, { theme }, h(glass[family], props, ...children)),
  );
  const body = html.replace(/<style\b[^>]*>.*?<\/style>/gs, '');
  assert.ok(body.includes(`data-lg-family="${family}"`), `${family} 缺少主题作用域`);
  assert.doesNotMatch(body, /NaN|Infinity|undefinedpx/);
  return {
    contains(...fragments) {
      for (const fragment of fragments) {
        assert.ok(body.includes(fragment), `${family} 渲染结果缺少 ${fragment}`);
      }
    },
    // 弹层、动画和 Canvas 在客户端运行，SSR 先验证对应组件作用域的变量。
    variable(declaration) {
      const rule = new RegExp(`\\[data-lg-family="${family}"\\]\\{[^}]*${declaration}(?:;|})`);
      assert.ok(rule.test(html), `${family} 样式表缺少 ${declaration}`);
    },
  };
}

test('GlassButton 使用着色背景与图标间距', () => {
  render(
    'GlassButton',
    { tintedBg: 'pink', iconGap: 11 },
    { material: 'tinted', icon: h(glass.Icon) },
    '保存',
  ).contains('background-color:pink', 'gap:11px');
});

test('GlassButton asChild 合并子节点样式，显式背景优先', () => {
  render(
    'GlassButton',
    { tintedBg: 'pink', iconGap: 11 },
    { material: 'tinted', asChild: true },
    h('a', { href: '#details', style: { backgroundColor: 'purple' } }, '详情'),
  ).contains('href="#details"', 'background-color:purple', 'gap:11px');
});

test('GlassActionButton 箭头宽高跟随 arrowSize', () => {
  render('GlassActionButton', { arrowSize: 24 }, { onAction: async () => {} }, '发布').contains(
    'width:24px',
    'height:24px',
  );
});

test('GlassButtonGroup 分隔线继承组件组的宽度和颜色', () => {
  render(
    'GlassButtonGroup',
    { separatorWidth: 5, separatorColor: 'teal' },
    null,
    h(glass.GlassButtonGroupSeparator),
  ).contains('data-lg-component="GlassButtonGroupSeparator"', 'width:5px', 'background-color:teal');
});

test('GlassSlideToConfirm 根据滑块尺寸调整轨道布局', () => {
  render(
    'GlassSlideToConfirm',
    { thumbSize: 52, trackColor: 'pink' },
    { onConfirm: () => {} },
    '滑动确认',
  ).contains('width:52px', 'height:60px', 'background-color:pink');
});

test('GlassBadge 使用自定义圆点颜色', () => {
  render('GlassBadge', { dotColor: 'crimson' }, null, '新消息').contains('background:crimson');
});

test('GlassCard 继承全局色调，显式零模糊覆盖组件配置', () => {
  render('GlassCard', { glassBlur: 7 }, { blur: 0 }, '卡片').contains(
    '--glass-card-tint:50%',
    '--glass-card-blur:0px',
  );
});

test('GlassCounter 零步进时长仍输出初始数值', () => {
  const counter = render('GlassCounter', { stepDur: 0 }, { value: 12, locales: 'en-US' });
  counter.contains('>12</span>');
  counter.variable('--lg-step-dur:0');
});

test('GlassDateReel 选中行背景与滚轮行高可配置', () => {
  render(
    'GlassDateReel',
    { rowHeight: 41, selectedBg: 'skyblue' },
    { mode: 'date', defaultValue: '2024-12-29' },
  ).contains('line-height:41px', 'background-color:skyblue');
});

test('GlassInput 同时应用两侧输入内边距', () => {
  render('GlassInput', { inputPadding: 17 }).contains('padding-left:17px', 'padding-right:17px');
});

test('GlassSearch 应用输入框高度与结果区底色', () => {
  render(
    'GlassSearch',
    { controlHeight: 42, resultBg: 'ivory' },
    { layers: [], label: '搜索', placeholder: '输入关键词' },
  ).contains('height:42px', 'background-color:ivory');
});

test('GlassSelect 关闭状态保留选项高度变量和组合框语义', () => {
  const select = render('GlassSelect', { optionHeight: 23 }, { label: '城市', options: [] });
  select.contains('role="combobox"', 'aria-expanded="false"', '城市');
  select.variable('--lg-option-height:23px');
});

test('GlassTabs 选中项应用主题背景', () => {
  render(
    'GlassTabs',
    { activeBg: 'orange' },
    {
      options: [{ label: '概览', value: 'overview' }],
      value: 'overview',
      onValueChange: () => {},
      'aria-label': '页面',
    },
  ).contains('background-color:orange');
});

test('GlassTabBar 选中色与面板背景分别生效', () => {
  render(
    'GlassTabBar',
    { activeColor: 'navy', panelBg: 'ivory' },
    { items: [{ label: '首页', value: 'home', icon: h(glass.Icon) }], 'aria-label': '导航' },
    h(glass.GlassTabBarPanel, { value: 'home' }, '内容'),
  ).contains('--tab-bar-accent:navy', 'background-color:ivory');
});

test('GlassAccordion 深层触发器继承内边距', () => {
  const trigger = h(glass.GlassAccordionTrigger, null, '详情');
  const item = h(glass.GlassAccordionItem, { value: 'details' }, trigger);
  render(
    'GlassAccordion',
    { triggerPadding: 19 },
    null,
    h(glass.GlassAccordionList, null, item),
  ).contains('data-lg-component="GlassAccordionTrigger"', 'padding:19px');
});

test('GlassCarousel 指示器宽度随圆点尺寸调整', () => {
  render(
    'GlassCarousel',
    { indicatorSize: 9, controlColor: 'teal' },
    null,
    h(glass.GlassCarouselSlides, null, h(glass.GlassCarouselItem, null, '封面')),
    h(glass.GlassCarouselControls, null, h(glass.GlassCarouselIndicators, { count: 3 })),
  ).contains('封面', '--lg-indicator-size:9px', '--lg-indicator-bar:27px', 'color:teal');
});

for (const family of ['GlassDropdownMenu', 'GlassMenu']) {
  test(`${family} 触发器和分隔线同时继承主题`, () => {
    render(
      family,
      { controlHeight: 39, separatorColor: 'tomato' },
      null,
      h(glass[`${family}Trigger`], null, '操作'),
      h(glass[`${family}Separator`]),
    ).contains('height:39px', 'background-color:tomato');
  });
}

test('GlassPopover 应用触发器高度和标题颜色', () => {
  render(
    'GlassPopover',
    { controlHeight: 39, titleColor: 'indigo' },
    null,
    h(glass.GlassPopoverTrigger, null, '打开'),
    h(glass.GlassPopoverTitle, null, '说明'),
  ).contains('height:39px', 'color:indigo');
});

test('GlassDialog 内联打开时应用遮罩、面板、页脚和关闭按钮配置', () => {
  render(
    'GlassDialog',
    { maskOpacity: 0.25, panelWidth: 413, footerGap: 19, closeSize: 32 },
    { defaultOpen: true },
    h(glass.GlassDialogTrigger, null, '打开'),
    h(
      glass.GlassDialogContent,
      { inline: true },
      h(glass.GlassDialogTitle, null, '确认'),
      h(glass.GlassDialogFooter, null, h(glass.GlassDialogClose, null, '关闭')),
    ),
  ).contains('--glass-dialog-dim:25%', 'width:413px', 'gap:19px', 'height:32px');
});

test('GlassToaster 支持零堆叠间距和局部模糊值', () => {
  render('GlassToaster', { stackGap: 0, glassBlur: 7 }).contains(
    '--glass-toast-gap:0px',
    '--glass-toast-blur:7px',
  );
});

test('Icon 将主题尺寸、颜色和线宽写入 SVG', () => {
  render('Icon', { size: 31, color: 'teal', strokeWidth: 1.75 }, { name: 'bell' }).contains(
    'width="31"',
    'height="31"',
    'stroke="teal"',
    'stroke-width="1.75"',
  );
});

test('Checkbox 同步方框和标签尺寸，保留选中状态', () => {
  render('Checkbox', { boxSize: 27 }, { label: '同意', checked: true }).contains(
    'width:27px',
    'min-height:27px',
    'aria-checked="true"',
  );
});

test('Switch 独立配置选中色与标签文本色', () => {
  const toggle = render(
    'Switch',
    { checkedColor: 'green', colorText: 'navy' },
    { label: '通知', checked: true },
  );
  toggle.contains('role="switch"', 'aria-checked="true"', 'color:navy');
  toggle.variable('--lg-checked-color:green');
});

test('RangeSlider 配置填充色和标签颜色后仍提交指定值', () => {
  const slider = render(
    'RangeSlider',
    { fillColor: 'purple', colorText: 'indigo' },
    { value: 24, name: 'volume', label: '音量' },
  );
  slider.contains('role="slider"', 'name="volume"', 'value="24"', 'color:indigo');
  slider.variable('--lg-fill-color:purple');
});
