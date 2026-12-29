# 液态玻璃业务组件 Token

`LiquidGlassProvider` 的 `theme.components` 按组件名配置。下表覆盖 20 个业务组件家族。通知这一组使用 `GlassToaster` 和 `GlassToast` 两个独立的键。

## 从组件配置开始

这个示例让普通按钮保留默认样式，只为着色按钮设置底色。两个弹窗按钮共用 `GlassDialog` 的高度，页脚则单独调整按钮间距。

```tsx
import {
  GlassButton,
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
  LiquidGlassProvider,
  type ComponentsConfig,
} from '@baifendian/adhere-ui-liquid-glass';
import '@baifendian/adhere-ui-liquid-glass/es/index.css';

const components = {
  GlassButton: { tintedBg: '#006858' },
  GlassDialog: { panelWidth: 420, closeSize: 44, footerGap: 10 },
  GlassDialogFooter: { footerGap: 16 },
} satisfies ComponentsConfig;

export function Preview() {
  return (
    <LiquidGlassProvider theme={{ components }}>
      <GlassDialog>
        <GlassDialogTrigger asChild>
          <GlassButton material="tinted">查看详情</GlassButton>
        </GlassDialogTrigger>
        <GlassDialogContent>
          <GlassDialogTitle>应用当前设置？</GlassDialogTitle>
          <GlassDialogFooter>
            <GlassDialogClose>取消</GlassDialogClose>
            <GlassDialogClose variant="solid">确认</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </LiquidGlassProvider>
  );
}
```

- 把**组件专属字段**放在 `theme.components.GlassButton` 等键下。通用字段如 `colorPrimary`、`borderRadius`、`glassBlur`、`motion` 可配置在 `theme.token`，也可在组件或子项中覆盖。
- **组合子项与家族同级**，如 `components` 下的 `GlassDialogFooter` 和 `GlassDialog`。子项继承家族配置，自己设置的同名值优先。由父组件计算的动画、弹层位置等参数需写在实际读取它们的组件上。实例传入的相应 prop 优先，例如 `<GlassCard blur={0}>` 覆盖 `GlassCard.glassBlur`。
- 表中**默认值**按没有显式主题覆盖、根字号为 16px 的情况列出。原样式中使用 `rem` 的尺寸会随根字号变化。多档尺寸按 `sm / md / lg / xl` 排列，默认通常为 `md`。两种颜色按浅色和深色模式排列，`currentColor` 指当前文字颜色。
- **数字范围包含端点**。主题解析或组件使用时会把越界数值限制在边界内，忽略非有限数值。对象可只写需要修改的字段，数组按整体替换。颜色接受 CSS 颜色字符串。
- `ComponentsConfig` 包含家族、组合子项和通用字段。需要单个家族的专属字段时可以使用 `ComponentTokens['GlassButton']`。

### 表中使用的弹簧参数

| 简称 | 对象字段及范围 | 示例 |
| --- | --- | --- |
| 角频率弹簧 | `omega` 为 0.1–200 rad/s，`zeta` 为 0.05–2 的阻尼比，1 表示临界阻尼 | `{ omega: 17, zeta: 0.8 }` |
| 质量弹簧 | `mass` 为 0.05–100，`stiffness` 为 1–5000，`damping` 为 0.05–500，依次为质量、刚度和阻尼系数 | `{ mass: 2, stiffness: 500, damping: 48 }` |
| 响应弹簧 | `response` 为 0.025–5 秒，`damping` 为 0.05–2 的阻尼比 | `{ response: 0.3, damping: 0.9 }` |

## 按钮和操作

### GlassButton

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `iconGap` | 6 / 8 / 8 / 10 | 0–512 px，图标与文字的间距 |
| `tintedBg` | `colorPrimary`，未设置时沿用背景样式 | CSS 颜色，仅用于 `material="tinted"`，自带 `bg-*` 类时保留该类 |
| `pull` | `true` | 布尔值，按住拖动时是否跟随指针拉伸 |

