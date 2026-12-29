# 液态玻璃控件主题

`Switch`、`RangeSlider` 和 `Checkbox` 用 Canvas 绘制控件，再用 WebGL2 渲染透镜。`Icon` 使用 SVG，支持独立使用和嵌入控件。四个组件都从最近的 `LiquidGlassProvider` 读取主题。

## 示例

```tsx
import {
  Checkbox,
  Icon,
  LiquidGlassProvider,
  RangeSlider,
  Switch,
  type LiquidGlassThemeConfig,
} from '@baifendian/adhere-ui-liquid-glass';
import '@baifendian/adhere-ui-liquid-glass/es/index.css';

const settings = {
  token: {
    colorPrimary: '#007b64',
    glassRefraction: 1.2,
    glassPalette: {
      track: 'var(--audio-track, #c9d6d3)',
      frostCenter: '#ffffff',
      frostEdge: '#dbefec',
    },
  },
  components: {
    Switch: { refraction: 30, knobBounce: 0.2 },
    RangeSlider: {
      restFrost: 0.6,
      lensScale: 0.9,
      lensOptics: { restRefraction: 8, shadowOpacity: 0.18 },
    },
    Checkbox: { boxSize: '1.5rem', checkColor: '#ffffff' },
    Icon: { strokeWidth: 1.5, color: '#125e54' },
  },
} satisfies LiquidGlassThemeConfig;

export function AudioSettings() {
  return (
    <LiquidGlassProvider theme={settings}>
      <Switch label="播放提示音" checked refraction={24} />
      <RangeSlider label="音量" value={45} startIcon="volume" />
      <Checkbox label="记住音量" />
      <Icon name="bell" size={20} />
    </LiquidGlassProvider>
  );
}
```

实例属性优先于组件专属字段，组件专属字段优先于 `lensOptics`、共享光学配置和内置值。上例的全局折射倍率 `1.2` 会把开关的基础折射从 26 调到 31.2。组件设置将它改为 30，实例最终使用 24。滑块以 37 × 1.2 = 44.4 为基础，再按透镜尺寸缩放。

## 组件字段

在 `theme.components` 下按组件名配置。下列默认值对应未设置主题的控件。颜色字段接受 CSS 颜色或局部 CSS 变量。范围包含两端，非有限数值回退到可用配置。

### Switch

| 字段 | 默认值 | 单位与范围 | 作用 |
| --- | --- | --- | --- |
| `trackColor` | 跟随 `glassPalette.track` | CSS 颜色 | 关闭时的轨道 |
| `checkedColor` | `#3291FF` | CSS 颜色 | 开启时的轨道，实例 `color` 可覆盖 |
| `knobColor` | 白色磨砂旋钮 | CSS 颜色 | 同时设置磨砂中心和边缘 |
| `lensScale` | 1.55 | 倍率 0.5–2 | 按压时旋钮相对静止尺寸的比例 |
| `refraction` | 26 | 设计单位 0–500 | 按压时的折射强度 |
| `knobBounce` | 0.3 | 比例 0–0.95 | 旋钮切换回弹，0 表示无回弹 |

实例 `size` 取 `sm`、`md`、`lg` 时，轨道高度分别为 22、28、36 px，默认 `md`。开关的滑动与拖动分别使用 `glassPhysics.springs.slide` 和 `drag`，默认角频率与阻尼比分别为 `15 / 0.7` 和 `40 / 1`。

### RangeSlider

| 字段 | 默认值 | 单位与范围 | 作用 |
| --- | --- | --- | --- |
| `trackColor` | 跟随 `glassPalette.track` | CSS 颜色 | 未填充轨道 |
| `fillColor` | `#3291FF` | CSS 颜色 | 已填充轨道，实例 `color` 可覆盖 |
| `restFrost` | 1 | 比例 0–1 | 静止时 0 为透明透镜，1 为完全磨砂，按住时转为透明透镜 |
| `lensScale` | 1 | 倍率 68/120–1 | 按住时缩放透镜及空间光学参数 |
| `refraction` | 37 | 设计单位 0–500 | 按压折射 |
| `dispersion` | 0.12 | 系数 0–4 | 彩色边缘的分离程度 |
| `rimIntensity` | 0.55 | 系数 0–10 | 透镜边缘高光 |
| `magnification` | 0 | 系数 −0.95–4 | 按压放大，允许负值 |
| `motionStretch` | 3 | 系数 0–100 | 随速度拉伸，0 关闭拉伸 |
| `motionSmoothing` | 30 | 角频率 0.1–200 rad/s | 数值跟随速度，越高越快 |
| `pressSpeed` | 16 | 角频率 0.1–200 rad/s | 按压和释放速度 |
| `pressBounce` | 0.4 | 比例 0–0.95 | 按压回弹，0 表示无回弹 |

实例 `size` 取 `sm`、`md`、`lg`、`xl` 时，轨道高度分别为 8、12、18、26 px，默认 `md`。`disabled` 同时禁用拖动与键盘输入。

### Checkbox

| 字段 | 默认值 | 单位与范围 | 作用 |
| --- | --- | --- | --- |
| `checkedBg` | `#3291FF` | CSS 颜色 | 选中背景，实例 `color` 可覆盖 |
| `checkColor` | `#ffffff` | CSS 颜色 | 勾选标记 |
| `boxSize` | 22 px | 数值、`px` 或 `rem`，换算后 1–256 px | 方框边长，使用 `rem` 时随根字号重绘 |
| `swell` | 1.18 | 倍率 1–1.4 | 按压时玻璃盖的放大比例 |
| `pressSpring.omega` | 16 | 角频率 0.1–200 rad/s | 按压速度 |
| `pressSpring.zeta` | 0.6 | 阻尼比 0.05–2 | 越低回弹越明显，1 为临界阻尼 |

