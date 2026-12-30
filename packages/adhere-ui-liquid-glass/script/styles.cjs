const fs = require('node:fs');
const path = require('node:path');
const { Scanner } = require('@tailwindcss/oxide');
const postcss = require('postcss');
const selectors = require('postcss-selector-parser');
const parseValue = require('postcss-value-parser');
const { compile } = require('tailwindcss');

const marker = 'data-adhere-liquid-glass';
const scope = `:where([${marker}])`;
const qualifier = selectors().astSync(scope).first.first;

// 只解析组件库生成的 CSS 值。将原设计的 1rem 还原为 16px，再由作用域提供
// 每个设计像素对应的长度。媒体查询和容器边界不允许 var()，固定为 CSS px。
function designLengths(input, query = false) {
  if (!/\d(?:rem|px)\b/.test(input)) return input;
  const value = parseValue(input);
  value.walk((node) => {
    if (node.type === 'function' && node.value === 'url') return false;
    if (node.type !== 'word') return;
    const unit = parseValue.unit(node.value);
    if (!unit || !['rem', 'px'].includes(unit.unit)) return;
    const px = Number(unit.number) * (unit.unit === 'rem' ? 16 : 1);
    if (query || px === 0) node.value = px + 'px';
    else node.value = px === 1 ? 'var(--lg-unit, 1px)' : `calc(${px} * var(--lg-unit, 1px))`;
  });
  return value.toString();
}

// 布局仍由 Tailwind 生成。保留所有原始回退值，只替换具有稳定含义的视觉参数。
function themeDeclaration(decl) {
  const { prop, value } = decl;
  const selector = decl.parent.selector || '';
  const fallback = (name) => {
    decl.value = `var(--lg-${name}, ${value})`;
  };
  if (/^#3291ff$/i.test(value)) {
    fallback(selector.includes('focus-visible') ? 'control-outline' : 'color-primary');
  } else if (prop === 'outline-width' && selector.includes('focus-visible')) {
    fallback('control-outline-width');
  } else if (prop === '--tw-ring-shadow' && selector.includes('focus-visible')) {
    decl.value = value.replace('calc(2px +', 'calc(var(--lg-control-outline-width, 2px) +');
  } else if (prop === 'font-size' && value !== '0px') {
    fallback(
      selector.includes('text-xs')
        ? 'font-size-sm'
        : selector.includes('text-lg')
        ? 'font-size-lg'
        : 'font-size',
    );
  } else if (prop === 'font-weight' && Number(value) >= 600) {
    fallback('font-weight-strong');
  } else if (prop === 'line-height' && selector.includes('text-')) {
    fallback('line-height');
  } else if (prop === 'color') {
    if (/text-(red|rose)-/.test(selector)) fallback('color-error');
    else if (/text-(green|emerald)-/.test(selector)) fallback('color-success');
    else if (/text-(blue|sky)-/.test(selector)) fallback('color-primary');
    else if (/text-neutral-[3456]00/.test(selector)) fallback('color-text-secondary');
    else if (/text-(neutral-[89]00|black|white)/.test(selector) && !selector.includes('glass-tone'))
      fallback('color-text');
  } else if (prop === 'border-color' && /border-(white|black|neutral)/.test(selector)) {
    fallback('color-border');
  } else if (prop === 'border-width' && value === '1px') {
    fallback('line-width');
  } else if (prop === 'border-style') {
    fallback('line-type');
  } else if (prop === 'transition-duration') {
    fallback(
      selector.includes('150')
        ? 'motion-duration-fast'
        : selector.includes('300')
        ? 'motion-duration-slow'
        : 'motion-duration-mid',
    );
  } else if (prop === 'transition-timing-function') {
    fallback('motion-ease-in-out');
  } else if (/^(padding|margin|gap)/.test(prop)) {
    // 只映射标准间距，负值、补偿偏移、任意值和 auto 继续由组件布局控制。
    const spacing = /^\.(?:[pm][trblesxy]?|gap)-(1|2|3|4|5|6|8|12)$/.exec(selector);
    if (spacing) {
      const step = spacing[1];
      const suffix = { 1: 'xxs', 2: 'xs', 3: 'sm', 4: '', 5: 'md', 6: 'lg', 8: 'xl', 12: 'xxl' }[
        step
      ];
      const key = prop.split('-')[0];
      if (key !== 'gap' || suffix)
        fallback((key === 'gap' ? 'size' : key) + (suffix ? '-' + suffix : ''));
    }
  } else if (prop === 'border-radius' && /^\.rounded(?:-sm|-md|-lg|-xl|-2xl)?$/.test(selector)) {
    fallback(
      selector.endsWith('-sm')
        ? 'border-radius-sm'
        : /-[2x]*l[g]?$/.test(selector)
        ? 'border-radius-lg'
        : 'border-radius',
    );
  }
}

// Tailwind 的变体可能把工具类放在祖先、兄弟或 :is() 内，直接给类加限定符。
const scopedSelector = selectors((root) => {
  root.each((selector) => {
    selector.walkClasses((node) => {
      node.parent.insertBefore(node, qualifier.clone());
      return false;
    });
  });
});

async function compileStyles() {
  const base = path.resolve('src/liquid-glass');
  const scanner = new Scanner({ sources: [{ base, pattern: '**/*.{ts,tsx}', negated: false }] });
  const theme = fs.readFileSync(require.resolve('tailwindcss/theme.css'), 'utf8');
  // 内联主题值，不向 :root 写入变量，不加载全局 Preflight。
  const compiler = await compile(`
    ${theme.replace('@theme default', '@theme inline')}
    @custom-variant dark (&:where([data-lg-mode=dark], :not([data-lg-mode=light]):is(.dark, .dark *, [data-theme=dark], [data-theme=dark] *)));
    @tailwind utilities;
  `);
  const css = postcss.parse(compiler.build(scanner.scan()));
  css.walkDecls(themeDeclaration);
  css.walkDecls((decl) => {
    decl.value = designLengths(decl.value, decl.prop === 'initial-value');
  });
  css.walkAtRules(/^(media|container)$/, (query) => {
    query.params = designLengths(query.params, true);
  });
  css.walkRules((rule) => {
    if (rule.selector.startsWith('*,')) {
      // 不支持 @property 的浏览器所需的初始值。
      rule.selector = `${scope}, ${scope}::before, ${scope}::after, ${scope}::backdrop`;
    } else {
      rule.selector = scopedSelector.processSync(rule.selector);
    }
  });
  const baseStyles = fs.readFileSync(path.resolve('src/base.css'), 'utf8');
  return baseStyles + '\n' + css.toString().replaceAll('--tw-', '--adhere-lg-') + '\n';
}

module.exports = { compileStyles, marker };
