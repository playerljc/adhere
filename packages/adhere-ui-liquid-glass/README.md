# @baifendian/adhere-ui-liquid-glass

在 React 19 项目中使用 [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs) 的玻璃按钮、表单控件、弹层和 WebGL2 效果。和 `@baifendian/adhere-ui-anthoc` 一样，通过独立子包导入。

## 基本用法

项目需安装 React 19 和 React DOM 19。组件所需的 Tailwind CSS v4 样式已预编译，在应用入口引入一次即可。

```tsx
import { GlassButton, GlassCard, GlassToaster, toast } from '@baifendian/adhere-ui-liquid-glass';

import '@baifendian/adhere-ui-liquid-glass/es/index.css';

export default function Example() {
  return (
    <div style={{ background: 'linear-gradient(120deg, #92bcff, #fed7c3)', padding: 48 }}>
      <GlassCard surface="liquid" blur={4} style={{ maxWidth: 360, padding: 24 }}>
        <GlassButton onClick={() => toast.success('已保存')}>保存</GlassButton>
      </GlassCard>
      <GlassToaster />
    </div>
  );
}
```

- `GlassToaster` 在页面挂载一次即可。把 `data-theme="dark"` 或 `class="dark"` 放到页面根节点，可让挂载到 `body` 的弹层同步使用深色样式。
- 可以通过 `className`、`style` 自定义外观。包内只编译源码用到的工具类。业务代码新增的 Tailwind 类由业务自己的样式流程生成。
- 在有颜色或纹理的背景上更容易看到折射。禁用 WebGL2 时，按钮、卡片、开关和滑块等会显示上游提供的 CSS 外观。
- 预编译样式沿用上游的 `rem` 尺寸，示例按根字号 16px 展示。使用移动端适配方案改写根字号时，请检查间距和控件尺寸。

## 主题与 Token

在已有 Ant Design 和 Adhere 的两个 ConfigProvider 内层使用下面的入口。默认优先读取 Adhere，再由 Ant Design 逐项补充。独立使用时，改从包主入口导入同名 `LiquidGlassProvider` 即可。

```tsx
import { GlassButton, GlassCard, Switch, theme, useLiquidGlass } from '@baifendian/adhere-ui-liquid-glass';
import { LiquidGlassProvider } from '@baifendian/adhere-ui-liquid-glass/integrations';
import '@baifendian/adhere-ui-liquid-glass/es/index.css';

function Settings() {
  const { toast } = useLiquidGlass();
  return (
    <GlassCard style={{ padding: 24 }}>
      <Switch label="接收更新" />
      <GlassButton material="tinted" onClick={() => toast.success('设置已保存')}>保存</GlassButton>
    </GlassCard>
  );
}

export default function Panel() {
  return (
    <LiquidGlassProvider
      priority={['adhere', 'antd']}
      theme={{
        algorithm: [theme.darkAlgorithm, theme.compactAlgorithm],
        token: { borderRadius: 16, glassRefraction: 1.2 },
        components: {
          GlassButton: { colorPrimary: '#b8374e', algorithm: true },
          GlassCard: { surface: 'liquid', glassBlur: 10 },
          Switch: { knobBounce: 0.4 },
        },
      }}
    >
      <Settings />
    </LiquidGlassProvider>
  );
}
```

示例中开关使用宿主主色，按钮单独使用红色。局部通知自动挂载。原有的全局 `toast` 仍配合页面上的 `GlassToaster` 使用。

- [主题接入与继承](./THEME.md) 介绍四种入口、算法、嵌套、CSS 变量和局部调用。
- [业务组件](./COMPONENTS.md)、[Canvas 控件](./CONTROLS.md) 和 [玻璃引擎](./PHYSICS.md) 列出可用字段、默认值、范围和示例。

## 按需导入

```tsx
import GlassButton from '@baifendian/adhere-ui-liquid-glass/es/glass-button';

import '@baifendian/adhere-ui-liquid-glass/es/index.css';
```

项目使用 `babel-plugin-import` 时，可添加以下配置，业务代码仍使用命名导入。各组件的 `style` 和 `style/css` 路径通过包的 `exports` 复用一份 CSS。

```js
[
  'import',
  {
    libraryName: '@baifendian/adhere-ui-liquid-glass',
    libraryDirectory: 'es',
    style: true,
  },
  'adhere-ui-liquid-glass',
];
```

类型可从包入口直接导入，例如 `import type { GlassButtonProps } from '@baifendian/adhere-ui-liquid-glass'`。TypeScript 项目建议使用 `moduleResolution: "bundler"` 或 `"nodenext"` 解析 UI SDK 子路径。CommonJS 入口依赖运行环境支持 `require()` 加载 ES 模块，已在 Node.js 24 验证。

