# Liquid Glass 回归验证

在本子包执行以下命令。测试从构建产物导入模块，修改源码后先重新构建。

```sh
npm run typecheck
npm run buildpackage
npm test
npm run e2e
```

## 验证环境与结果

首轮完整验证使用 Windows、Node.js 24.15.0、TypeScript 5.9.3、React 19.2.7、Ant Design 6.5.1、Adhere ConfigProvider 2.11.0、Tailwind CSS 4.3.3 和 Chrome 159。上游源码基于 64e81488。浏览器测试使用 Chrome 的 SwiftShader WebGL2 和禁用 WebGL 的窄屏模拟。

- `npm test` 覆盖 24 个组件家族、组合子项、默认值与显式属性、嵌套主题、光学与弹簧、SSR、预编译 CSS、Babel 按需转换和宿主继承。包含文档中 12 段可独立导入的 TypeScript 示例。
- `tests/examples.test.cjs` 比较包的公开导出与 `e2e/catalog.json`，检查每个组件有独立目录、对应的 JSX 用法，并用 TypeScript 检查示例与构建产物的类型声明。
- `tests/rem.test.cjs` 复用尺寸预览中的六档 JSON，验证边界、配置替换、根字号、嵌套作用域、Adhere 换算除数、SSR 初始值及预编译 CSS。打开 `#LiquidGlassProvider` 的“尺寸与断点”，可在保留输入内容的同时切换模式、设计宽度和控件高度，对比 CSS 长度与实测像素。
- `npm pack --ignore-scripts` 生成的压缩包在临时消费目录中通过验证。按入口屏蔽未启用的宿主，分别验证独立、仅 Adhere、仅 Ant Design、双宿主。四组都通过 ESM 与 CommonJS 渲染，以及 TypeScript Bundler、NodeNext 严格检查。Node 24 会提示 Adhere 的 `es/Context.js` 缺少模块类型标记。
- 浏览器验证包括默认示例、双主题示例、打包后的组件交互和自定义 Portal。覆盖切换优先级、撤销覆盖、菜单与选项的作用域、开关和滑块、通知共存、弹窗内切换、关闭动效时的页面切换回退、卸载后清理。
- 核心 UMD 使用 ctbuild 的 Webpack 配置在临时输出目录单独构建。加载 React、ReactDOM、CSS、主脚本和异步分块后，主题按钮和开关测试通过。Webpack 提示完整入口约 1.09 MiB。按需引入业务组件时使用 ESM 入口。
- 本轮未在 Ant Design 5、Firefox、Safari、移动真机及不同型号的物理 GPU 上复测。自动化的数值与交互断言不能替代对各类 GPU 光学效果的目视检查。

## 浏览器复核步骤

1. 打开开发示例，先使用默认页的按钮、主题切换和对话框。搜索 `GlassDialogTitle`，打开对应页面并查看源码。验证浏览器后退可回到默认页。随后访问 `#theme`。
2. 第一张卡片默认跟随示例选中的 Ant Design 主色。打开“优先使用 Adhere 主色”后主色变为 `#bd482d`，第二张卡片仍为 `#8355ce`。子包默认顺序为 Adhere 优先，示例显式设置了切换顺序。
3. 在第二张卡片输入文字，切换接收更新，调整音量。依次操作局部深色、紧凑布局和三个动效参数，确认输入、开关、音量均保留。紧凑布局应缩小按钮高度。
4. 先后点击全局通知和局部通知，确认二者可以同时出现。打开第二张卡片的配置弹窗，用键盘触发“切换面板明暗”，焦点应留在该按钮上，弹窗无需重新打开。
5. 禁用 WebGL2 后再次加载示例，验证颜色、圆角、磨砂和键盘交互仍然可用。折射和动态透镜依赖 WebGL2。
