// Theme colors shared by every canvas glass control; light/dark match the hero slider.
export type GlassThemeName = 'light' | 'dark'

export type GlassTokens = {
  /** Page color the glass refracts where nothing is drawn beneath it. */
  surface: string
  track: string
  accent: string
  accentDeep: string
  frostCenter: string
  frostEdge: string
  text: string
  textMuted: string
  well: string
}

export type ControlPalette = Partial<GlassTokens> & { check?: string }
export type ResolvedPalette = GlassTokens & { check: string }

export const glassTokens: Record<GlassThemeName, GlassTokens> = {
  light: {
    surface: '#dedfe2',
    track: '#c6c5c9',
    accent: '#3291FF',
    accentDeep: '#02458f',
    frostCenter: '#f9fafc',
    frostEdge: '#e2e4e9',
    text: '#1d1d1f',
    textMuted: '#6e6e75',
    well: 'rgba(0, 0, 0, 0.055)',
  },
  dark: {
    surface: '#17181c',
    track: '#34353b',
    accent: '#3291FF',
    accentDeep: '#02458f',
    frostCenter: '#2a2c31',
    frostEdge: '#1c1d21',
    text: '#f5f5f7',
    textMuted: '#8d8d95',
    well: 'rgba(255, 255, 255, 0.06)',
  },
}

// Resolve variables at the actual canvas. Two sentinels detect invalid CSS colors, which
// Canvas silently ignores. A single scratch pixel is shared only for non-hex shader colors.
let pixel: CanvasRenderingContext2D | undefined
function colorPixel() {
  if (!pixel) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    pixel = canvas.getContext('2d', { willReadFrequently: true })!
  }
  return pixel
}

export function resolvePalette(canvas: HTMLCanvasElement, mode: GlassThemeName, colors?: ControlPalette): ResolvedPalette {
  const resolved = { ...glassTokens[mode], check: '#ffffff' }
  const style = getComputedStyle(canvas)
  const input = { ...colors, surface: colors?.surface ?? style.getPropertyValue('--glass-surface').trim() }
  for (const key of Object.keys(resolved) as (keyof ResolvedPalette)[]) {
    const raw = input[key]
    if (typeof raw !== 'string' || !raw) continue
    let color = raw
    // Resolve the innermost variables first so nested fallbacks and rgb() keep their brackets.
    for (let i = 0; i < 8 && color.includes('var('); i++) {
      const next = color.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g,
        (_, name, fallback) => style.getPropertyValue(name).trim() || fallback || '')
      if (next === color) break
      color = next
    }
    color = color.replace(/currentColor/gi, style.color)
    if (/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)) {
      resolved[key] = color
      continue
    }
    const ctx = colorPixel()
    ctx.fillStyle = '#010101'
    ctx.fillStyle = color
    const parsed = ctx.fillStyle
    ctx.fillStyle = '#020202'
    ctx.fillStyle = color
    if (parsed === ctx.fillStyle) resolved[key] = parsed
  }
  return resolved
}

/** Canvas can keep alpha, while the shader takes a solid RGB backdrop. */
export function shaderColor(color: string, background: string): [number, number, number] {
  if (/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color)) {
    const hex = color.slice(1)
    const n = parseInt(hex.length === 3 ? hex.replace(/./g, '$&$&') : hex, 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  const ctx = colorPixel()
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = background
  ctx.fillRect(0, 0, 1, 1)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}
