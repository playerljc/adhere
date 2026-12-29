import type { BUD, COHESION, GLOW, GLOW_BRIEF, GOOEY, LIGHT, MENU, MIRROR, MORPH, PULL, QUICK, SPRINGS } from '../liquid-glass/engine';
import type { CLEAR, FROSTED, HYBRID, PANEL_DARK } from '../liquid-glass/glass-surface';
import type { TAB_BAR } from '../liquid-glass/glass-tab-bar-motion';
import type { SWEEP } from '../liquid-glass/glass-sweep';
import type { LIGHT as WAVE_LIGHT } from '../liquid-glass/glass-wave-model';
import type { GATHER } from '../liquid-glass/glass-gather';

type Settings<T> = T extends number ? number : T extends boolean ? boolean :
  T extends readonly unknown[] ? T : T extends object ? { -readonly [K in keyof T]?: Settings<T[K]> } : T;

export interface GlassFaceTokens {
  frosted?: Settings<typeof FROSTED>;
  clear?: Settings<typeof CLEAR>;
  hybrid?: Settings<typeof HYBRID>;
  panelDark?: Settings<typeof PANEL_DARK>;
}

interface PressMotion {
  pressScale?: number;
  hoverScale?: number;
  hoverGrow?: number;
  maxGrowPx?: number;
}

/** All spring frequencies are in rad/s. Damping ratios use 1 for critical damping. */
export interface GlassPhysics {
  springs?: Settings<typeof SPRINGS>;
  pull?: Partial<typeof PULL>;
  bud?: Partial<typeof BUD>;
  cohesion?: Partial<typeof COHESION>;
  light?: Partial<typeof LIGHT>;
  glow?: Partial<typeof GLOW>;
  glowSmall?: Partial<typeof GLOW>;
  glowBrief?: Partial<typeof GLOW_BRIEF>;
  /** Reach in px, fade in ms. */
  mirror?: Partial<typeof MIRROR>;
  gooey?: Partial<typeof GOOEY>;
  morph?: Partial<typeof MORPH>;
  menu?: Partial<typeof MENU>;
  quick?: Settings<typeof QUICK>;
  tabBar?: Settings<typeof TAB_BAR>;
  /** Width and height changes are ratios. Hold and grace are in ms. */
  lens?: Partial<Record<'travelW' | 'travelH' | 'hold' | 'grace' | 'magnify' | 'refraction' | 'dispersion' | 'blurCenter' | 'blurEdge' | 'frostBlur', number>>;
  layer?: PressMotion & {
    dropletGap?: number;
    pulse?: number;
    pulseKick?: Partial<Record<'x' | 'y', number>>;
    pulseBend?: Partial<Record<'amount' | 'in' | 'out' | 'even' | 'back', number>>;
    overText?: Partial<Record<'tint' | 'blur' | 'in' | 'out' | 'after', number>>;
    readEvery?: number;
    swapMs?: number;
    letterMs?: number;
    letterGapMs?: number;
    revealMs?: number;
  };
  popup?: PressMotion & {
    settle?: number;
    settleGlow?: number;
    maxStretch?: number;
    letter?: Partial<Record<'duration' | 'gap' | 'blur', number>>;
    attach?: Settings<typeof SPRINGS.press>;
    letGo?: Settings<typeof SPRINGS.press>;
  };
  adapt?: {
    settle?: Partial<Record<'frosted' | 'clear' | 'hold' | 'fade', number>>;
    clear?: Partial<Record<'dim' | 'busy' | 'frost', number>>;
    shadow?: Partial<Record<'text' | 'light', number>>;
    step?: Partial<Record<'reading' | 'dim' | 'frost', number>>;
  };
  /** Stage durations in milliseconds. Durations inside wave are in seconds. */
  sweep?: Settings<typeof SWEEP>;
  /** Multipliers for the light version of a wave. */
  waveLight?: Partial<typeof WAVE_LIGHT>;
  gather?: Partial<typeof GATHER>;
}

export function finite(value: unknown, fallback: number, min = 0, max = 1e4): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;
}

// Resolve once per change. Never mutate the shared renderer defaults or a sibling's tuning.
const bounds: Record<string, [number, number]> = {
  omega: [0.1, 200], zeta: [0.05, 2], response: [0.025, 5], damping: [0.05, 2],
  gamma: [0.05, 8], near: [0, 1000], sigma: [0.01, 128], alpha: [0, 1],
  rise: [0.01, 8], follow: [0.01, 8], release: [0.01, 8],
  pressScale: [0.1, 4], hoverScale: [0.1, 4], hoverGrow: [0, 1],
  stretchMax: [0, 0.95], smallStretchMax: [0, 0.95], maxStretch: [1, 4],
  driftOut: [0.1, 100], weight: [0.1, 100], closePace: [0.05, 100],
  grown: [0.01, 1], grownStep: [0, 1], overshoot: [0, 0.5], seed: [0.01, 1],
  zoom: [0.25, 8], spread: [0, 100], frost: [0, 128], blur: [0, 128],
  travelW: [0, 2], travelH: [0, 2], tint: [0, 1], shadow: [0, 10],
  under: [0, 0.999], underFull: [0.001, 1], readEvery: [16, 5000],
  reachMin: [0, 512], reachMax: [0, 512], strength: [0, 5], sizeMin: [0.01, 1000],
  sizeMax: [0.01, 1000], pull: [0, 256], hold: [0, 10000],
  halo: [0, 5], stack: [0, 12], selectReach: [0, 100], amount: [0, 10],
  cover: [0, 1], coverUntil: [0, 1], selectLeave: [0, 1],
};

/** Merge the known fields only. An optional field-specific bound wins over common limits. */
export function tune<T extends object>(
  defaults: T, input?: NoInfer<Settings<T>>, limits: Record<string, [number, number]> = {},
): T {
  if (!input || typeof input !== 'object') return defaults;
  const result = { ...defaults } as Record<string, unknown>;
  for (const [key, value] of Object.entries(input)) {
    if (!Object.prototype.hasOwnProperty.call(result, key)) continue;
    const base = result[key];
    if (typeof base === 'number') {
      const range = limits[key] ?? bounds[key] ??
        (/Bounce$/.test(key) ? [0, 0.95] : /Damping$/.test(key) ? [0.05, 2] :
          /Speed$/.test(key) ? [0.1, 200] : [0, 10000]);
      result[key] = finite(value, base, range[0], range[1]);
    } else if (base && typeof base === 'object' && !Array.isArray(base)) {
      result[key] = tune(base, value as object, limits);
    } else if (typeof base === 'boolean' && typeof value === 'boolean') {
      result[key] = value;
    } else if (typeof base === 'string' && typeof value === 'string' && value.trim()) {
      result[key] = value;
    }
  }
  return result as T;
}