实例显式传入 `size` 时优先使用预设边长。`sm`、`md`、`lg` 分别为 18、22、28 px。`shape="circle"` 可将方框改成圆形。

### Icon

| 字段 | 默认值 | 单位与范围 | 作用 |
| --- | --- | --- | --- |
| `size` | 15 | 0–2048 px | SVG 宽高，滑块会按轨道高度传入实例尺寸 |
| `strokeWidth` | 2 | SVG 坐标 0–24 | 24 × 24 视图中的线宽 |
| `color` | `currentColor` | CSS 颜色 | 路径和圆的描边 |

## glassPalette 色板

在 `theme.token.glassPalette` 配置共享颜色，也可在对应组件中覆盖单个色板字段。三个 Canvas 控件可通过实例 `theme="light"` 或 `theme="dark"` 指定模式。未配置模式时读取最近的 `data-theme`，再检查根元素的 `dark` 类。

| 字段 | 亮色色板 | 暗色色板 | 用途 |
| --- | --- | --- | --- |
| `surface` | `#dedfe2` | `#17181c` | 折射区域的背景色，可由 `colorBgBase` 提供 |
| `track` | `#c6c5c9` | `#34353b` | 开关与滑块轨道 |
| `accent` | `#3291FF` | `#3291FF` | 选中或填充色，可由 `colorPrimary` 提供 |
| `accentDeep` | `#02458f` | `#02458f` | 显式指定后为开关与滑块的填充加入渐变，显式单色填充优先 |
| `frostCenter` | `#f9fafc` | `#2a2c31` | 磨砂中心 |
| `frostEdge` | `#e2e4e9` | `#1c1d21` | 磨砂边缘 |
| `text` | `#1d1d1f` | `#f5f5f7` | 标签，可由 `colorText` 提供 |
| `textMuted` | `#6e6e75` | `#8d8d95` | 描述和次要文字，可由 `colorTextSecondary` 提供 |
| `well` | `rgba(0,0,0,0.055)` | `rgba(255,255,255,0.06)` | 复选框凹槽 |
| `check` | `#ffffff` | `#ffffff` | 勾选标记，可由 `colorTextLightSolid` 提供 |

表中列出渲染器色板。开关与滑块未定制时沿用白色磨砂中心 `#ffffff`、边缘 `#e9ebef` 和纯色填充。标签与描述默认沿用原有 CSS。Canvas 在控件节点读取局部变量，WebGL 的纯色背景会合成透明度。

## lensOptics 透镜参数

在 `theme.components.Switch.lensOptics`、`RangeSlider.lensOptics` 或 `Checkbox.lensOptics` 中按需设置。下表给出缩放前的基础值。设计单位随控件尺寸换算，数值相同的透镜在不同尺寸下会占用不同的屏幕像素。

| 字段 | 基础值 | 单位与范围 | 作用 |
| --- | --- | --- | --- |
| `refraction` | 37，开关 26 | 设计单位 0–500 | 按压折射 |
| `restRefraction` | 6 | 设计单位 0–500 | 静止折射，复选框默认取按压折射的 55% |
| `bevelWidth` | 62 | 设计单位 0–500 | 倒角宽度，渲染时保留最小安全宽度 |
| `cornerRadius` | 126 | 设计单位 0–10000 | 按压圆角，受透镜半宽和半高限制。开关默认呈胶囊形，复选框跟随形状 |
| `magnification` | 0 | 系数 −0.95–4 | 放大强度 |
| `dispersion` | 0.12 | 系数 0–4 | 色散 |
| `blurCenter` | 0.35 | 模糊级别 0–16 | 透明透镜中心 |
| `blurEdge` | 2.2 | 模糊级别 0–16 | 透明透镜边缘 |
| `frostBlur` | 4 | 模糊级别 0–16 | 磨砂态模糊，透明透镜使用中心与边缘值 |
| `rimIntensity` | 0.55 | 系数 0–10 | 边缘高光 |
| `topReflection` | 0.3 | 系数 0–10 | 顶部反射 |
| `innerShading` | 0.1 | 系数 0–10 | 内侧明暗 |
| `causticStrength` | 0.08 | 系数 0–10 | 聚光亮斑 |
| `shadowOpacity` | 0.12 | 比例 0–1 | 阴影不透明度 |
| `shadowSoftness` | 34 | 设计单位 0.01–500 | 阴影柔和程度 |
| `shadowOffset` | 22 | 设计单位 −500–500 | 阴影垂直偏移 |

共享 `glassRefraction` 是 0–16 的倍率，`glassShadow` 是 0–10 的倍率，二者默认均为 1。`glassDispersion` 默认 0.12，控件将其限制在 0–4。`glassPhysics.springs.press` 可统一调整按压弹簧，显式设置 `hoverX`、`hoverY` 或 `glassPhysics.layer.hoverScale` 可启用悬浮缩放。悬浮倍率默认 1.04，范围 0.9–1.1。

`motion: false` 或系统减少动态效果偏好会让控件直接到达目标状态。浏览器不支持 WebGL2 或上下文长时间丢失时，控件会切换为 CSS 轨道、旋钮或勾选标记，沿用可用的主题颜色、尺寸、边框与背景模糊。折射、色散和动态反射需要 WebGL2。
