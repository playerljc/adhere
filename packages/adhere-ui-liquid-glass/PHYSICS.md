# 液态玻璃的材质、光学与物理参数

在 `LiquidGlassProvider` 的 `theme.token` 下设置通用参数，在 `theme.components.GlassButton` 等组件名下覆盖局部参数。本文列出渲染引擎的默认值，具体组件可以另设初始值。数值为普通数字，颜色为 CSS 颜色字符串，表中的区间包含端点。

| 想改变的效果 | 优先调节 |
| --- | --- |
| 透明度、模糊、折射强度 | [公共材质与光学](#公共材质与光学) |
| 磨砂表面亮度、细边和阴影 | [表面模型](#表面模型) |
| 按压回弹、拖动、液滴分离与融合 | [按压与拖动](#按压与拖动) |
| 光斑、反射、背景适应 | [光照与反射](#光照与反射) |
| 按钮标签、透镜、标签栏 | [渲染层与透镜](#渲染层与透镜) |
| 选择框、气泡卡片和菜单的开合 | [浮层开合](#浮层开合) |
| 页面聚拢、波纹、颜色和粒子 | [页面转场](#页面转场) |

## 使用示例

```tsx
import {
  GlassButton,
  GlassCard,
  LiquidGlassProvider,
  type LiquidGlassThemeConfig,
} from '@baifendian/adhere-ui-liquid-glass'

const theme: LiquidGlassThemeConfig = {
  token: {
    glassBlur: 9,
    glassPhysics: {
      springs: { press: { omega: 22, zeta: 0.8 } },
      pull: { release: 0.36, stretchMax: 0.09 },
      mirror: { fade: 320 },
    },
    glassFace: { frosted: { dark: { gamma: 0.92 } } },
  },
  components: {
    GlassButton: {
      glassSurface: 'liquid',
      glassTint: 0.45,
      optics: { tintColor: '#dcfce7', dark: { tintColor: '#14532d' } },
    },
    GlassCard: { glassSurface: 'frosted' },
    GlassSelect: { glassPhysics: { gooey: { openSpeed: 16 } } },
  },
}

export function Sample() {
  return (
    <LiquidGlassProvider theme={theme}>
      <GlassCard>
        <GlassButton>保存</GlassButton>
        <LiquidGlassProvider theme={{ token: { mode: 'dark', motion: false } }}>
          <GlassButton tint={0.75}>预览</GlassButton>
        </LiquidGlassProvider>
      </GlassCard>
    </LiquidGlassProvider>
  )
}
```

- 覆盖时只写需要修改的字段。嵌套对象按字段合并，数组整体替换。`inherit: false` 可让内层主题独立。实例属性优先，例如上例的 `tint={0.75}` 覆盖组件的 `glassTint`。
- 业务组件把已解析的值传给渲染层。`components.GlassLayer`、`GlassLens`、`GlassPopupAnchor`、`GlassPopupSurface` 可继续细调对应层。修改主题时应传入新的对象。弹簧和着色器参数在视图内更新，按钮只与同一作用域的相邻按钮融合。浮层通过 React 上下文保留来源主题。
- `NaN` 和无穷大在主题合并时跳过，保留上层有效值。引擎再按字段限制范围。表中写“比例 0–1”的字段适合在该区间使用，部分字段允许超出 1 以增强效果。没有单列边界的物理数值通常接受 0–10000，建议从默认值小幅调整。
- `px` 指 CSS 像素，`s` 指秒，`ms` 指毫秒。相对倍率 1 保持原强度。材质、组件和动效模式会决定哪些字段参与绘制。

## 公共材质与光学

| 字段 | 默认值与范围 | 用途 |
| --- | --- | --- |
| `glassMaterial` | `clear` 或 `tinted` | 透明材质读取背景，着色材质使用宿主填充和边框，不显示背景镜像 |
| `glassSurface` | `liquid`、`frosted`、`hybrid` | 按钮通常用 `hybrid`，卡片通常用 `frosted`。显式 `surface` 和已有的 `GlassSurfaceProvider` 优先。卡片还可通过 `surface="clear"` 选择透明表面 |
| `glassTint`、`glassTintColor` | 透明液态层默认 0.6，范围 0–1。默认亮色白、暗色黑 | 着色覆盖率和颜色。显式配置覆盖率会停止默认的文字避让增色 |
| `glassBlur` | 透明液态层 0，磨砂层 10，范围 0–128 px | 背景模糊。卡片和弹层可能有独立初值 |
| `glassRefraction`、`glassShadow` | 均为 1，分别为 0–16、0–10 | 相对各组件初始折射与阴影强度的倍率 |
| `glassDispersion`、`glassSaturation` | 常规液态层分别为 0.12、1，范围 0–10、0–8 | 色散与饱和度。表面模型的默认饱和度见下表 |
| `glassTempo`、`motion` | `default` 或 `quick`，`motion` 默认开启 | 快速模式调整浮层节奏。关闭动效使引擎直接采用终态 |

### optics

`optics` 使用 `GlassOptics` 类型。下表给出普通透明液态层的初值。`optics` 的同名效果优先于公共倍率，实例提供的 `optics` 再覆盖主题。多个模式的参考尺度不同，直接设置 `optics.refraction` 时请先选定 `bendMode`。

| 字段 | 默认值 | 单位与作用 |
| --- | --- | --- |
| `tintColor` | 亮白、暗黑 | CSS 颜色，可引用宿主可见的 CSS 变量 |
| `borderColor`、`borderAlpha`、`borderWidth` | 无、0、1 | 内侧线条，透明度 0–1，宽度 0–128 px。需同时指定颜色及非零透明度 |
| `outlineColor`、`outlineAlpha`、`outlineWidth` | 黑、0、1 | 玻璃外沿，透明度 0–1，宽度 0–128 px。键盘焦点另用 `controlOutline` 和 `controlOutlineWidth` |
| `dark` | 继承通用值 | 暗色分支可覆盖 `tint`、`tintColor`、`borderColor`、`borderAlpha`、`outlineColor`、`outlineAlpha` |
| `frostMix`、`frostEdge`、`saturation` | 1、1、1 | 模糊与清晰图层混合比例 0–1、边缘模糊倍率、饱和度 |
| `clearBlur`、`clearBlurEdge` | 0.35、2.2 | 无磨砂时中心、边缘的纹理采样层级，0–12 |
| `bendMode` | `edge` | `edge` 沿边缘弯折，`radial` 按视口尺寸径向弯折，`bezel` 按倒角宽度弯折 |
| `refraction`、`dispersion` | 通常 1、0.12，`bezel` 为 2、0.6 | 常规折射与色散 0–12，`bezel` 的折射可降至 −8，负值向外弯折 |
| `bendDepth`、`bendCurve` | 通常 1、1.6 | 弯折深度倍率及衰减指数。`bezel` 中深度为短边一半的比例 0–1，省略时为短边的 30% 且最多 36 px |
| `magnify`、`zoom` | 0、1 | 普通模式使用中心放大量，`bezel` 使用 `zoom` 倍率 0.25–8 并忽略 `magnify` 和 `bendCurve` |
| `frame`、`rimShine` | `false`、0 | 添加卡片框光，`bezel` 边缘亮度建议 0–1 |
| `light`、`rim`、`rimWidth`、`bevel` | 均为 1 | 整体光照 0–3、边缘亮度、光带宽度、倒角宽度倍率 |
| `fresnel`、`inner`、`reflection`、`caustic`、`mirror` | 均为 1 | 菲涅耳光、内部阴影、顶部反光、焦散和周边镜像。`mirror: 0` 可关闭镜像 |
| `pointerLight`、`cursorLight` | 均为 `true` | 按压光和随指针方向变化的边缘光 |
| `shadow`、`shadowSoftness`、`shadowOffset` | 均为 1 | 阴影强度、柔度、偏移倍率。`shadow: 0` 关闭阴影 |
| `shadowFlush` | `false` | 让阴影紧贴边缘开始 |

## 表面模型

`glassFace` 使用 `GlassFaceTokens` 类型。设置 `glassFace.frosted.dark.gamma` 可调整暗色磨砂玻璃的明暗响应。透明表面 `glassFace.clear` 与透明材质 `glassMaterial: 'clear'` 分别控制表面形状和材质取色。

| `glassFace.frosted` 的字段 | `light` 默认 | `dark` 默认 | 作用 |
| --- | --- | --- | --- |
| `gamma` | 1.4 | 0.8 | 亮度指数 0.05–8 |
| `lift` | 128 / 255 | 30 / 255 | 基础亮度 0–1 |
| `gain`、`curve` | 0.55、0.06 | 0.83、0.405 | 增益及亮度曲线 |
| `saturation` | 1.2 | 1.3 | 饱和度 0–10 |
| `shine`、`sheen` | 0.198、0.099 | 0.275、0.0825 | 边缘高光和光泽 |
| `hairline`、`hairlineCap` | 0.38、0.3 | 0.46、0 | 细边与端部强度 |

`glassFace.frosted.frost` 默认 10 px，范围 0–128。`glassFace.frosted.shadow` 下每种阴影包含 `y`（−512 至 512 px）、`sigma`（0.01–128 px）和 `alpha`（0–1）。

| 阴影类型 | `y` | `sigma` | `alpha` |
| --- | --- | --- | --- |
| `control` 控件 | 7 | 2.2 | 0.012 |
| `panel` 面板 | 8 | 12 | 0.06 |
| `floating` 浮动面板 | 8 | 24 | 0.12 |
| `floatingDark` 暗色浮动面板 | 8 | 24 | 0.18 |

| 其他表面 | 默认值与单位 |
| --- | --- |
| `clear` | `bezel` 0.36（短边比例 0.001–1），`pull` 1.3（倍率 0–256），`split` 0.22（色散 0–10） |
| `clear.light` | `shine` 0.165，`sheen` 0.099，`hairline` 0.34，`hairlineCap` 0.3 |
| `clear.dark` | `shine` 0.22，`sheen` 0.0825，`hairline` 0.34，`hairlineCap` 0 |
| `hybrid` | `follow` 1（指针跟随 0–1），`shine` 1.5，`dark.gain` 0.62，`dark.curve` 0.34 |
| `panelDark.controls` | `color` 为 `#333333`，`rgb` 为 `[0.2, 0.2, 0.2]`，`tint` 为 0.7 |
| `panelDark.liquid` | `color` 为 `#000000`，`rgb` 为 `[0, 0, 0]`，`tint` 为 0.6 |

`panelDark` 的 RGB 通道和着色覆盖率使用 0–1。只提供六位十六进制颜色时会推导 RGB。使用其他 CSS 颜色时可同时给出匹配的 RGB，供画布计算使用。

## 按压与拖动

以下各节的参数都在 `glassPhysics` 下，类型为 `GlassPhysics`。例如 `pull.release` 的完整路径是 `theme.token.glassPhysics.pull.release`。

### springs

每个弹簧包含角频率 `omega`（0.1–200 rad/s）和阻尼比 `zeta`（0.05–2）。频率越高，响应越快。阻尼低于 1 时有回弹，等于 1 时为临界阻尼，大于 1 时为过阻尼。

| 字段 | 默认值 | 用途。默认值依次为 `omega` / `zeta` |
| --- | --- | --- |
| `press` | 16 / 0.6 | 按压缩放 |
| `hoverX` | 17 / 0.42 | 悬浮横向 |
| `hoverY` | 12 / 0.34 | 悬浮纵向 |
| `dropletOut` | 5 / 0.72 | 单个液滴分离 |
| `dropletIn` | 13 / 0.7 | 单个液滴合入 |
| `budBody` | 9 / 0.6 | 成排液滴分离时的主体 |
| `budOut` | 10.8 / 0.75 | 成排液滴分离 |
| `budIn` | 31.46 / 1 | 成排液滴回收 |
| `slide` | 14 / 0.75 | 透镜滑向新选项 |
| `drag` | 40 / 0.999 | 透镜跟随拖动 |

### pull

拖动幅度根据玻璃长边计算。普通玻璃的最大位移取 `reach + reachPerPx × 长边` 与 `reachMax` 两者中的较小值。小尺寸玻璃使用独立参数。

| 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `on` | true | 是否允许跟随指针。组件还需启用拖动响应 |
| `smallUntil`、`smallReach`、`smallReachPerPx` | 72、4、0.15 | 小尺寸长边上限 px、基础位移 px、每增加 1 px 长边增加的位移 |
| `reach`、`reachPerPx`、`reachMax` | 3、0.04、10 | 普通尺寸的基础位移 px、每像素增量和位移上限 px。上限范围 0–512 |
| `resistance` | 0.55 | 拖动阻力系数 0–10 |
| `follow`、`followPerPx` | 0.18、0.0005 | 跟随响应 0.01–8 s，每像素附加时间 0–0.01 s/px |
| `release`、`releaseBounce` | 0.5、0.42 | 松开回位 0.01–8 s，回弹 0–0.95 |
| `stretch`、`stretchPerSpeed`、`stretchPerDrift` | 0.5、0.00007、0.00005 | 位移拉伸系数、速度和漂移速度的权重，后两者单位为 s/px |
| `smallStretchMax`、`stretchMax` | 0.2、0.12 | 小尺寸、普通尺寸的拉伸上限 0–0.95 |
| `driftIn`、`driftOut` | 12、10 | 漂移速度跟随及衰减率，单位为每秒。衰减率范围 0.1–100 |

### bud 与 cohesion

`bud` 控制成排液滴。`cohesion` 控制相邻按钮间的形状与光照融合。不同作用域的按钮不会相互取色。

| `bud` 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `wait`、`lead`、`stagger` | 0.117、0.05、0.02 | 等待、第一颗领先时间、后续间隔，均为 0–10 s |
| `from`、`seed` | 0.5、0.35 | 初始位置比例 0–1、初始尺寸比例 0.01–1 |
| `grown`、`grownStep` | 0.55、0.05 | 长到完整尺寸的进度 0.01–1，后续每颗追加的进度 0–1 |
| `overshoot`、`softness` | 0.06、0.26 | 超出目标的比例 0–0.5，连接处柔度相对静止高度的倍率 |

| `cohesion` 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `on` | true | 是否融合 |
| `reach`、`reachMin`、`reachMax` | 1.2、2、6 | 较小按钮高度的倍率、最短和最长距离 0–512 px。最大值不会小于最小值 |
| `light`、`lightFade` | 0.07、1 | 相邻光照份额 0–1、衰减距离相对半高的倍率 |

## 光照与反射

### light 与 glow

`light` 控制按下时指针位置的光斑。`glow` 控制按钮和浮层选项的按压闪光。两者各自计算。

| `light` 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `on` | true | 启用指针光 |
| `strength`、`strengthDark`、`press` | 0.3、0.16、1 | 亮色、暗色的光强以及按压权重。最终强度限制为 0–1 |
| `size`、`sizeMin`、`sizeMax` | 0.9、36、180 | 相对长边的尺寸系数，下限和上限为 0.01–1000 px。最大值不会小于最小值 |
| `rise`、`riseBounce`、`fade` | 0.24、0.2、0.42 | 亮起 0.01–8 s、回弹 0–0.95、消退 0.01–8 s |

| `glow` 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `amount`、`stack` | 3.55、3 | 单次光强 0–10，可叠加按压次数 0–12 |
| `reach`、`spread`、`hold` | 1.65、3、0.2 | 初始半径、额外扩散距离（控件高度倍率）和保持秒数 |
| `riseSpeed`、`fadeSpeed`、`spreadSpeed` | 60、5.5、5 | 亮起、淡出、扩散的角频率，均为 0.1–200 rad/s |
| `select`、`selectReach`、`selectSpread`、`selectLeave` | 0.45、1.6、1.2、0.5 | 选项按压权重、初始范围、额外扩散范围和离场进度。范围是控件高度倍率，进度为 0–1 |
| `cover`、`coverUntil`、`coverFadeSpeed` | 0.9、0.1、10 | 打开时覆盖对角线的比例、结束覆盖的进度和淡出角频率。前两项为 0–1，频率为 0.1–200 rad/s |
| `halo` | 0.35 | 溢出浮层边缘的光量 0–5 |

小尺寸的 `glowSmall` 与 `glow` 字段相同，初始差异为 `reach` 0.7、`spread` 0.7、`riseSpeed` 24、`coverUntil` 0.5。短促闪光的 `glowBrief` 只接受 `hold` 0.05 s、`riseSpeed` 90、`fadeSpeed` 11、`spreadSpeed` 10。变形浮层的默认 `stack` 为 3.5，`hold` 为 0.5 s。

### mirror

| 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `line`、`band` | 1、0.7 | 边线和内侧反光带的强度 |
| `depth`、`fall`、`soft` | 0.58、1、1 | 反射深度系数 0.01–8、衰减指数 0.05–10、采样柔度相对范围的倍率 |
| `gain`、`dim` | 1.8、0.65 | 邻近色差增益和暗部影响权重 |
| `under`、`underFull` | 0.08、0.24 | 下方物体开始显现与完全显现的阈值。首项 0–0.999，末项至少比首项大 0.001，最高 1 |
| `reach`、`reachMin`、`reachMax` | 0.55、24、96 | 高度倍率，最小、最大采样范围 0–512 px。上限至少等于下限 |
| `near`、`mid`、`far` | 0.25、0.35、0.4 | 近、中、远采样权重，按三者总和归一化 |
| `bounce`、`tint` | 0.6、1 | 背光面亮度倍率、环境颜色权重 0–1 |
| `fade` | 600 | 周边图像更新时交叉淡化的时长，单位 ms。0 表示立即切换 |

### adapt

卡片启用 `adaptive` 后，采样背景的明暗和细节。清晰表面可改变文字明暗，磨砂表面可调节阴影和亮度。

| 字段组 | 字段与默认值 | 单位与用途 |
| --- | --- | --- |
| `settle` | `frosted` 0.29、`clear` 0.55、`hold` 0.35、`fade` 0.5 | 前两项为适应时间，后两项为切换前等待与淡化时间，单位 s。除等待可为零，其余范围 0.001–10 |
| `clear` | `dim` 0.35、`busy` 0.25、`frost` 3 | 明亮和复杂背景的压暗比例 0–1，额外模糊 0–128 px |
| `shadow` | `text` 1.5、`light` 0.5 | 细节增强权重、亮区减弱比例 0–1 |
| `step` | `reading` 0.03、`dim` 0.06、`frost` 1 | 触发下一次调整所需的读数变化、亮度变化、模糊变化 px |

## 渲染层与透镜

### layer

`layer` 和浮层的 `popup` 各自提供四个同名参数。`pressScale` 默认 1.08，`hoverScale` 默认 1.04，倍率范围 0.1–4。`hoverGrow` 默认 0.08，取高度比例 0–1。`maxGrowPx` 默认 6 px，限制放大距离。

| `layer` 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `dropletGap`、`pulse` | 0.25、0.16 | 液滴间隙相对高度的比例 0–1、脉冲时长 0–10 s |
| `pulseKick.x`、`pulseKick.y` | 24、20 | 悬浮时额外施加的横向、纵向弹簧速度，范围 0–100 |
| `pulseBend` | `amount` 0.5、`in` 30、`out` 5、`even` 4、`back` 12 | 弯曲量 0–1，其余为每秒变化率 0.1–200 |
| `overText` | `tint` 0.85、`blur` 3、`in` 14、`out` 7、`after` 500 | 覆盖文字时的着色率、模糊 px、进入和离开变化率、离开前等待 ms |
| `readEvery` | 200 | 背景读取间隔 16–5000 ms |
| `swapMs`、`letterMs`、`letterGapMs` | 380、400、10 | `GlassSwap` 的图标时长、单字时长与字间延迟，单位 ms。快速模式可缩短默认时长 |
| `revealMs` | 320 | `GlassReveal` 展开和淡化时长，单位 ms |

### lens 与 tabBar

| `lens` 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `travelW`、`travelH` | 0.12、0.35 | 移动时宽、高的附加比例 0–2 |
| `hold`、`grace` | 100、80 | 长按等待和移出容限，单位 ms |
| `magnify`、`refraction`、`dispersion` | 0.12、37、0.12 | 中心放大量 0–10，折射 0–512 个设计单位，色散 0–10。折射再按组件大小及光学倍率缩放 |
| `blurCenter`、`blurEdge`、`frostBlur` | 0.35、2.2、4 | 中心与边缘模糊层级 0–12、磨砂过渡目标 0–128 |

| `tabBar` 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `settle` | 0.4 / 0.85 | 选择后落位 |
| `follow` | 0.2 / 0.85 | 拖动跟随 |
| `size` | 0.25 / 1 | 宽度变化 |
| `rise` | 0.25 / 1 | 透镜抬起 |
| `fade` | 0.4 / 1 | 透镜消退 |
| `lift`、`magnify` | 16、0.16 | 抬升量 0–256 px 和放大比例 0–2 |
| `hang`、`near`、`pull` | 0.22、8、32 | 抬起后停留 0–30 s、到达判定距离 0.001–1000 px、拖动上限 0–256 px |

前五个对象的默认值依次为 `response` / `damping`，分别表示响应时间 0.025–5 s 和阻尼比 0.05–2。例如 `tabBar: { follow: { response: 0.14 } }` 会加快跟随。`GlassTabs` 的 `lensMotion`、`GlassTabBar` 的 `settle`、`follow`、`lift` 和 `hang` 可以在组件配置中单独覆盖。

## 浮层开合

`GlassSelect` 等拉伸浮层使用 `gooey`，`GlassPopover` 等变形浮层使用 `morph`，生长式菜单使用 `menu`。同一浮层只执行当前打开方式对应的参数组。`popupMotion` 可以覆盖支持它的组件的浮层参数。弹簧速度字段通常以 rad/s 表示，范围 0.1–200，阻尼字段范围 0.05–2，回弹字段范围 0–0.95。

### popup 与 quick

`popup` 的按压和悬浮参数与 `layer` 同名，另外接受以下设置。

| 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `settle`、`settleGlow`、`maxStretch` | 0.16、0.7、1.06 | 回位停留 0–10 s、回位时的光强 0–10、拉伸上限 1–4 倍 |
| `letter` | `duration` 0.4、`gap` 0.01、`blur` 10 | 单字时长与间隔 0–10 s，模糊 0–128 px |
| `attach`、`letGo` | 28 / 1、16 / 1 | 黏连与松开的弹簧，分别为 `omega` / `zeta`，与 `springs` 同单位 |

设置 `glassTempo: 'quick'` 时使用 `quick` 中的参数。`quick.stretch` 和 `quick.morph` 改变播放倍率，`quick.menu` 直接改变弹簧时间。

| `quick` 字段 | 默认值 | 按 `open` / `close` 排列 |
| --- | --- | --- |
| `stretch` | 2.12 / 1.12 | 拉伸的播放倍率 0.05–20 |
| `morph` | 3.4 / 2.08 | 变形的播放倍率 0.05–20 |
| `menu` | 0.4 / 0.27 | 菜单的响应时间 0.05–20 s |

### gooey

| 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `weight`、`kick` | 6、6 | 相对质量 0.1–100 和断开时的冲量系数 |
| `openSpeed`、`openDamping`、`closeSpeed` | 11、1、26 | 打开速度与阻尼，关闭按 `closeSpeed / openSpeed` 倍率反向播放 |
| `detachAt`、`snapSpeed` | 0.1、5.6 | 脱离进度 0–0.999、连接处收缩速度 |
| `neckSoftness`、`neckPull` | 50、11 | 连接处柔化距离与回拉距离，单位 px |
| `recoilSpeed`、`recoilDamping` | 4、1 | 反冲速度和阻尼 |
| `triggerJolt`、`panelJolt`、`triggerSag` | 0、0、6 | 触发器与面板的反冲位移、黏连时下沉距离，单位 px |
| `itemsAt`、`itemsGap`、`itemsFade` | 0.85、0.06、0.22 | 列表开始出现的进度 0–0.999、逐项间隔 0–3 s、淡入时长 0.01–10 s |
| `smallNeckSoftness`、`smallEdgeFade`、`smallEdgeReach` | 14、1、0.5 | 小尺寸连接处柔度 px、边缘淡化比例和范围倍率 0.01–8 |
| `smallNeck`、`smallNeckWide` | 0.6、1.2 | 小尺寸连接处的起始和最大宽度，相对触发器高度 |

### morph

| 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `openSpeed`、`openDamping`、`crossSpeed`、`crossDamping` | 30、1、16、0.58 | 主轴和交叉轴的展开速度与阻尼 |
| `pinch`、`calmSpeed`、`closePace` | 0、12、1.7 | 收窄比例 0–0.95、圆角等细节的跟随速度、反向关闭倍率 0.05–100 |
| `labelOut`、`contentFade` | 0.02、0.75 | 标签消失进度 0.001–1 与内容完全显示的跟随进度 0.01–2 |
| `labelBlur`、`contentBlur`、`zoom` | 0、5.5、1 | 标签与内容的模糊 px，内容跟随形状缩放的份额 0–1 |
| `gooey`、`softness`、`seed`、`cornersFrom` | 0、40、1、0.3 | 大于 0.5 时启用黏连，连接处柔度 px、初始形状比例 0.01–1、圆角开始变化进度 0–0.999 |
| `weight`、`kick`、`swingSpeed`、`swingDamping` | 8、8、17.5、0.6 | 相对质量 0.1–100、冲量系数、摆动速度与阻尼 |
| `throw`、`openDelay`、`drop`、`dropDelay` | 80、0.1、60、0.2 | 触发器抛动距离 px、展开延迟 s、面板下落距离 px、下落延迟 s。延迟范围 0–10 s |
| `dropSpeed`、`dropDamping` | 9、1 | 下落速度和阻尼 |
| `closeDelay`、`closeSoft`、`closeSpeed`、`closeFade` | 0、1、14、0.12 | 关闭延迟 0–10 s，`closeSoft` 大于 0.5 时独立回位，否则反向播放。末两项为回位速度和内容淡出时长 0.01–10 s |
| `closeGlowReach`、`closeKick` | 1、1 | 关闭时光斑范围相对触发器高度的倍率、反向播放结束时的冲量倍率 |
| `frostFrom`、`frostTo` | 0、0.05 | 切换到卡片材质的开始与结束进度 0–1 |

### menu

| 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `open`、`openBounce`、`close`、`closeBounce` | 0.94、0.18、0.56、0.1 | 开合响应时间 0.05–10 s，各自带回弹 |
| `reach`、`reachBounce`、`size`、`sizeBounce` | 0.43、0.47、0.33、0 | 沿主轴的位置和尺寸响应时间 0.05–10 s，各自带回弹 |
| `reachAcross`、`reachAcrossBounce`、`sizeAcross`、`sizeAcrossBounce` | 0.54、0.28、0.58、0.2 | 交叉轴的位置和尺寸响应时间 0.05–10 s，各自带回弹 |
| `round`、`roundFrom`、`roundUntil` | 0.5、0.55、0.85 | 圆角相对短边的比例、过渡的起止进度 |
| `labelFrom`、`labelTo`、`labelBlur` | 0.01、0.12、3 | 标签淡出起止进度、模糊 px |
| `contentFrom`、`contentTo`、`contentBlur` | 0.3、0.7、8 | 内容淡入起止进度、模糊 px |
| `closeFade`、`contentZoom`、`contentZoomFrom` | 0.12、0.22、0.45 | 关闭淡出 0.01–10 s、初始额外放大量 0–0.95、开始恢复的进度 0–0.99 |
| `frostFrom`、`frostTo` | 0、0.3 | 切换到卡片材质的起止进度 |

起止进度建议在 0–1 内并按先后顺序设置。对于标签、内容、圆角，开始值最高 0.99，结束值最低 0.01。

## 页面转场

`SweepFrom` 支持逻辑边 `start` 和 `end`。RTL 下起点在右侧，终点在左侧。`left`、`right`、`top`、`bottom` 和传入的物理坐标 `at` 不随方向变化。滑动确认的 `center` 以把手完成时所在的一端为中心。

在局部 Provider 中，从同一次 `useLiquidGlass()` 取得 `warmSweep`、`pullPage`、`sweepFrom` 和 `sweepPage`。把相同的起点传给前三个函数，例如 `sweepFrom(button, 'start')`，将结果展开传给 `sweepPage`。只提供坐标的全局调用可以直接传 `dir: 'rtl'`，省略时按语言、文档方向依次判断。启动后的转场按启动时的方向完成。

组件内通过 `useLiquidGlass()` 获取当前作用域的 `sweepPage`。转场开始时读取参数，进行中的转场保持当次设置。单次调用的 `tune` 覆盖主题字段，顶层 `from`、`colors` 再覆盖 `tune` 中的同名值。

```tsx
import { useLiquidGlass } from '@baifendian/adhere-ui-liquid-glass'

function Next({ change }: { change: () => void }) {
  const { sweepPage } = useLiquidGlass()
  return (
    <button onClick={event => {
      const work = Promise.resolve()
      const started = sweepPage({
        at: { x: event.clientX, y: event.clientY },
        work,
        change,
        from: 'center',
        tune: { wave: { travel: 1.6, particleCount: 48 } },
      })
      if (!started) void work.then(change)
    }}>
      下一页
    </button>
  )
}
```

### gather

`glassPhysics.gather` 控制页面向触点聚拢和释放的波纹。`pull.release` 用秒，`gather.release` 和 `sweep.release` 用毫秒。

| 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `span`、`reach` | 420、1.15 | 基准跨度 120–8192 px、影响范围倍率 0.01–10 |
| `in`、`release`、`run` | 360、220、1100 | 聚拢 0–60000 ms、释放和传播 1–60000 ms |
| `ramp`、`ringIn` | 140、120 | 增强和环形波淡入时间，均为 1–60000 ms |
| `peek`、`tight` | 0.08、28 | 起始进度 0–1、收紧程度 0.01–512 |
| `pull`、`falloff` | 0.16、0.45 | 聚拢系数 0–2、衰减范围相对跨度的比例 0.001–10 |
| `haze`、`crest`、`trough`、`wake`、`split` | 16、22、8、14、2 | 模糊 0–256 px，波峰、波谷、尾迹的位移 0–1024 px，色散距离 0–128 px |

### sweep

| 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `look`、`from`、`colors` | wave、top、null | `look` 可选 `wave` 或 `band`，起点可选 `top`、`bottom`、`left`、`right`、`center`、`start`、`end`。颜色可指定从深到浅的四个十六进制色值 |
| `warm`、`gather`、`beat`、`snap`、`letGo` | 3000、1500、0、700、240 | 预热等待、聚拢、成功后等待、冲击、波形释放的毫秒数，各为 0–60000 ms |
| `hold`、`strike`、`sink` | 1.35、1.8、0 | 等待期聚拢量、冲击聚拢量、触发器随页面缩小的份额，范围 0–10 |
| `drag`、`dragCurve`、`dragHaze` | 0.2、3、1 | 滑动聚拢量 0–5、跟随曲线指数 0.05–20、模糊倍率 0–5 |
| `ripple`、`rippleRun` | 1、900 | 色带模式的涟漪强度与持续时间 0–60000 ms |
| `release`、`run`、`ramp` | 1200、1700、140 | 色带释放、移动和增强时间，均为 1–60000 ms |
| `peek`、`tight`、`curve`、`alpha` | 0.08、15、0.4、1.1 | 色带的起始进度 0–1、收紧程度 0.01–512、弧度系数 0–4、峰值强度 0–1.5 |
| `brightness`、`dim`、`swell` | 1.8、1.8、0.3 | 亮色、暗色的亮度倍率与波峰高光强度 |
| `edge`、`tones`、`soft`、`dusk` | 0、1、0、0 | 边缘留色宽度 px、色调变化、混合宽度相对半带宽的倍率、页面压暗比例 |
| `wake`、`line`、`dots`、`linger` | 600、30、0.5、0.5 | 自定义颜色的拖尾长度 px、前沿线宽 px、光点密度、留色距离 0–30 屏 |

未指定 `colors` 时，`sweep.palette` 的四个三元数组按 `a + b × cos(2π(c × t + d))` 生成颜色，单通道参数范围为 −10 至 10。

```ts
const palette = {
  a: [0.3868, 0.4775, 0.9051],
  b: [0.3987, 0.2431, 0.0931],
  c: [0.5, 0.5, 0.5],
  d: [0.4333, 0.0268, 0.7671],
}
```

### sweep.wave

这里的时间为秒，空间参数使用按视口缩放的波形坐标。下表的箭头左侧为从边缘进入时的默认值，右侧为从中心扩散时的默认值。相同值只列一次。

| 字段 | 默认值 | 单位与用途 |
| --- | --- | --- |
| `anticipation`、`travel` | 0.5、2.28 → 0.25、3.43 | 预备 0–30 s、传播 0.001–30 s |
| `launchGap`、`linger`、`rimFade` | 0、-0.35、3.03 → 0、-0.35、2.51 | 起始间距 0–2048、边缘相对时序偏移 −30 至 30 s、边缘消退 0.001–30 s |
| `returnSpeed` | 1.45 | 拖动后恢复倍率 0.01–50，释放时长按 `letGo × 1.45 / returnSpeed` 调整 |
| `pull`、`inhale`、`gatherGlow`、`gatherDots` | 24、56、0.33、1 → 14.4、33.6、0、0 | 聚拢位移、吸入距离、聚拢高光与光点强度 |
| `amplitude`、`lensWidth`、`aberration`、`swell` | 34、150、0.78、22 → 20.4、90、0、13.2 | 波峰振幅、折射带宽、色差强度、高光位移 |
| `blur`、`blurAhead`、`blurBehind` | 18、90、240 → 10.8、54、144 | 模糊、波前和波后影响距离。前后距离范围 0.01–4096 |
| `lead`、`tail`、`strength` | 130、300、0.92 → 78、180、0.6 | 前缘和尾缘颜色延伸距离 0.01–4096，波形强度 0–5 |
| `rimWidth`、`rimUnevenness`、`rimStrength`、`rimSoftness`、`rimPulse` | 14、1、0.82、343、0.6 → 14、1、0.6、205.8、0.6 | 边缘宽度、起伏、亮度、柔度、脉动。柔度范围 0.01–4096 |
| `hairlineWidth`、`hairlineOpacity`、`hairlineWhite` | 1.5、0.9、0.95 | 细线宽度、不透明度 0–1 和白色份额 |
| `hairlineLinger`、`hairlineFade`、`orientation` | 0.47、3、0.5 → 0.96、3、0.5 | 细线相对时序 −30 至 30 s、消退 0.001–30 s、方向系数 0–1 |
| `particleCount`、`particleSize`、`particleReach` | 64、1.8、150 → 89、1.8、90 | 粒子数量 0–1024、尺寸 0–64、扩散距离 |
| `particleFlight`、`particleGap`、`particleLife`、`particleSpread` | 30、24、2.19、1 → 18、11、3.93、0.64 | 跳动距离、间距、寿命 0.001–30 s、分散比例 0–1 |

- 传播曲线使用 `easeX1`、`easeY1`、`easeX2`、`easeY2` 四个控制点，默认分别为 0.22、1、0.36、1。横坐标范围 0–1，纵坐标范围 −5 至 5。
- 承接滑动聚拢的中心波形默认跳过再次预备，`anticipation`、`pull`、`inhale`、`gatherGlow`、`gatherDots` 此时默认为 0。
- 明亮背景另用 `glassPhysics.waveLight`，其 `colour`、`blur`、`trail` 分别为 0.6、0.35、0.5 倍，依次控制色光、模糊、波后拖尾。前两项范围 0–5，末项 0.001–5。

## 降级与验证

- 浏览器缺少所需图形能力、上下文丢失或首帧尚未就绪时，宿主保留普通样式。透明宿主和浮层使用可用的背景色、着色率、模糊与饱和度降级。CSS 的 `backdrop-filter` 和 `color-mix()` 仍依赖浏览器支持。该路径无法还原折射、色散、镜像和液滴融合。
- 页面转场需要可见文档、View Transition API 和可用的绘制引擎。无法绘制波形时会尝试色带。禁用动效、系统偏好减少动态效果、另一次转场正在播放或无法绘制时，`sweepPage` 返回 `false`，调用者应在业务成功后执行 `change` 一次。返回 `true` 时由引擎安排切换。
- `motion: false` 或系统减少动态效果时，玻璃视图直接落到目标状态。弹簧时长不能替代业务的确认、提交和关闭回调。非常低的角频率或阻尼会明显延长收敛时间。
- 同一页面可并排放置两套不同主题，改变其中一侧的 `glassPhysics.springs.press`、`glassFace.frosted.frost` 或 `optics.shadow`，验证另一侧仍保持原样。仓库内构建子包后可运行 `node --test tests/engine.test.cjs` 检查作用域、数值边界、运动收敛与波形。
