# Liquid Glass 主题与 Token

这个子包沿用 Ant Design 的 Seed、Map、Alias 和 Component Token 分层方式，额外提供玻璃材质、光学和物理配置。一般只需要改 `token.colorPrimary` 和少量组件字段。默认不挂 Provider 时保留原来的材质、尺寸与配色。应用入口仍需引入一次 `@baifendian/adhere-ui-liquid-glass/es/index.css`。

| 要调整的内容 | 参考 |
| --- | --- |
| 按钮、卡片、表单、导航、弹层、通知及组合子项 | [业务组件](./COMPONENTS.md) |
| Checkbox、Switch、RangeSlider、Icon 和控件色板 | [Canvas 控件](./CONTROLS.md) |
| 光学、玻璃表面、弹簧、拉伸、转场和降级 | [玻璃引擎](./PHYSICS.md) |
| 完整类型与声明 | [主题声明](./es/theme/types.d.ts)、[公开导出](./es/index.d.ts) |

## 选择 Provider

只需要替换 `LiquidGlassProvider` 的导入路径。业务组件、`theme` 和 `useLiquidGlass` 都从包主入口导入。

| 路径 | 自动读取 | 额外依赖 |
| --- | --- | --- |
| `@baifendian/adhere-ui-liquid-glass` | 上级 Liquid Glass 配置 | 无 |
| `@baifendian/adhere-ui-liquid-glass/adhere` | Adhere Context | `@baifendian/adhere-ui-configprovider` 2.11 |
| `@baifendian/adhere-ui-liquid-glass/antd` | Ant Design 全局 Token | `antd` 5 或 6 |
| `@baifendian/adhere-ui-liquid-glass/integrations` | 两个宿主 | 以上两项 |

把适配入口的 Provider 放在宿主的 ConfigProvider 内。若应用在某个区域重新配置了宿主主题，在那个区域内再放一层适配入口的 Provider。只需局部覆盖 Liquid Glass 时，用主入口嵌套即可。

```tsx
import { GlassButton, Switch, theme, type LiquidGlassThemeConfig } from '@baifendian/adhere-ui-liquid-glass';
import { LiquidGlassProvider } from '@baifendian/adhere-ui-liquid-glass/integrations';

const config: LiquidGlassThemeConfig = {
  token: {
    borderRadius: 16,
    glassRefraction: 1.2,
    glassPhysics: { springs: { press: { omega: 16, zeta: 0.6 } } },
  },
  components: {
    GlassButton: { colorPrimary: '#b8374e', algorithm: true },
    Switch: { knobBounce: 0.4 },
  },
};

export function Toolbar() {
  return (
    <LiquidGlassProvider theme={config} priority={['adhere', 'antd']}>
      <GlassButton material="tinted">保存</GlassButton>
      <Switch label="自动保存" />
    </LiquidGlassProvider>
  );
}

export const preview = theme.getDesignToken(config);
```

假设 Adhere 主色为绿色，Ant Design 主色为蓝色。示例中的按钮使用红色，打开开关后轨道为绿色。改成 `priority={['antd', 'adhere']}` 后，开关轨道变成蓝色，按钮保持红色。改成 `priority={['antd']}` 只读取 Ant Design，传入空数组则停用两个来源。

### 继承规则

1. 组件实例传入的属性优先，例如 `color`、`theme`、`style`、`blur` 和 `optics`。指定 `rounded-*` 或 `bg-*` 类时，部分组件也会保留自定义样式。
2. 组合子项的配置覆盖所属家族，例如 `components.GlassMenuLabel` 覆盖 `components.GlassMenu` 的对应字段。
3. 组件配置覆盖全局 `theme.token`。具名组件字段用于特定用途，例如 `Switch.checkedColor` 专门控制选中轨道。
4. 未设置的字段从宿主逐项读取，再回退到组件自己的预设。原有的 `GlassSurfaceProvider` 仍能为采用 `useGlassSurface` 的组件指定表面。
5. 嵌套 Provider 按字段合并对象，数组整体替换。`undefined` 跳过当前层。去掉当前层的设置即可恢复继承。`theme={{ inherit: false }}` 从默认值开始，只接受本层适配入口实际读取的来源。