使用 `asChild` 时，子元素的行内样式优先于主题样式，按钮自身的 `style` 又优先于子元素的同名样式。

### GlassActionButton

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `arrowSize` | 14 / 16 / 18 | 1–512 px，空闲时内置箭头的宽高，传入 `icon` 时使用自定义图标 |
| `pendingColor` | 继承按钮文字颜色 | CSS 颜色，执行中的文字与图标 |
| `successColor` | `colorSuccess`，否则继承 | CSS 颜色，成功状态 |
| `errorColor` | `colorError`，否则继承 | CSS 颜色，失败状态 |
| `swapDuration` | 250 | 0–10000 ms，标签切换时长。纯文本逐字进入，每字延迟 10 ms |

### GlassButtonGroup

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `itemPadding` | 12 / 14 / 18 | 0–512 px，`GlassButtonGroupItem` 与 `GlassButtonGroupText` 的单侧水平内边距，渐显项使用展开后的值 |
| `separatorColor` | `colorSplit`，否则 `currentColor` | CSS 颜色，`GlassButtonGroupSeparator` 自带 20% 不透明度 |
| `separatorWidth` | 1 | 0–128 px，横向组设置分隔线宽度，纵向组设置高度 |
| `textColor` | 继承，70% 不透明度 | CSS 颜色，只影响 `GlassButtonGroupText` |

例如 `GlassButtonGroup: { itemPadding: 16 }` 配合 `GlassButtonGroupText: { itemPadding: 8 }`，可单独收紧文字项。

### GlassSlideToConfirm

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `thumbSize` | 32 / 40 / 48 / 88 | 1–512 px，滑块直径。轨道高度为直径加 8 px |
| `trackColor` | 黑色 6% / 白色 10% | CSS 颜色，未滑过的轨道底色 |
| `hintColor` | 闪光提示用中性灰 400 / 500，普通提示继承文字颜色 | CSS 颜色，错误状态使用 `colorError` |
| `neck` | `{ slope: 0.2, pinch: 0.74 }` | `slope` 为收窄斜率，建议非负。`pinch` 为最大收窄量占滑块半径的比例，0–1 |
| `squash` | 0.2 | 0–0.9，滑块抵达端点时的最大压缩比例 |
| `tailSpring` | `{ omega: 17, zeta: 0.8 }` | 角频率弹簧，跟随滑块的尾部 |
| `membraneSpring` | `{ omega: 24, zeta: 0.32 }` | 角频率弹簧，轨道边缘回弹 |
| `whitenSpring` | `{ omega: 24, zeta: 1 }` | 角频率弹簧，滑块变白 |
| `drawSpring` | `{ omega: 13.4, zeta: 1 }` | 角频率弹簧，确认标记绘制 |
| `returnSpring` | `{ omega: 22, zeta: 0.75 }` | 角频率弹簧，未确认时回到起点 |

## 展示和数字

### GlassBadge

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `dotColor` | `currentColor` | CSS 颜色，循环文字之间的圆点 |
| `speed` | 0.4 | 非负，单位为圈/秒。0 暂停滚动 |
| `hoverSpeed` | 3.5 | 0–100，悬停速度相对常速的倍数 |
| `hoverAcceleration` | 1.6 | 0–100，单位为每秒，值越大越快接近目标速度 |

### GlassCard

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `surface` | 优先使用材质上下文，通常为 `frosted` | `frosted`、`clear`、`hybrid`、`liquid`。无材质指定时，自定义色调强度、模糊或光学参数会切换到 `liquid` |
| `tintAmount` | `'default'`，即 0.5 | `frosted` 的雾化程度，0–1。`'clear'` 为 0，`'tinted'` 为 1 |
| `tintColor` | `glassTintColor`，否则保留材质自身颜色 | CSS 颜色，可带透明度，如 `'#007b6433'` |
| `adaptive` | `true` | 布尔值，是否根据背景调整可读性 |

