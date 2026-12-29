const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const { compileStyles, marker } = require('./styles.cjs');

// 作用域由当前组件的 Hook 决定。嵌套 render 函数和 Portal 继承同一组属性。
// 编译前处理 JSX，避免依赖 CommonJS 重写后的标识符和 React 运行时实现。
function scopeStyles(context) {
  const { factory } = context;
  let token;
  function localToken(block) {
    for (const statement of block.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const { name, initializer } of statement.declarationList.declarations) {
        if (
          ts.isIdentifier(name) &&
          initializer &&
          ts.isCallExpression(initializer) &&
          initializer.expression.text === 'useGlassTokens'
        )
          return name;
      }
    }
    return undefined;
  }
  function visit(node) {
    const parent = token;
    if (ts.isBlock(node)) token = localToken(node) ?? parent;
    const result = ts.visitEachChild(node, visit, context);
    token = parent;
    if (ts.isJsxAttributes(node)) {
      const additions = [];
      const has = (name) => result.properties.some((prop) => prop.name?.text === name);
      if (has('className')) {
        additions.push(
          factory.createJsxAttribute(
            factory.createIdentifier(marker),
            factory.createStringLiteral(''),
          ),
        );
        if (token)
          additions.push(
            factory.createJsxSpreadAttribute(
              factory.createPropertyAccessExpression(token, 'attributes'),
            ),
          );
      }
      if (token && node.parent.tagName.text === 'GlassLayer' && !has('glassTokens')) {
        additions.push(
          factory.createJsxAttribute(
            factory.createIdentifier('glassTokens'),
            factory.createJsxExpression(undefined, token),
          ),
        );
      }
      if (additions.length)
        return factory.updateJsxAttributes(result, [...additions, ...result.properties]);
    }
    if (
      ts.isObjectLiteralExpression(result) &&
      result.properties.some(
        (prop) =>
          (ts.isPropertyAssignment(prop) || ts.isShorthandPropertyAssignment(prop)) &&
          prop.name.text === 'className',
      )
    ) {
      const attr = factory.createPropertyAssignment(
        factory.createStringLiteral(marker),
        factory.createStringLiteral(''),
      );
      const scoped = token
        ? [
            factory.createSpreadAssignment(
              factory.createPropertyAccessExpression(token, 'attributes'),
            ),
          ]
        : [];
      return factory.updateObjectLiteralExpression(result, [attr, ...scoped, ...result.properties]);
    }
    return result;
  }
  return (source) =>
    source.fileName.replaceAll('\\', '/').includes('/liquid-glass/') ? visit(source) : source;
}

// 补全相对模块路径，让 Node 和严格解析 ESM 的打包器都能直接加载。
function explicitExtensions(context) {
  function visit(node) {
    // 声明推断会生成 import("./types").Foo，NodeNext 也要求此处带扩展名。
    if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      const { literal } = node.argument;
      if (
        ts.isStringLiteral(literal) &&
        literal.text.startsWith('.') &&
        !path.extname(literal.text)
      ) {
        const arg = context.factory.createLiteralTypeNode(
          context.factory.createStringLiteral(literal.text + '.js'),
        );
        return ts.visitEachChild(
          node,
          (child) => (child === node.argument ? arg : visit(child)),
          context,
        );
      }
    }
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      const specifier = node.moduleSpecifier;
      if (specifier.text.startsWith('.') && !path.extname(specifier.text)) {
        return ts.visitEachChild(
          node,
          (child) =>
            child === specifier
              ? context.factory.createStringLiteral(specifier.text + '.js')
              : child,
          context,
        );
      }
    }
    return ts.visitEachChild(node, visit, context);
  }
  return visit;
}

// 与 babel-plugin-import 的 camel2DashComponentName 一致。每个子路径只加载目标模块。
function writeEntries(source, outDir) {
  for (const node of source.statements) {
    if (!ts.isExportDeclaration(node) || node.isTypeOnly || !node.exportClause) continue;
    const target = node.moduleSpecifier.text.replace(/^\.\//, '../') + '.js';
    for (const item of node.exportClause.elements) {
      if (item.isTypeOnly) continue;
      const name = item.name.text;
      const original = item.propertyName?.text || name;
      const dir = name
        .match(/([A-Z]+(?=[A-Z]|$))|([A-Z]?[^A-Z]+)/g)
        .join('-')
        .toLowerCase();
      const entry = path.join(outDir, dir);
      const esm = `export { ${original} as default } from '${target}';\n`;
      const cjs = `Object.defineProperty(exports, '__esModule', { value: true });\nexports.default = require('${target}').${original};\n`;
      fs.mkdirSync(entry, { recursive: true });
      fs.writeFileSync(path.join(entry, 'index.js'), outDir === 'es' ? esm : cjs);
      fs.writeFileSync(path.join(entry, 'index.d.ts'), esm);
    }
  }
}

function check(diagnostics) {
  if (diagnostics.length) {
    throw new Error(
      ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCanonicalFileName: (name) => name,
        getCurrentDirectory: process.cwd,
        getNewLine: () => '\n',
      }),
    );
  }
}

function build(outDir, css) {
  const config = outDir === 'es' ? 'tsconfig.esm.json' : 'tsconfig.cjs.json';
  const parsed = ts.getParsedCommandLineOfConfigFile(
    config,
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic: (error) => check([error]),
    },
  );
  check(parsed.errors);
  const program = ts.createProgram(parsed.fileNames, parsed.options);
  check(ts.getPreEmitDiagnostics(program));
  // 清理上一次构建的过期入口。outDir 只能是此子包下的 es 或 lib。
  fs.rmSync(path.resolve(__dirname, '..', outDir), { recursive: true, force: true });
  const result = program.emit(undefined, undefined, undefined, false, {
    before: [scopeStyles],
    after: [explicitExtensions],
    afterDeclarations: [explicitExtensions],
  });
  check(result.diagnostics);
  if (outDir === 'es')
    fs.writeFileSync(
      'es/package.json',
      JSON.stringify({
        type: 'module',
        imports: require('../package.json').imports,
      }) + '\n',
    );
  fs.writeFileSync(path.join(outDir, 'index.css'), css);
  writeEntries(program.getSourceFile('src/index.ts'), outDir);
}

async function main() {
  const css = await compileStyles();
  for (const dir of ['es', 'lib']) {
    if (!process.argv[2] || process.argv[2] === dir) build(dir, css);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
