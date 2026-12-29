import type { GlassPhysics } from './engine'
import type { GlassOptics } from '../liquid-glass/glass-layer'
import type { LiquidGlassToken } from './types'

type Spring = { omega?: number; zeta?: number }
type WeightedSpring = { mass?: number; stiffness?: number; damping?: number }
type Response = { response?: number; damping?: number }
type PopupMotion = GlassPhysics['popup'] & Pick<GlassPhysics, 'gooey' | 'morph' | 'menu'>

// A material's preset is not an explicit prop. Scale the preset first, then apply
// the component optics and the instance overrides (including partial dark optics).
export function componentOptics(defaults: GlassOptics, tokens: Partial<LiquidGlassToken>, own?: GlassOptics) {
  const { glassRefraction, glassDispersion, glassShadow, glassSaturation, glassTintColor, optics } = tokens
  if (!optics && glassRefraction == null && glassDispersion == null && glassShadow == null && glassSaturation == null && !glassTintColor) return own
  return {
    ...(glassRefraction != null && { refraction: glassRefraction * (defaults.refraction ?? (defaults.bendMode === 'bezel' ? 2 : 1)) }),
    ...(glassShadow != null && { shadow: glassShadow * (defaults.shadow ?? 1) }),
    ...(glassDispersion != null && { dispersion: glassDispersion }),
    ...(glassSaturation != null && { saturation: glassSaturation }),
    ...(glassTintColor && { tintColor: glassTintColor }),
    ...optics,
    ...own,
    dark: { ...optics?.dark, ...own?.dark },
  }
}

// Shared names with different units (e.g. damping) are constrained at their points of use.
export const componentRanges: Record<string, [number, number]> = {
  iconGap: [0, 512], arrowSize: [1, 512], swapDuration: [0, 10000],
  itemPadding: [0, 512], separatorWidth: [0, 128], thumbSize: [1, 512],
  squash: [0, 0.9], hoverSpeed: [0, 100], hoverAcceleration: [0, 100],
  tintAmount: [0, 1], stepDur: [0, 10000], stagger: [0, 10000], anticDur: [0, 10000],
  landDur: [0, 10000], sideOffset: [0, 10], centerBlur: [0, 10],
  rowHeight: [1, 512], wheel: [1, 2048], friction: [0.1, 100], inputPadding: [0, 512],
  hideAfter: [0, 600000], flowSpeed: [0, 5000], rowMs: [0, 10000], rowBackMs: [0, 10000],
  optionHeight: [1, 512], popupRadius: [0, 10000], itemGap: [0, 512], itemRadius: [0, 10000],
  triggerPadding: [0, 512], contentPadding: [0, 512], indicatorSize: [1, 100],
  edgeBlur: [0, 128], glide: [0.1, 200], itemHeight: [1, 512], closeSize: [1, 512],
  panelRadius: [0, 10000], panelWidth: [1, 10000], alertWidth: [1, 10000],
  iconSize: [1, 512], footerGap: [0, 512], stackGap: [0, 512],
}

/** Component-specific tokens. Dimensions are CSS px unless otherwise indicated. */
export interface ComponentTokens {
  GlassButton: { iconGap?: number; tintedBg?: string; pull?: boolean }
  GlassActionButton: {
    arrowSize?: number
    pendingColor?: string
    successColor?: string
    errorColor?: string
    /** Milliseconds. */
    swapDuration?: number
  }
  GlassButtonGroup: { itemPadding?: number; separatorColor?: string; separatorWidth?: number; textColor?: string }
  GlassSlideToConfirm: {
    thumbSize?: number
    trackColor?: string
    hintColor?: string
    neck?: { slope?: number; pinch?: number }
    squash?: number
    tailSpring?: Spring
    membraneSpring?: Spring
    whitenSpring?: Spring
    drawSpring?: Spring
    returnSpring?: Spring
  }
  GlassBadge: { dotColor?: string; speed?: number; hoverSpeed?: number; hoverAcceleration?: number }
  GlassCard: {
    surface?: 'liquid' | 'frosted' | 'hybrid' | 'clear'
    tintAmount?: 'clear' | 'default' | 'tinted' | number
    tintColor?: string
    adaptive?: boolean
  }
  /** Durations are ms, sideOffset and centerBlur are em. */
  GlassCounter: { stepDur?: number; stagger?: number; anticDur?: number; landDur?: number; sideOffset?: number; centerBlur?: number }
  /** Angle in radians, radius in rows, stagger in seconds, drag and wheel in px per row. */
  GlassDateReel: {
    rowHeight?: number
    selectedBg?: string
    angle?: number
    radius?: number
    drag?: number
    wheel?: number
    friction?: number
    stagger?: number
    spring?: Spring
    wheelSpring?: Spring
  }
  GlassInput: {
    inputPadding?: number
    placeholderColor?: string
    errorColor?: string
    shake?: boolean | { x?: number[]; ms?: number; ease?: string }
    errorSpring?: { bounce?: number; visualDuration?: number }
    hideAfter?: number
  }
  GlassSearch: { resultBg?: string; activeItemBg?: string; opening?: WeightedSpring; closing?: WeightedSpring; flowSpeed?: number; rowMs?: number; rowBackMs?: number }
  GlassSelect: { optionHeight?: number; optionActiveBg?: string; optionSelectedColor?: string; popupRadius?: number; popupMotion?: PopupMotion }
  GlassTabs: { itemGap?: number; itemPadding?: number; activeColor?: string; activeBg?: string; lensMotion?: GlassPhysics['lens'] }
  GlassTabBar: { activeColor?: string; panelBg?: string; lens?: 'frosted' | 'liquid'; settle?: Response; follow?: Response; lift?: number; hang?: number }
  GlassAccordion: {
    itemGap?: number
    itemRadius?: number
    triggerPadding?: number
    contentPadding?: number
    morph?: { seconds?: number; closeSeconds?: number }
    tileSpring?: { stiffness?: number; damping?: number }
  }
  GlassCarousel: {
    indicatorSize?: number
    controlColor?: string
    edgeBlur?: number
    glide?: number
    bend?: boolean | { push?: number; reach?: number; swell?: number; swellReach?: number; bow?: number; depth?: number; split?: number }
    arriveSpring?: Spring
  }
  GlassDropdownMenu: { contentPadding?: number; itemHeight?: number; itemHoverBg?: string; separatorColor?: string; popupMotion?: PopupMotion }
  GlassMenu: { itemFocusBg?: string; selectedColor?: string; labelColor?: string; shortcutColor?: string; subMenuOffset?: number; separatorColor?: string; popupMotion?: PopupMotion }
  GlassPopover: { contentPadding?: number; titleColor?: string; descriptionColor?: string; closeSize?: number; popupMotion?: PopupMotion }
  GlassDialog: { maskOpacity?: number; panelWidth?: number | string; alertWidth?: number | string; panelRadius?: number; iconSize?: number; footerGap?: number; closeSize?: number }
  GlassToaster: {
    offset?: number
    stackGap?: number
    haze?: { x?: number; top?: number; bottom?: number; rampX?: number; rampTop?: number; rampBottom?: number; layers?: number; peak?: number }
    arrive?: WeightedSpring & { wait?: number; from?: number; haze?: number }
    leave?: { time?: number; blur?: number; scale?: number }
  }
  GlassToast: { titleColor?: string; descriptionColor?: string; actionColor?: string; closeSize?: number }
}