`surface: 'clear'` 选择清透材质。`tintAmount: 'clear'` 将磨砂材质的雾化程度降至最低。对 `liquid` 可用通用字段 `glassTint` 和 `glassBlur`，卡片原始色调覆盖率为浅色 0.85、深色 0.62，模糊为 3 px。

### GlassCounter

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `stepDur` | 130 | 0–10000 ms，每滚动一位所需时间。0 关闭滚动 |
| `stagger` | 90 | 0–10000 ms，相邻数位开始滚动的间隔 |
| `anticDur` | 100 | 0–10000 ms，落定前回缩时长 |
| `landDur` | 740 | 0–10000 ms，落定回弹时长 |
| `sideOffset` | 0.52 | 0–10 em，相邻数字与中心数字的距离 |
| `centerBlur` | 0.042 | 0–10 em，滚动时中心数字的模糊半径 |

### GlassDateReel

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `rowHeight` | 36 | 1–512 px，单行和选中条高度 |
| `selectedBg` | 黑色 5% / 白色 10% | CSS 颜色，跨列选中条的背景 |
| `angle` | π/9，即 20° | 0.01–π/2 弧度，每行的旋转角度 |
| `radius` | 3.36 | 0.5–16，按行高计算的滚轮半径 |
| `drag` | 42 | 1–1024 px/行，拖动距离 |
| `wheel` | 60 | 1–2048 px/行，滚轮滚动距离 |
| `friction` | 3 | 0.1–100，惯性速度每秒的衰减系数 |
| `stagger` | 0.07 | 0–5 **秒**，各列入场间隔。`GlassCounter.stagger` 使用毫秒 |
| `spring` | `{ omega: 17.5, zeta: 1.04 }` | 角频率弹簧，拖动结束后吸附 |
| `wheelSpring` | `{ omega: 52.5, zeta: 1.18 }` | 角频率弹簧，滚轮操作后的吸附 |

## 输入和搜索

### GlassInput

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `inputPadding` | 12 / 16 / 18 | 0–512 px，输入区域的左右内边距 |
| `placeholderColor` | `colorTextPlaceholder`，否则当前文字颜色的 50% | CSS 颜色，占位文字 |
| `shake` | `true` | 布尔值或动画对象。校验失败时横向抖动，可传 `false` 关闭 |
| `errorColor` | `colorError`，否则 `#A12D39` / `#FFA3AC` | CSS 颜色，错误提示文字 |
| `errorSpring` | `{ bounce: 0.2, visualDuration: 0.2 }` | `bounce` 为 0–0.95 的回弹量，`visualDuration` 为 0.01–5 秒 |
| `hideAfter` | 2000 | 0–600000 ms，0 关闭定时隐藏 |

`shake` 对象默认使用 `x: [0, -2, 2, -2, 2, 0]`、`ms: 200` 和 `ease: 'cubic-bezier(.42,0,1,1)'`。`x` 为至少两个有限数字组成的横向位移序列，单位 px。`ms` 为 0–10000 毫秒，`ease` 为 CSS 缓动函数。

`GlassInput` 负责输入框和抖动。`GlassInputError` 负责 `errorColor`、`errorSpring`、`hideAfter`，可单独配置。错误提示需要放在同一表单字段中并实际渲染 `GlassInputError`。

### GlassSearch

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `resultBg` | 透明 | CSS 颜色，结果区背景 |
| `activeItemBg` | `colorPrimaryBg`，否则当前文字颜色的 10% | CSS 颜色，高亮行背景 |
| `opening` | `{ mass: 7, stiffness: 586, damping: 132 }` | 质量弹簧，结果区展开。快速模式为 `{ mass: 1, stiffness: 545, damping: 47 }` |
| `closing` | `{ mass: 4, stiffness: 307, damping: 132 }` | 质量弹簧，结果区收起。快速模式为 `{ mass: 1, stiffness: 841, damping: 58 }` |
| `flowSpeed` | 44 | 0–5000 px/s，超长占位文字滚动速度。计算时最低按 1 px/s |
| `rowMs` | 500，快速模式 250 | 0–10000 ms，图标展开时输入空间的过渡时长 |
| `rowBackMs` | 248，快速模式 200 | 0–10000 ms，图标收起时输入空间的过渡时长 |

