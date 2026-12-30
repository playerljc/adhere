const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const locales = ['ar_EG', 'en_US', 'pt_PT', 'zh_CN'];
const textField =
  /^(aria-(label|valuetext|description|roledescription)|labels?|\w+Label|pendingAnnouncement|title|placeholder|empty|less|clear)$/;

function parse(file, text = fs.readFileSync(file, 'utf8')) {
  return ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
}

// 直接读取每个语言包的原始词条，避免主语言或服务的回退掩盖漏译。
function dictionary(locale) {
  const file = path.resolve(root, '../adhere-util-intl/src/locales', locale + '.js');
  const data = parse(file).statements.find(ts.isExportAssignment)?.expression;
  assert.ok(data && ts.isArrayLiteralExpression(data), file + ' 应默认导出语言包数组');
  const entries = new Map();
  for (const item of data.elements) {
    // IntlService 仅为数组中的字符串生成局部编号，具名 key 来自对象。
    if (ts.isStringLiteralLike(item)) continue;
    assert.ok(ts.isObjectLiteralExpression(item), file + ' 无法静态读取语言包对象');
    for (const property of item.properties) {
      if (!ts.isPropertyAssignment(property)) continue;
      const value = property.initializer;
      entries.set(property.name.text, ts.isStringLiteralLike(value) ? value.text : undefined);
    }
  }
  return entries;
}

function isIntlGet(node) {
  if (!ts.isCallExpression(node)) return false;
  const access = node.expression;
  if (!ts.isPropertyAccessExpression(access) && !ts.isElementAccessExpression(access)) return false;
  if (!ts.isIdentifier(access.expression) || access.expression.text !== 'Intl') return false;
  return ts.isPropertyAccessExpression(access)
    ? access.name.text === 'get'
    : ts.isStringLiteralLike(access.argumentExpression) && access.argumentExpression.text === 'get';
}

function argumentsOf(node, source, where) {
  const [key, params] = node.arguments;
  assert.ok(
    key && ts.isStringLiteralLike(key) && /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/.test(key.text),
    `${where} Intl.get 需要静态小写词条名，收到 ${key?.getText(source)}`,
  );
  const names = [];
  if (params) {
    const message = `${where} ${key.text} 需要可静态检查的插值参数对象`;
    assert.ok(ts.isObjectLiteralExpression(params), message);
    for (const prop of params.properties) {
      assert.ok(
        (ts.isPropertyAssignment(prop) || ts.isShorthandPropertyAssignment(prop)) &&
          !ts.isComputedPropertyName(prop.name),
        message,
      );
      names.push(prop.name.text);
    }
  }
  return { where, key: key.text, names: names.sort() };
}

function calls(source) {
  const result = [];
  function location(node) {
    const position = source.getLineAndCharacterOfPosition(node.getStart(source));
    return `${path.relative(root, source.fileName)}:${position.line + 1}:${position.character + 1}`;
  }

  // 只检查组件提供的默认文案和展示属性。跳过条件、标识符、调用参数以及业务传入的内容。
  function checkText(node) {
    if (!node) return;
    if (ts.isJsxExpression(node) || ts.isParenthesizedExpression(node))
      return checkText(node.expression);
    if (ts.isArrowFunction(node)) return checkText(node.body);
    if (ts.isConditionalExpression(node)) {
      checkText(node.whenTrue);
      checkText(node.whenFalse);
    } else if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if (op === ts.SyntaxKind.QuestionQuestionToken || op === ts.SyntaxKind.BarBarToken) {
        checkText(node.right);
      }
    } else if (ts.isObjectLiteralExpression(node)) {
      for (const prop of node.properties)
        if (ts.isPropertyAssignment(prop)) checkText(prop.initializer);
    } else if (ts.isTemplateExpression(node)) {
      checkText(node.head);
      for (const part of node.templateSpans) checkText(part.literal);
    } else if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateLiteralToken(node) ||
      ts.isJsxText(node)
    ) {
      assert.doesNotMatch(
        node.text,
        /\p{L}/u,
        `${location(node)} 默认文案应使用 Intl.get：${node.text.trim()}`,
      );
    }
  }

  function visit(node) {
    if (ts.isJsxText(node)) checkText(node);
    if (ts.isBindingElement(node) || ts.isJsxAttribute(node) || ts.isVariableDeclaration(node)) {
      const name = (node.propertyName ?? node.name).text;
      if (name && textField.test(name)) checkText(node.initializer);
    }
    if (isIntlGet(node)) result.push(argumentsOf(node, source, location(node)));
    ts.forEachChild(node, visit);
  }
  visit(source);
  return result;
}

