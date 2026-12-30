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
- 默认使用设计稿的 px 尺寸。以前依赖根字号缩放的项目，升级后请显式配置 `rem`，并从宿主的 px 转 rem 构建插件中排除本包样式，避免重复转换。

## 国际化

内置文案使用 `@baifendian/adhere-util-intl` 的公共词条，例如 `Intl.get('clear')` 和 `Intl.get('slide_number', { index: 2 })`。支持 `zh_CN`、`en_US`、`pt_PT`、`ar_EG`。请同步更新组件包和公共词库，确保宿主和组件使用同一份国际化服务。

已有 Adhere 项目在 `ConfigProvider` 的 `intl.locales` 中传入对应公共语言包，通过 `intl.lang` 切换语言即可。组件会订阅更新，包括已打开的通知和已挂载的轮播。无需给 `LiquidGlassProvider` 添加语言参数或更换 React 的 `key`。

独立使用时，在应用入口等待初始化完成后再渲染。下面的示例只按 key 取词，切换语言时再次调用 `setLanguage`。

```ts
import Intl from '@baifendian/adhere-util-intl';
import en_US from '@baifendian/adhere-util-intl/es/locales/en_US';
import zh_CN from '@baifendian/adhere-util-intl/es/locales/zh_CN';

const locales = { zh_CN, en_US };

export function setLanguage(currentLocale: keyof typeof locales) {
  return Intl.init({ currentLocale, mainLanguage: currentLocale, locales }, Intl.isInit());
}

await setLanguage('zh_CN');
```

使用 Node.js CommonJS 做服务端渲染时，先加载同一语言包，再调用 React 的渲染方法。

```js
const Intl = require('@baifendian/adhere-util-intl').default;
const zh_CN = require('@baifendian/adhere-util-intl/lib/locales/zh_CN').default;
const { renderToString } = require('react-dom/server');

async function renderPage(app) {
  await Intl.init({ currentLocale: 'zh_CN', locales: { zh_CN } }, Intl.isInit());
  return renderToString(app);
}
```

服务端和客户端首次渲染应使用相同语言及词条。公共服务是单例，并发渲染不同语言时需在宿主侧隔离服务实例。组件不会自行初始化或选择语言，初始化完成前内置文案为空。显式传入的 `children`、`label`、`labels`、`empty`、`clearLabel`、占位符和无障碍名称保持原值。日期和数字仍按各自的 `locale` 或 `locales` 属性使用原生 `Intl` 格式化。

新增内置文案时，在 `packages/adhere-util-intl/src/locales` 下的四个语言包中补齐相同 key 和具名参数，再依次构建公共词库与本包。`npm test` 会直接核对四份源码中的词条、非空译文及参数。

## RTL 与方向继承

使用宿主已初始化的 Adhere Intl 时，切换到 `ar_EG` 会自动启用 RTL。独立入口无需安装 Ant Design。要读取 Ant Design 的 `ConfigProvider.direction`，请选择 `/antd` 或 `/integrations` 入口。方向配置与主题、rem 分开继承。

```tsx
import { LiquidGlassProvider, RangeSlider, Switch, useDirection } from '@baifendian/adhere-ui-liquid-glass';

function Volume() {
  const { isRTL } = useDirection();
  return <RangeSlider label={isRTL ? 'الصوت' : '音量'} />;
}

export function Settings() {
  return (
    <LiquidGlassProvider direction="ltr" rem={{ designWidth: 1920 }}>
      <Switch label="接收提醒" labelSide="end" />
      <LiquidGlassProvider direction="auto" wrapper>
        <Volume />
        <RangeSlider dir="ltr" label="固定向右增大" />
      </LiquidGlassProvider>
    </LiquidGlassProvider>
  );
}
```

省略方向会沿用外层策略。显式 `auto` 会重新按照当前语言判断，适合在固定方向的页面里嵌入多语言内容。默认不增加容器。希望普通 HTML 子节点也继承方向时，可以开启 `wrapper`。详见[方向优先级和交互规则](./THEME.md#rtl-与方向优先级)。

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

## 尺寸和断点

使用单套设计稿时传入 `rem={{ designWidth: 1920 }}`。已有 `breakPoints.json` 时直接把整个对象传给 Provider，切换视口宽度后自动选取匹配项。外部系统继续控制 `html` 的字号。

```tsx
import { GlassButton, LiquidGlassProvider, type GlassBreakPoints } from '@baifendian/adhere-ui-liquid-glass';

export function Actions({ breakPoints }: { breakPoints: GlassBreakPoints }) {
  return (
    <LiquidGlassProvider
      rem={{ breakPoints }}
      theme={{
        token: { controlHeight: 40 },
        components: { GlassButton: { dimensions: { paddingMD: 24 } } },
      }}
    >
      <GlassButton>保存</GlassButton>
    </LiquidGlassProvider>
  );
}
```

若项目没有设置随视口变化的根字号，可用 `rem={{ breakPoints, root: 'local' }}` 在组件范围内缩放。设为 `rem={false}` 可恢复 px。换算公式、六档配置和自定义样式接入见[尺寸 Token 与 rem](./THEME.md#尺寸-token-与-rem)。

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
| `#LiquidGlassProvider` 或 `#theme` | 宿主优先级、局部明暗、尺寸断点、四语切换和 RTL 方向对比 |
| `#sweepPage` | 逻辑起点、终点、固定左右边、中心转场与降级行为 |

每页上方都有“示例方向”选择器。切换组件时保留选择。验证自动跟随语言时，先选“跟随宿主和语言”，再到 `#theme` 的“RTL 与方向继承”选择阿拉伯语和 Antd LTR。勾选“语言优先”，观察继承区的清除按钮、滑块填充和确认箭头换边。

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
