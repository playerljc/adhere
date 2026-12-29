const path = require('path');

module.exports = {
  getConfig({ webpackConfig, plugins }) {
    if (webpackConfig.output.libraryTarget !== 'umd') return;

    // 与包入口共用预编译的样式和组件，保留整套命名导出。
    const css = path.resolve(__dirname, 'es/index.css');
    webpackConfig.entry.index = [css, path.resolve(__dirname, 'es/index.js')];
    delete webpackConfig.output.libraryExport;
    webpackConfig.output.publicPath = 'auto';
    webpackConfig.module.rules.find((rule) => rule.test.test('index.css')).include.push(css);
    webpackConfig.plugins = webpackConfig.plugins.filter(
      (plugin) => !(plugin instanceof plugins.HtmlWebpackPlugin),
    );
    // UMD 会内联 UI SDK，两个 SDK 包使用相同的许可证。
    webpackConfig.plugins.push(
      new plugins.CopyWebpackPlugin({
        patterns: [
          {
            from: path.join(path.dirname(require.resolve('@ui-sdk/core/package.json')), 'LICENSE'),
            to: 'UI-SDK-LICENSE.txt',
          },
        ],
      }),
    );
    webpackConfig.externals = {
      react: { root: 'React', commonjs: 'react', commonjs2: 'react', amd: 'react' },
      'react-dom': {
        root: 'ReactDOM',
        commonjs: 'react-dom',
        commonjs2: 'react-dom',
        amd: 'react-dom',
      },
    };
  },
};