Adhere 的 `colorPrimary`、`colorTextBase`、`colorBgBase`、`lineWidth` 直接使用。`colorBorderBase`、`colorSplitBase`、`fontSizeBase`、`borderRadiusBase` 分别映射到 `colorBorder`、`colorSplit`、`fontSize`、`borderRadius`。线型兼容 `lineType` 与 `lintType`。纯 px 长度可随 Provider 换算，已有的 rem 长度保留原单位。

Ant Design 适配层比较 `theme.useToken()` 和宿主默认 Token 的差异，读取基础色、文本、底色、边框、控件尺寸、间距、阴影与动效。主色色阶根据最终主色重新计算。若显式指定的值恰好等于 Ant Design 默认值，适配层无法区分它和框架补全值。要强制应用该值，请在 Liquid Glass 的 `token` 中直接设置。

Adhere 的 ESM 和 CommonJS 构建分别创建 Context。适配入口按模块格式选择对应的 Context。混用模块格式或安装了多份宿主时，可将应用实际使用的 Context 传给 `adhereContext`。同一个 React 树中的 Liquid Glass 组件和 Provider 也应来自同一份模块。

## RTL 与方向优先级

主入口及三个适配入口的 Provider 使用相同的方向属性。主入口导出 `GlassDirection`、`GlassDirectionMode`、`GlassDirectionPriority`。在业务组件内通过 `useDirection()` 或 `theme.useDirection()` 读取 `direction` 和 `isRTL`。

| 配置 | 作用 |
| --- | --- |
| 组件 `dir="ltr"` 或 `dir="rtl"` | 优先于所在作用域，组合根向子项及浮层传递方向。输入框的 `dir="auto"` 保留浏览器按文本判向的行为。 |
| Provider `direction="ltr"` 或 `direction="rtl"` | 固定当前区域，内层省略时继承。 |
| Provider `direction="auto"` | 跳过外层固定值及宿主强制方向，按当前语言重新判定。没有有效语言时回退到 DOM。 |
| 未指定 `direction` | 继承最近的显式策略。如果没有，按 `directionPriority` 选择宿主或语言。 |
| `directionPriority` | 默认 `['host', 'locale']`，可改为 `['locale', 'host']`。必须是完整顺序。主题 `priority`、`theme.inherit` 和 `rem={false}` 各自独立。 |
| `wrapper` | 默认关闭。设为 `true` 时用一个带方向的 div 包住内容。切换方向时容器保留，运行中开关容器会改变 DOM 结构。 |

宿主方向来自 Antd ConfigContext 显式提供的值。语言优先读取已初始化的 Adhere Intl，再取 Adhere Context 的 `intl.lang`。支持下划线、连字符及显式脚本，例如 `ar_EG`、`ar-EG`、`az-Arab` 和 `ar-Latn`。当前组件的 `locale` 数字或日期格式设置不改变整页方向。

没有可用来源时保留 DOM 的自然继承。无容器的 Hook 只能读取 React 作用域和文档方向，交互控件还可以从实际挂载点读取方向。服务端没有 DOM 时 Hook 兜底为 LTR，未确定的方向属性留空，挂载后再同步。在服务端和客户端使用一致的初始语言和配置。组件库不会写入 `html`、`body` 的方向或根字号。

### 水平操作与跨容器