## 组件与工具

| 功能 | 主要导出 |
| --- | --- |
| 操作 | `GlassButton`、`GlassActionButton`、`GlassButtonGroup`、`GlassSlideToConfirm` |
| 展示和导航 | `GlassCard`、`GlassBadge`、`GlassTabs`、`GlassTabBar`、`GlassAccordion`、`GlassCarousel` |
| 表单 | `Checkbox`、`Switch`、`RangeSlider`、`GlassInput`、`GlassSelect`、`GlassSearch`、`GlassDateReel` |
| 浮层和反馈 | `GlassDialog`、`GlassPopover`、`GlassMenu`、`GlassDropdownMenu`、`GlassToaster`、`toast` |
| 视觉效果 | `sweepPage`、`GlassLayer`、`GlassSurfaceProvider`、`GlassLens`、`GlassCounter`、`setGlassTempo` |

完整导出见 [es/index.d.ts](./es/index.d.ts)。各组件的属性和组合方式见[上游文档](https://liquidglass.onemorethink.dev/docs)。

## 仓库内开发

在仓库根目录安装工作区依赖后，在本子包中执行以下命令。

```sh
npm run typecheck
npm run buildpackage
npm test
npm run e2e
```

`buildpackage` 生成 `es` 和 `lib`、类型声明、按需入口及样式。`e2e` 先构建 ES 版本，再启动交互示例。修改组件源码后需重新构建 ES 版本以更新演示。

### 浏览组件示例

在目录中搜索中文名或英文导出名，点击箭头展开组合组件。每个组件有独立的 `e2e/<导出名>/index.jsx`。点击“查看源码”可切换主文件和相关辅助文件。页面按需加载，可通过地址栏的哈希直接访问，支持浏览器前进和后退。

| 地址后缀 | 示例 |
| --- | --- |
| `#Basic` | 综合示例，也是默认页面 |
| `#GlassButton` | 收藏路线、展开详情和尺寸切换 |
| `#GlassDialogTitle` | 在对话框中根据稿件数量更新标题 |
| `#GlassCarouselPlay` | 轮播播放、暂停和手动切换 |
| `#GlassMenuSubContent` | 调整子菜单间距并选择播放速度 |
| `#LiquidGlassProvider` 或 `#theme` | 宿主主题优先级、局部明暗和玻璃参数 |
| `#sweepPage` | 整页波纹转场与降级行为 |

新增组件时，在 `e2e/catalog.json` 对应分组中登记导出名和中文名，再在同名目录内提供默认导出的示例页面。子组件在父组件的分组下登记，目录与父组件平级。`npm test` 会核对组件导出、目录和 JSX 用法。

### UMD 构建

可选的 `npm run buildumd` 生成核心 UMD 资源，使用时提供 React 和 ReactDOM，并保留同目录下的异步分块、CSS 及许可文件。

独立 HTML 页面加载 UMD 时，请在脚本前声明 `<meta charset="utf-8">`，或者让服务器以 UTF-8 返回页面和脚本。先加载 React 19 和 ReactDOM 19，再加载 `AdhereLiquidGlass.bundle.js`，通过 `window.AdhereLiquidGlass` 获取组件和独立主题 API。三个宿主适配入口使用 ESM 或 CommonJS。

## 上游同步

按[官方手工安装指南](https://liquidglass.onemorethink.dev/docs/installation)复制 [64e81488 的组件目录](https://github.com/bilalgursen/liquid-glass/tree/64e81488d06060c6e5d3a4625a25d8fcf31afc0b/src/components/liquid-glass)到 `src/liquid-glass/`。该提交包含官网整包清单以外的轮播组件和折射贴图工具。更新时核对以下内容。

1. 以差异合并方式保留本包的 `useGlassTokens` 接入、引擎和控件的实例参数、局部通知队列、`glass-dialog.tsx` 中避免类型名遮蔽的局部命名，以及 `controls/glass/useGlassCanvas.ts` 中带 `.js` 扩展名的动态导入。
2. 核对 UI SDK 版本和 `src/index.ts` 公开导出。构建脚本从命名重导出生成按需入口。
3. 验证生成的组件节点带有 `data-adhere-liquid-glass`，并检查预编译样式没有影响页面其他节点。直接引用上游裸源码会跳过构建时的样式隔离。
4. 同步 [LICENSE](./LICENSE) 和 [第三方声明](./THIRD_PARTY_NOTICES.md)，重新构建和测试。