快速模式可由 `tempo="quick"` 或 `glassTempo: 'quick'` 启用。显式配置的弹簧字段会覆盖当前模式的对应值。

### GlassSelect

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `optionHeight` | 40 | 1–512 px，单条选项高度 |
| `optionActiveBg` | `colorPrimaryBg`，否则当前文字颜色的 10% | CSS 颜色，高亮选项背景 |
| `optionSelectedColor` | `colorPrimary`，否则继承 | CSS 颜色，已选项文字 |
| `popupRadius` | 24 | 0–10000 px，选项弹层圆角 |
| `popupMotion` | 拉伸展开 | 对象，见下方「共享弹层动效」 |

## 导航和内容切换

### GlassTabs

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `itemGap` | 4 | 0–512 px，分段间距 |
| `itemPadding` | 12 / 14 / 16 | 0–512 px，每项单侧水平内边距 |
| `activeColor` | `colorPrimary`，否则深灰 / 白色 | CSS 颜色，选中文字和图标 |
| `activeBg` | `colorPrimaryBg`，否则按材质取值 | CSS 颜色，指定 `highlightClassName` 时采用该类。磨砂和混合材质默认黑色 7.5% / 34%，液态材质为白色 / 中性灰 700 |
| `lensMotion` | 见下表 | 对象，只调整选中项移动时的透镜 |

| `lensMotion` 字段 | 默认值 | 范围和用途 |
| --- | --- | --- |
| `travelW`、`travelH` | 0.12、0.35 | 各 0–2，移动时宽、高的增幅比例 |
| `hold`、`grace` | 100、80 | 各 0–10000 ms，保持时长和宽限时间 |
| `magnify` | 0.12 | 0–10，放大增量 |
| `refraction`、`dispersion` | 37、0.12 | 折射强度 0–512，色散系数 0–10 |
| `blurCenter`、`blurEdge` | 0.35、2.2 | 各 0–12，清透透镜中心与边缘的模糊量 |
| `frostBlur` | 4 | 0–128 px，磨砂透镜模糊量，未指定时可由 `glassBlur` 覆盖 |

### GlassTabBar

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `activeColor` | `colorPrimary`，否则 `#0055b3` / `#7ac0ff` | CSS 颜色，当前导航项 |
| `panelBg` | 透明 | CSS 颜色，`GlassTabBarPanel` 的背景 |
| `lens` | 液态底板用 `liquid`，其余用 `frosted` | `liquid` 或 `frosted`，单独选择透镜材质 |
| `settle` | `{ response: 0.4, damping: 0.85 }` | 响应弹簧，选中项落定 |
| `follow` | `{ response: 0.2, damping: 0.85 }` | 响应弹簧，跟随拖动 |
| `lift` | 16 | 0–256 px，透镜抬起时增加的宽高 |
| `hang` | 0.22 | 0–30 秒，透镜保持抬起的最短时间 |

`GlassTabBarPanel` 可单独设置面板背景。选择、跟随与落定参数由 `GlassTabBar` 读取。

### GlassAccordion

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `itemGap` | `pills` 为 12，`tiles` 为 10 | 0–512 px，胶囊列表间距或展开块与相邻块的距离 |
| `itemRadius` | `pills` 为 28，`tiles` 为 18 | 0–10000 px，胶囊或分块外侧圆角 |
| `triggerPadding` | 胶囊起始侧 14、末端 32，分块上下 10 | 0–512 px，显式设置后覆盖触发器四边内边距 |
| `contentPadding` | 胶囊四边 28，分块底部 10 | 0–512 px，显式设置后覆盖内容区四边内边距 |
| `morph` | `{ seconds: 0.45, closeSeconds: 0.45 }` | 各 0–5 秒，胶囊展开和收起时长。快速模式为 0.3、0.25 |
| `tileSpring` | `{ stiffness: 300, damping: 20 }` | 分块刚度 1–5000，阻尼系数 1–500。关闭 `bounce` 后阻尼为 35。快速模式刚度为 545，阻尼为 35，关闭回弹为 47 |

