"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.styleSheet = styleSheet;
const unitless = /^(?:lineHeight|fontWeight|zIndex|opacity|sizeStep|glass(?!Blur)|.*(?:Scale|Bounce|Alpha|Saturation|Opacity|Refraction|Dispersion))/i;
const px = /^(?:fontSize|size|controlHeight|controlOutlineWidth|borderRadius|padding|margin|lineWidth|glassBlur|.*(?:Gap|Radius|Width|Height|Padding|Size|Offset|Blur))$/i;
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const validName = /^[a-zA-Z][\w-]*$/;
// 只生成声明值，不允许输入构造选择器、额外规则或 HTML。
function declarations(values, prefix, publicOnly = false) {
    const vars = [];
    for (const [name, value] of Object.entries(values)) {
        if (!validName.test(name))
            continue;
        if (typeof value !== 'number' && typeof value !== 'string')
            continue;
        const css = String(value);
        if (!css || /[;{}<>\\\n\r]/.test(css) || /\/\*|url\(/i.test(css))
            continue;
        const suffix = typeof value === 'number' &&
            !unitless.test(name) &&
            (px.test(name) || /^(fontSize|borderRadius|controlHeight|size|padding|margin)/.test(name))
            ? 'px'
            : '';
        const key = kebab(name);
        if (!publicOnly)
            vars.push(`--lg-${key}:${css}${suffix}`);
        if (prefix && prefix !== 'lg')
            vars.push(`--${prefix}-${key}:var(--lg-${key},${css}${suffix})`);
    }
    return vars.join(';');
}
function styleSheet(scope, id) {
    const opt = scope.config.cssVar;
    const prefix = typeof opt === 'object' && opt.prefix && validName.test(opt.prefix)
        ? opt.prefix
        : opt
            ? 'adhere-glass'
            : undefined;
    const selector = `[data-adhere-liquid-glass][data-lg-scope="${id}"]`;
    const rules = [];
    // 仅在值已配置时生成额外状态样式，避免未配置的变量抹掉组件本身的颜色。
    function states(target, values) {
        const rule = (key, match, property) => {
            if (Object.hasOwn(values, key))
                rules.push(`${target}${match}{${property}:var(--lg-${kebab(key)})}`);
        };
        const disabled = ':is(input,textarea,button,select,[role="menuitem"],[role="option"]):is(:disabled,[aria-disabled="true"],[data-disabled])';
        const popup = ':is([data-glass-popup],[role="dialog"],[role="alertdialog"],[data-slot="dialog-backdrop"],[data-slot="toast-region"])';
        rule('colorText', ':is(input,textarea,select):not([aria-hidden="true"]):not(.text-transparent)', 'color');
        rule('colorLink', ':is(a[href])', 'color');
        rule('colorLinkHover', ':is(a[href]):hover', 'color');
        rule('colorLinkActive', ':is(a[href]):active', 'color');
        rule('colorTextDisabled', disabled, 'color');
        rule('colorBgContainerDisabled', disabled + ':not([data-glass-ready])', 'background-color');
        rule('zIndexPopupBase', popup, 'z-index');
        rule('boxShadowSecondary', '[data-glass-popup][data-glass-off]', 'box-shadow');
        rule('colorBgElevated', '[data-glass-popup][data-glass-off]:not([data-lg-popup-fill])', 'background-color');
    }
    // 每个节点都能重建作用域，Portal 无需复制祖先结构。
    const resets = scope.variableNames
        .filter((name) => validName.test(name) && !(name in scope.applied))
        .map((name) => `--lg-${kebab(name)}:initial`);
    const vars = declarations(scope.applied);
    const exposed = prefix ? declarations(scope.token, prefix, true) : '';
    if (vars || resets.length || exposed)
        rules.push(`${selector}{${[...resets, vars, exposed].filter(Boolean).join(';')}}`);
    states(selector, scope.applied);
    for (const attr of ['family', 'component']) {
        for (const [name, settings] of Object.entries(scope.components)) {
            if (!validName.test(name))
                continue;
            const componentVars = declarations(settings, prefix);
            const target = `${selector}[data-lg-${attr}="${name}"]`;
            if (componentVars)
                rules.push(`${target}{${componentVars}}`);
            states(target, settings);
        }
    }
    return rules.join('\n');
}