- 水平滑块、开关、滑动确认、轮播、标签栏、按钮组及菜单按阅读方向响应拖动和左右键。Home、End 和数值的含义不变。纵向交互保持原顺序。自定义图标与图片保留原始朝向。
- `Switch.labelSide` 默认 `end`。它和 `GlassToaster.align` 的 `start`、`end` 跟随方向，`left`、`right` 固定在屏幕物理侧。搜索输入在末尾且没有选区时，按 Tab 或前进键接受补全，RTL 的前进键是向左键。
- React Portal 中的菜单、下拉列表、对话框及通知沿用声明处的方向。全局 `toast()` 与独立队列使用对应 `GlassToaster` 的方向，`useLiquidGlass().toast` 跟随局部 Provider。切换方向不会创建新队列。
- `useLiquidGlass()` 的 `sweepFrom`、`warmSweep`、`pullPage`、`sweepPage` 使用同一作用域。已有全局函数仍可调用。逻辑边的规则详见[页面转场](./PHYSICS.md#页面转场)。

## 主题算法与读取方式

- `theme.defaultSeed` 保存基础默认值。`theme.defaultAlgorithm` 派生普通主题。`theme.darkAlgorithm` 派生深色外观。`theme.compactAlgorithm` 缩小控件、字体和间距。多个算法按数组顺序执行。
- `theme.getDesignToken(config)` 适用于 React 树外计算，只读取传入的全局配置。它不会访问宿主或合并某个组件的专属 Token。
- `theme.useToken()` 返回当前区域的 `{ token, theme, hashId }`，分别为计算后的全局值、合并后的配置和作用域标识。也可以直接导入 `useToken`。
- `components.GlassButton.algorithm` 默认关闭，覆盖主色时只更换该字段。设为 `true` 后按照全局算法重新派生相关色阶。也可以传入独立算法或算法数组。
- 自定义算法接收基础值和上一步结果，返回完整的 Map Token。显式指定的梯度参与语义值计算，最后合入显式语义值。

```tsx
import { GlassCard, LiquidGlassProvider, theme, type MappingAlgorithm } from '@baifendian/adhere-ui-liquid-glass';

const improveContrast: MappingAlgorithm = (seed, previous) => ({
  ...(previous ?? theme.defaultAlgorithm(seed)),
  colorTextSecondary: '#d8deee',
});

export function Preview() {
  return (
    <LiquidGlassProvider theme={{
      algorithm: [theme.darkAlgorithm, theme.compactAlgorithm, improveContrast],
      token: { colorPrimary: '#8150c2' },
      components: { GlassCard: { surface: 'liquid', glassBlur: 10 } },
      cssVar: { prefix: 'preview', key: 'settings' },
    }}>
      <GlassCard style={{ padding: 24 }}>
        <span style={{ color: 'var(--preview-color-primary)' }}>当前主题</span>
      </GlassCard>
    </LiquidGlassProvider>
  );
}
```

## 全局字段

`getDesignToken()` 返回一套可读取的基础值。组件只采用明确设置或经过算法改变的字段，保留各自的原始尺寸和材质。因此未配置时的按钮、开关高度可以不同。没有相应视觉状态的组件会忽略该状态字段。派生色阶也可以通过 Hook 和 CSS 变量供业务界面使用。

| 字段 | 默认值与用途 |
| --- | --- |
| `mode` | `light` 或 `dark`。未指定明暗时，组件仍可跟随页面的 `.dark` 和 `data-theme` |
| `colorPrimary`、`colorSuccess`、`colorError`、`colorInfo`、`colorWarning` | 依次为 `#3291FF`、`#52c41a`、`#ff4d4f`、`#1677ff`、`#faad14`。各自派生 Bg、BgHover、Border、BorderHover、Hover、Active、Text、TextHover、TextActive |
| `colorTextBase`、`colorBgBase` | 浅色为 `#1d1d1f`、`#ffffff`，暗色为 `#f5f5f7`、`#17181c`。派生文本、背景、填充、边框和遮罩 |
| `colorTextPlaceholder`、`colorTextDisabled`、`colorTextLightSolid` | 默认使用第三级文本色、第四级文本色、白色 |
| `colorLink`、`colorLinkHover`、`colorLinkActive`、`colorSplit` | 取主色及其悬停、按下色和次边框色 |
| `fontFamily`、`fontSize`、`fontWeightStrong`、`lineHeight` | 系统字体、14 px、600、1.5。数值字号 1–512 px，字重 1–1000，行高 0.1–10。提供 SM、LG、XL 字号 |
| `controlHeight`、`borderRadius`、`lineWidth`、`lineType` | 40 px、6 px、1 px、solid。数值区间分别为 1–4096、0–10000、0–256。高度和圆角另有 XS、SM、LG |
| `sizeUnit`、`sizeStep` | 4 px 和 4，范围 0.1–100 和 1–100。派生 size、padding、margin 的 XXS 至 XXL 各档，基础 padding 和 margin 为 16 px |
| `controlOutline`、`controlOutlineWidth` | 默认主色和两倍线宽，控制键盘焦点 |
| `boxShadow`、`boxShadowSecondary`、`zIndexPopupBase` | 卡片和降级弹层阴影、浮层基础层级 1000。浏览器原生顶层元素仍遵守浏览器层叠规则 |
| `motion`、`motionUnit`、`motionBase`、`motionEaseInOut` | true、0.1 秒、0 秒、贝塞尔曲线。两个时间字段范围均为 0–10 秒。派生 Fast、Mid、Slow 三档时长 |
| `glassSurface`、`glassMaterial`、`glassTempo` | 表面 liquid、frosted 或 hybrid。材质 clear 或 tinted。节奏 default 或 quick。缺省保留各组件的选择逻辑 |
| `glassBlur`、`glassTint`、`glassTintColor` | 0–128 px、0–1、CSS 颜色。缺省保留组件预设 |
| `glassRefraction`、`glassShadow`、`glassSaturation`、`glassDispersion` | 全局计算基准依次为 1、1、1、0.12，范围 0–16、0–10、0–8、0–10。各渲染器还有自己的物理限制 |
| `glassPhysics`、`glassFace`、`optics`、`glassPalette` | 分组对象。仅填写需要覆盖的属性，具体参数见引擎和控件参考 |

数字长度按 px 处理，CSS 长度字段也接受 `rem`、`px` 等字符串。颜色优先使用可解析的实色。若使用 CSS 变量，请保证它在实际挂载节点可用，尤其是挂到 `body` 的浮层。数值越界时会限制到相应区间，`NaN` 和无穷值在主题合并时跳过。可取零的字段保留零。

## 尺寸 Token 与 rem

尺寸默认按 CSS px 设计。应用统一高度、字号或圆角时修改 `theme.token`。要单独调整某类组件的预设，使用 `theme.components.组件名.dimensions`，只传入要修改的数值。组件已有的专用字段仍然生效，例如 `GlassButton.iconGap` 优先于各档位的默认间距。可通过主入口的 `defaultDimensions` 查看预设，通过 `GlassDimensions<'GlassInput'>` 获取该组件的字段类型。

| 组件 | 部分预设，单位为 px |
| --- | --- |
| `GlassButton` | `heightSM` 32、`heightMD` 40、`heightLG` 48、`heightXL` 64、`paddingMD` 20 |
| `GlassInput` | `width` 288、`heightMD` 40、`paddingMD` 16 |
| `GlassSearch` | `width` 320、`height` 48、`resultsMaxHeight` 320 |
| `GlassDialog` | `panelWidth` 448、`alertWidth` 320、`viewportInset` 16 |
| `Switch` | `heightSM` 22、`heightMD` 28、`heightLG` 36 |

### 一次性传入断点

现有文件可用 `import breakPoints from './breakPoints.json'` 导入。以下写法展示完整结构，分组名称可以自定义。切换设计稿宽度或替换整个对象时，由 Provider 重新计算作用域内的尺寸，包含通过 React Portal 打开的弹层。

```tsx
import { GlassInput, LiquidGlassProvider, type GlassBreakPoints } from '@baifendian/adhere-ui-liquid-glass';

const breakPoints: GlassBreakPoints = {
  mobile:   {                 maxWidth: 575.98,  rootValue: 37.5,  designWidth: 375 },
  mobileSM: { minWidth: 576,  maxWidth: 767.98,  rootValue: 57.6,  designWidth: 576 },
  tablet:   { minWidth: 768,  maxWidth: 991.98,  rootValue: 76.8,  designWidth: 768 },
  tabletLG: { minWidth: 992,  maxWidth: 1199.98, rootValue: 102.4, designWidth: 1024 },
  laptop:   { minWidth: 1200, maxWidth: 1399.98, rootValue: 144,   designWidth: 1440 },
  desktop:  { minWidth: 1400,                    rootValue: 192,   designWidth: 1920 },
};

export function AdaptiveForm() {
  return (
    <LiquidGlassProvider
      rem={{ breakPoints }}
      theme={{ components: { GlassInput: { dimensions: { width: 320 } } } }}
    >
      <GlassInput aria-label="展览名称" />
    </LiquidGlassProvider>
  );
}
```

1. 按配置顺序匹配 `window.innerWidth`，采用第一个有效区间。上下界均包含自身，省略的一端不设限制。宽度 575 命中 mobile，576 命中 mobileSM。断点始终以 CSS px 表示。
2. 尺寸换算公式为 `尺寸 px / rootValue`。如果省略断点的 `rootValue`，使用 `designWidth / 10`。例如 desktop 下高度 40 输出约 0.208333rem，laptop 下同一高度输出约 0.277778rem。
3. 如需指定未命中断点时的设计稿宽度，可传入 `rem={{ breakPoints, designWidth: 1920 }}`。只有一套设计稿时可省略 `breakPoints`。无有效配置时使用上级换算规则，顶层默认使用 px。嵌套 Provider 可以传入 `rem={false}` 显式关闭换算。
4. 使用 `/adhere` 或 `/integrations` 入口时，可传入 `rem={{ inheritAdhere: true }}` 跟随宿主的 `media.isUseMedia`。现有 Adhere 的 `media.designWidth` 填写的是换算除数，例如 192 或 37.5。Provider 会直接使用该值。手工设置的有效断点和设计稿宽度优先。

### 根字号与实际显示尺寸

页面根字号由宿主控制，组件库不会写入 `html` 或 `body` 字号。两种模式使用相同的设计稿和断点。

- **宿主模式**是默认值，可显式指定 `root: 'host'`。浏览器按页面根字号显示 rem。例如设计宽度 1920、控件高度 40，根字号从 192px 变成 144px 时，控件由 40px 缩至 30px。若页面根字号始终是 16px，同一控件会缩至约 3.33px。
- **局部模式**使用 `root: 'local'`。在当前作用域内对 rem 值乘以 `(视口宽度 / 10) / 实际根字号`，使最终尺寸随视口等比缩放。设计宽度 1920、视口 1440 时，高度 40 显示为 30px。此模式适合外部不控制字号的项目。
- 服务端没有可测量的视口。固定设计宽度的宿主模式可直接生成 rem。断点配置在首次渲染使用回退值，局部模式先使用 px，客户端挂载后再同步。

### 自定义样式

`theme.useToken()` 保留设计值。用 `useRem()` 读取当前 `enabled`、`root`、`breakPoint`、`rootValue` 和 `scale`。自定义 React 样式可调用 `cssLength`，需要数值坐标时调用 `pixels`。已测量的 DOM 尺寸、透明度、时间和物理倍率无需换算。

```tsx
import { GlassCard, useRem } from '@baifendian/adhere-ui-liquid-glass';

export function CustomPanel() {
  const { cssLength, pixels, breakPoint } = useRem();
  return (
    <GlassCard style={{ padding: cssLength(16), maxWidth: cssLength(480) }}>
      {breakPoint ?? '固定尺寸'} · 内边距 {pixels(16).toFixed(2)} px
    </GlassCard>
  );
}
```

开启换算后，`cssLength` 处理数字和纯 px 字符串，原样保留已有的 rem、百分比、`calc()`、`clamp()` 和 CSS 变量。调用方自行传入的 `style`、业务 CSS 应按需适配。宿主的 PostCSS 转换插件应排除 `@baifendian/adhere-ui-liquid-glass` 的 CSS，避免二次转换。

## 局部调用与跨容器

```tsx
import { GlassButton, useLiquidGlass } from '@baifendian/adhere-ui-liquid-glass';

export function NextStep({ next }: { next: () => void }) {
  const { toast, sweepPage } = useLiquidGlass();
  return (
    <GlassButton onClick={(event) => {
      toast.success('已保存');
      const started = sweepPage({
        at: { x: event.clientX, y: event.clientY },
        work: Promise.resolve(),
        change: next,
      });
      if (!started) next();
    }}>
      下一步
    </GlassButton>
  );
}
```

- 每个 Provider 维护一套通知队列，首次调用时挂载底部通知区，卸载时清理。全局 `toast()` 配合页面级 `GlassToaster` 使用。没有 Provider 时 Hook 使用全局队列。
- 局部 `sweepPage` 在调用时读取当前配置，作用范围仍为整页。显式 `colors`、`from` 和 `tune` 优先。返回 `false` 时，由调用方自行完成切换。
- 通过 React Portal 渲染的对话框、菜单、下拉框和通知沿用声明处的配置。通过独立 `createRoot` 创建的新树需要单独提供主题。
- `cssVar: true` 在组件宿主上公开 `--adhere-glass-*` 变量。可按示例自定义前缀和标识。`key` 后仍会附加 React 实例 ID。结构化物理参数通过 JS 读取。若站点启用了 CSP，可给 Provider 的主题样式传入 `nonce`。
- 组件的 Tailwind 样式已经在子包内编译。浏览器没有 WebGL2 时保留 CSS 可以表达的颜色、尺寸和模糊。折射、色散、动态透镜等效果需要相应的渲染支持。