默认 `variant="pills"`。`GlassAccordionList` 读取间距，`GlassAccordionItem` 读取圆角。`variant="tiles"` 时在 `GlassAccordion` 上配置间距、圆角和弹簧。`GlassAccordionTrigger` 与 `GlassAccordionContent` 分别控制标题和内容区内边距。`GlassAccordionPrevious`、`GlassAccordionNext`、`GlassAccordionClose` 可分别配置通用字段如 `colorText`。

### GlassCarousel

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `indicatorSize` | 常规 8，紧凑 6 | 1–100 px，圆点直径，当前项指示条长度为直径的 3 倍 |
| `controlColor` | 继承 | CSS 颜色，指示器、播放及前后切换按钮 |
| `edgeBlur` | 默认不启用，开启 `fade` 后为 16 | 0–128 px，配置后会开启边缘渐隐。`fade={false}` 可禁用，`fade.blur` 可单独覆盖 |
| `glide` | 5 | 0.1–200 rad/s，点击或键盘切换时的滑行速度 |
| `bend` | `false` | 布尔值或下表对象，开启边缘弯曲 |
| `arriveSpring` | `{ omega: 10, zeta: 0.8 }` | 角频率弹簧，控制区首次入场 |

| `bend` 字段 | 默认值 | 范围和用途 |
| --- | --- | --- |
| `push`、`reach` | 2、2 | 推移量 0–10，衰减距离 0.01–10，按单张幻灯片宽度计算 |
| `swell`、`swellReach` | 0.095、0.89 | 边缘增高比例 0–3，衰减距离 0.01–10 |
| `bow`、`depth` | 0.31、3.15 | 中线额外推移比例 0–2，弯曲深度为 `reach` 的 0.01–10 倍 |
| `split` | 1.255 | 0–5，分色相对推移量的比例，0 关闭分色 |

`GlassCarouselSlides` 读取 `edgeBlur`、`glide` 和 `bend`，`GlassCarouselItem` 是单张内容。`GlassCarouselControls` 读取 `arriveSpring`。`GlassCarouselIndicators`、`GlassCarouselPlay`、`GlassCarouselPrevious`、`GlassCarouselNext` 各自读取 `controlColor`。若希望所有按钮都使用同一颜色，写在 `GlassCarousel` 上。

## 菜单和弹出层

### GlassDropdownMenu

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `contentPadding` | 6 | 0–512 px，`GlassDropdownMenuContent` 的内边距 |
| `itemHeight` | 40 | 1–512 px，`GlassDropdownMenuItem` 高度 |
| `itemHoverBg` | `colorPrimaryBg`，否则当前文字颜色的 10% | CSS 颜色，指针或键盘高亮项背景 |
| `separatorColor` | `colorSplit`，否则当前文字颜色的 15% | CSS 颜色，`GlassDropdownMenuSeparator` 的背景 |
| `popupMotion` | 拉伸展开，设置 `over` 后切换为形变展开 | 对象，见下方「共享弹层动效」 |

`GlassDropdownMenuTrigger` 的高度默认 40 px，可用 `controlHeight` 调整。`itemHeight` 只改变菜单项。

