'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import type { GlassRem } from '../../theme/rem'
import type { LiquidGlassToken } from '../../theme/types'
import { finite, tune } from '../../theme/engine'
import { HOVER_X, HOVER_Y, PRESS } from './glass/physics'
import { glassTokens, type ControlPalette } from './glass/tokens'

/** Per-component theme override; omit it to follow the page (data-theme="dark" or class="dark"). */
export type Theme = 'light' | 'dark'

/** The same palette is consumed by the canvas and the fallback DOM. */
export function controlTheme(
  tk: Partial<LiquidGlassToken> & { lensOptics?: { frostBlur?: number }; cssLength: GlassRem['cssLength'] },
  theme?: Theme,
  override: ControlPalette = {},
) {
  const palette: ControlPalette = {
    surface: tk.colorBgBase,
    text: tk.colorText,
    textMuted: tk.colorTextSecondary,
    accent: tk.colorPrimary,
    check: tk.colorTextLightSolid,
  }
  for (const layer of [tk.glassPalette, override]) {
    if (!layer) continue
    for (const key of Object.keys(layer) as (keyof ControlPalette)[]) {
      const color = typeof layer[key] === 'string' ? layer[key].trim() : undefined
      if (!color || palette[key] === color) continue
      // Missing local custom properties fall back to the previous theme layer, in CSS and on canvas.
      palette[key] = palette[key] && /^var\(\s*--[\w-]+\s*\)$/.test(color)
        ? `${color.slice(0, -1)}, ${palette[key]})` : color
    }
  }
  const accent = palette.accent ?? glassTokens.light.accent
  const { springs, layer } = tk.glassPhysics ?? {}
  const blur = tk.lensOptics?.frostBlur ?? tk.glassBlur
  const fallback: CSSProperties = {
    borderWidth: tk.cssLength(tk.lineWidth),
    borderStyle: tk.lineType as CSSProperties['borderStyle'],
    borderColor: tk.colorBorder,
    backdropFilter: blur === undefined ? undefined : `blur(${tk.cssLength(`${finite(blur, 0, 0, 128)}px`)})`,
  }
  // An explicitly supplied solid fill wins over the inherited palette gradient.
  if (override.accent) palette.accentDeep = undefined
  return {
    palette,
    fallback,
    fill: palette.accentDeep ? `linear-gradient(${accent}, ${palette.accentDeep})` : accent,
    knob: tk.glassPalette?.frostEdge && palette.frostEdge !== palette.frostCenter
      ? `radial-gradient(${palette.frostCenter}, ${palette.frostEdge})` : palette.frostCenter,
    mode: theme ?? tk.mode,
    motion: tk.motion,
    light: tk.optics?.pointerLight === false ? { on: false } : tk.glassPhysics?.light,
    cursorLight: tk.optics?.cursorLight ?? true,
    press: tune(PRESS, springs?.press),
    // The original controls only light up on hover. Swell is opt-in.
    hover: springs?.hoverX || springs?.hoverY || layer?.hoverScale !== undefined
      ? {
          x: tune(HOVER_X, springs?.hoverX),
          y: tune(HOVER_Y, springs?.hoverY),
          scale: finite(layer?.hoverScale, 1.04, 0.9, 1.1),
        }
      : undefined,
  }
}

// Mirrors a prop into local state so a component stays interactive on the
// canvas without a handler, yet still follows the prop when it changes.
export function useSyncedState<T>(value: T, onChange?: (value: T) => void) {
  const [state, setState] = useState(value)
  useEffect(() => setState(value), [value])
  const update = (next: T) => {
    setState(next)
    onChange?.(next)
  }
  return [state, update] as const
}

export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]'

// Tracks an element's border-box size (0 × 0 until mounted).
export function useElementSize<T extends HTMLElement>(observe = true) {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el || !observe) return
    const update = () => setSize({ width: el.offsetWidth, height: el.offsetHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [observe])
  return [ref, size] as const
}