function checkMessage({ where, key, names }, locale, message) {
  const context = `${where} Intl.get('${key}') 对应 ${locale}.js`;
  assert.ok(message?.trim(), context + ' 缺少词条或译文为空');
  const placeholders = new Set();
  const rest = message.replace(/\{\s*(\w+)\s*\}/g, (_, name) => {
    placeholders.add(name);
    return '';
  });
  assert.doesNotMatch(rest, /[{}]/, context + ' 插值格式错误');
  assert.deepEqual([...placeholders].sort(), names, context + ' 插值参数与调用不一致');
}

test('Liquid Glass 使用的 Intl.get 词条在四个原始语言包中都有译文和匹配的参数', () => {
  const files = ts.sys.readDirectory(path.join(root, 'src'), ['.ts', '.tsx', '.js', '.jsx']);
  const uses = files.flatMap((file) => calls(parse(file)));
  assert.ok(uses.length, 'src 中未发现 Intl.get 调用，请检查国际化接入和扫描范围');
  for (const locale of locales) {
    const entries = dictionary(locale);
    for (const use of uses) checkMessage(use, locale, entries.get(use.key));
  }
});

test('按实际调用检查字面量 key，忽略注释、业务文案和浏览器原生 Intl API', () => {
  const sample = (code) => calls(parse(path.join(root, 'sample.tsx'), code));
  const uses = sample(`
    // Intl.get('忽略注释')
    const option = { label: 'Business label', value: '用户选择' };
    const [locale] = Intl.getCanonicalLocales('en-US');
    const item = <Button pendingAnnouncement="" aria-label={typeof option.label === 'string' ? option.label : ''} />;
    const text = <span>{Intl.get('slide_number', { index: slide })}</span>;
  `);
  assert.equal(uses.length, 1);
  const [use] = uses;
  assert.equal(use.key, 'slide_number');
  assert.deepEqual(use.names, ['index']);
  assert.deepEqual(sample("Intl['get']('slide_number', { index })")[0].names, ['index']);
  assert.throws(() => sample("Intl.get('slide_number', { ...args })"), /slide_number.*参数/);
  const [position] = sample("Intl.get('slide_position', { index: current + 1, total })");
  checkMessage(position, 'zh_CN', '共 {total} 张，第 {index} 张');
  checkMessage(use, 'en_US', 'Slide {index}');
  for (const invalid of [undefined, '   ', 'Slide', 'Slide {number}', 'Slide {{index}}']) {
    assert.throws(() => checkMessage(use, 'en_US', invalid), /sample\.tsx.*slide_number.*en_US/);
  }
  for (const key of [
    "'上一张'",
    "'Next slide'",
    'name',
    "'slide_' + suffix",
    '`slide_${suffix}`',
  ]) {
    assert.throws(() => sample(`Intl.get(${key})`), /sample\.tsx:1:1 .*静态/);
  }
  for (const code of [
    '<button aria-label="Close" />',
    '<Button pendingAnnouncement="Loading" />',
    '<button aria-label={label ?? "关闭"} />',
    'function Input({ clearLabel = "Clear" }) {}',
    'function Indicator({ label = i => `Slide ${i}` }) {}',
    'const label = ownLabel === undefined ? "Notifications" : ownLabel',
  ]) {
    assert.throws(() => sample(code), /sample\.tsx.*默认文案/);
  }
});