### GlassMenu

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `itemFocusBg` | `colorPrimaryBg`，否则当前文字颜色的 10% | CSS 颜色，高亮菜单项背景 |
| `selectedColor` | `colorPrimary`，否则继承 | CSS 颜色，已勾选的复选项或单选项 |
| `labelColor` | 继承，55% 不透明度 | CSS 颜色，`GlassMenuLabel` 分组标签 |
| `shortcutColor` | 继承，50% 不透明度 | CSS 颜色，`GlassMenuShortcut` 快捷键提示 |
| `subMenuOffset` | 14 | 有限数值，单位 px。`GlassMenuSubContent` 与父项的间距，显式 `sideOffset` 优先 |
| `separatorColor` | `colorSplit`，否则当前文字颜色的 15% | CSS 颜色，`GlassMenuSeparator` 的背景 |
| `popupMotion` | 从触发器扩展为菜单 | 对象，见下方「共享弹层动效」 |

`GlassMenuTrigger` 与 `GlassMenuContent` 分别负责触发器和菜单面板。`GlassMenuItem`、`GlassMenuCheckboxItem`、`GlassMenuRadioItem`、`GlassMenuSubTrigger` 可分别覆盖项的高亮样式。`GlassMenuGroup`、`GlassMenuRadioGroup`、`GlassMenuSub` 管理分组或子菜单结构。要统一改变各项样式，优先使用 `GlassMenu`。

### GlassPopover

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `contentPadding` | 16 | 0–512 px，`GlassPopoverContent` 的内边距 |
| `titleColor` | 继承 | CSS 颜色，`GlassPopoverTitle` 标题 |
| `descriptionColor` | 继承，70% 不透明度 | CSS 颜色，`GlassPopoverDescription` 说明文字 |
| `closeSize` | 40 | 1–512 px，`GlassPopoverClose` 的高度 |
| `popupMotion` | 形变展开 | 对象，见下表 |

`GlassPopoverTrigger` 的默认高度为 48 px。可单独设置 `controlHeight` 和 `borderRadius`。

### 共享弹层动效

在 `GlassSelect`、`GlassDropdownMenu`、`GlassMenu` 或 `GlassPopover` 的家族配置中写 `popupMotion`。每个弹层有自己的展开方式，未指定的字段沿用默认值。

| `popupMotion` 字段 | 默认值 | 范围和用途 |
| --- | --- | --- |
| `pressScale`、`hoverScale` | 1.08、1.04 | 各 0.1–4，按压和悬停的缩放倍数 |
| `hoverGrow`、`maxGrowPx` | 0.08、6 | 悬停增幅比例 0–1，增长上限 0–10000 px |
| `settle`、`settleGlow` | 0.16、0.7 | 关闭后短暂停留 0–10 秒，高光强度 0–10 |
| `maxStretch` | 1.06 | 1–4，最大拉伸倍数 |
| `letter` | `{ duration: 0.4, gap: 0.01, blur: 10 }` | 单字时长与间隔各 0–10 秒，起始模糊 0–128 px |
| `attach`、`letGo` | `{ omega: 28, zeta: 1 }`、`{ omega: 16, zeta: 1 }` | 角频率弹簧，连接与释放 |
| `gooey` | `openSpeed: 11`，`closeSpeed: 26` | 拉伸展开参数，开闭角频率各 0.1–200 rad/s |
| `morph` | `openDelay: 0.1`，`closeDelay: 0` | 形变展开参数，开闭延迟各 0–10 秒 |
| `menu` | `open: 0.94`，`close: 0.56` | 菜单扩展参数，开闭响应时间各 0.05–10 秒 |

例如，保留弹层其余动效，只修改下拉选项的展开速度和提示框的触发反馈。

```ts
import type { ComponentsConfig } from '@baifendian/adhere-ui-liquid-glass';

const components = {
  GlassSelect: { optionHeight: 44, popupMotion: { gooey: { openSpeed: 16 } } },
  GlassPopover: { popupMotion: { hoverScale: 1.02, morph: { openDelay: 0 } } },
  GlassPopoverTitle: { titleColor: '#006858' },
} satisfies ComponentsConfig;
```

## 弹窗和通知

### GlassDialog

| Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `maskOpacity` | 0.3 | 0–1，黑色遮罩不透明度。`dim` 优先，两者均未指定时可用 `colorBgMask` 自定义遮罩 |
| `panelWidth` | 28rem | 1–10000 px 或 CSS 宽度字符串，普通弹窗 |
| `alertWidth` | 20rem | 1–10000 px 或 CSS 宽度字符串，`alert` 确认弹窗 |
| `panelRadius` | 38 | 0–10000 px，优先于通用 `borderRadius` |
| `iconSize` | 48 | 1–512 px，`GlassDialogIcon` 容器宽高 |
| `footerGap` | 10 | 0–512 px，`GlassDialogFooter` 内的按钮间距 |
| `closeSize` | 48 | 1–512 px，`GlassDialogClose` 的高度，同样适用于提交按钮 |

`GlassDialogContent` 读取遮罩、宽度和圆角，面板最大宽度为可用宽度减 2rem。`GlassDialogTrigger` 默认使用 `GlassButton`，`asChild` 时使用传入的元素。`GlassDialogTitle`、`GlassDialogDescription` 可独立设置通用文字字段。`GlassDialogClose` 的 `solid` 样式使用 `colorPrimary` 和 `colorTextLightSolid`，`destructive` 样式使用 `colorError`。

### GlassToaster 和 GlassToast

`GlassToaster` 管理容器位置、堆叠与进出动效。`GlassToast` 管理每条通知的内容。两者分别读取自己的配置。

| `GlassToaster` Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `offset` | 16 | 非负 px，距视口安全区边缘的距离，显式 `offset` prop 优先 |
| `stackGap` | 10 | 0–512 px，叠放时的错位量和展开后的间距 |
| `haze` | 见下表 | 通知列表展开时，标题区域的背景模糊 |
| `arrive` | 见下表 | 新通知的入场缩放、延时和弹簧 |
| `leave` | 见下表 | 通知离场时长、模糊和缩放 |

| 对象字段 | 默认值 | 范围和用途 |
| --- | --- | --- |
| `haze.x`、`haze.top`、`haze.bottom` | 40、50、40 | 各 0–10000 px，模糊区域左右、顶部、底部的扩展量 |
| `haze.rampX`、`haze.rampTop`、`haze.rampBottom` | 143、120、0 | 各 0–10000 px，模糊渐变的过渡距离 |
| `haze.layers`、`haze.peak` | 4、2 | 1–12 层，四舍五入取整。模糊峰值为基础模糊的 0–10 倍 |
| `arrive.mass`、`arrive.stiffness`、`arrive.damping` | 1、256、19.2 | 质量弹簧 |
| `arrive.wait` | 0.5 | 0–1，等待页面聚拢动画的时间比例。无聚拢效果时立即入场 |
| `arrive.from`、`arrive.haze` | 0.8、40 | 起始缩放 0.1–3 倍，页面聚拢时的模糊宽度 0–10000 px |
| `leave.time`、`leave.blur`、`leave.scale` | 0.15、10、1.03 | 时长 0–5 秒，模糊 0–128 px，缩放 0.1–3 倍 |

| `GlassToast` Token | 默认值 | 范围和用途 |
| --- | --- | --- |
| `titleColor` | 继承 | CSS 颜色，`GlassToastTitle` 标题 |
| `descriptionColor` | 继承，70% 不透明度 | CSS 颜色，`GlassToastDescription` 说明文字 |
| `actionColor` | 继承 | CSS 颜色，`GlassToastAction` 操作文字 |
| `closeSize` | 文字按钮 32，角标按钮 22 | 1–512 px，`GlassToastClose` 的高度和角标关闭按钮的宽高 |

例如，配置通知列表间距和入场动画，再单独调整通知操作按钮的颜色。

```ts
import type { ComponentsConfig } from '@baifendian/adhere-ui-liquid-glass';

const components = {
  GlassToaster: { offset: 24, stackGap: 12, arrive: { from: 0.92, damping: 24 } },
  GlassToast: { titleColor: '#102d29', descriptionColor: '#38554d' },
  GlassToastAction: { actionColor: '#006858' },
} satisfies ComponentsConfig;
```
