/** 视口边界是 CSS 像素，rootValue 是换算除数，不是页面实际根字号。 */
export interface GlassBreakPoint {
  minWidth?: number;
  maxWidth?: number;
  rootValue?: number;
  designWidth?: number;
}

export type GlassBreakPoints = Readonly<Record<string, GlassBreakPoint>>;

export interface GlassRemConfig {
  designWidth?: number;
  breakPoints?: GlassBreakPoints;
  root?: 'host' | 'local';
  /** 通过 adhere 或 integrations 入口使用宿主的 media 配置。 */
  inheritAdhere?: boolean;
}

export interface AdhereMedia {
  isUseMedia?: boolean;
  designWidth?: number;
}

export interface GlassRem {
  enabled: boolean;
  root: 'host' | 'local';
  rootValue?: number;
  breakPoint?: string;
  /** 设计 px 对应多少实际 CSS px，供需要像素几何的渲染逻辑使用。 */
  scale: number;
  pixels: (value: number) => number;
  cssLength: {
    (value: string): string;
    (value: number): number | string;
    (value: number | string): number | string;
    (value: number | string | undefined): number | string | undefined;
  };
}

const positive = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;
const validRange = (point: GlassBreakPoint) =>
  (point.minWidth === undefined || (Number.isFinite(point.minWidth) && point.minWidth >= 0)) &&
  (point.maxWidth === undefined ||
    (Number.isFinite(point.maxWidth) && point.maxWidth >= (point.minWidth ?? 0)));

declare const process: { env: { NODE_ENV?: string } } | undefined;

/** 只在配置变更时检查区间。浏览器中采用与宿主一致的声明顺序。 */
export function checkRemConfig(config: GlassRemConfig) {
  if (typeof process === 'undefined' || process.env.NODE_ENV !== 'development') return;
  if (config.designWidth !== undefined && !positive(config.designWidth))
    console.warn('[LiquidGlass] designWidth 必须是大于 0 的有限数值');
  const intervals: GlassBreakPoint[] = [];
  for (const [name, point] of Object.entries(config.breakPoints ?? {})) {
    if (!point || !validRange(point) || !positive(point.rootValue ?? point.designWidth)) {
      console.warn('[LiquidGlass] 无效的尺寸断点', name);
      continue;
    }
    if (
      point.rootValue != null &&
      point.designWidth != null &&
      point.rootValue !== point.designWidth / 10
    )
      console.warn('[LiquidGlass] rootValue 与 designWidth / 10 不一致，优先使用 rootValue', name);
    if (
      intervals.some(
        (other) =>
          (other.minWidth ?? 0) <= (point.maxWidth ?? Infinity) &&
          (point.minWidth ?? 0) <= (other.maxWidth ?? Infinity),
      )
    )
      console.warn('[LiquidGlass] 断点区间重叠，使用首个匹配项', name);
    intervals.push(point);
  }
}
const identity = <T>(value: T) => value;
export const pxOnly: GlassRem = {
  enabled: false,
  root: 'host',
  scale: 1,
  pixels: identity,
  cssLength: identity,
};

const pxLiteral = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))px$/i;

// 仅在输出时转换。避免将嵌套 Provider、组件回退值和实测坐标再次缩放。
export function resolveRem(
  config?: GlassRemConfig | false,
  width?: number,
  fontSize?: number,
  media?: AdhereMedia,
  fallback: GlassRem = pxOnly,
): GlassRem {
  if (!config) return config === false ? pxOnly : fallback;
  let divisor: number | undefined;
  let breakPoint: string | undefined;
  if (config.breakPoints && width !== undefined && Number.isFinite(width)) {
    for (const [name, point] of Object.entries(config.breakPoints)) {
      if (
        !point ||
        !validRange(point) ||
        width < (point.minWidth ?? 0) ||
        width > (point.maxWidth ?? Infinity)
      )
        continue;
      const base = point.rootValue ?? (positive(point.designWidth) ? point.designWidth / 10 : 0);
      if (!positive(base)) continue;
      divisor = base;
      breakPoint = name;
      break;
    }
  }
  if (!divisor && positive(config.designWidth)) divisor = config.designWidth / 10;
  if (!divisor && config.inheritAdhere && media) {
    if (!media.isUseMedia) return pxOnly;
    // 现有 Adhere 的 media.designWidth 已经是 192、37.5 等除数。
    divisor = media.designWidth;
  }
  if (!positive(divisor) || !Number.isFinite(1 / divisor)) return fallback;
  const root = config.root === 'local' ? 'local' : 'host';
  let correction = 1;
  if (root === 'local') {
    if (!positive(width) || !positive(fontSize)) return pxOnly;
    correction = width / 10 / fontSize;
  }
  const unit = correction / divisor;
  const scale = positive(fontSize) ? fontSize * unit : 1;
  if (!positive(scale) || !positive(Number(unit.toFixed(10))) || !Number.isFinite(unit * 1e4))
    return fallback;
  const cssLength = (value: number | string | undefined) => {
    const n = typeof value === 'string' ? Number(pxLiteral.exec(value.trim())?.[1]) : value;
    if (n === undefined || !Number.isFinite(n)) return value;
    const length = n * unit;
    return Number.isFinite(length) ? String(Number(length.toFixed(10))) + 'rem' : value;
  };
  return {
    enabled: true,
    root,
    rootValue: divisor,
    breakPoint,
    scale,
    cssLength: cssLength as GlassRem['cssLength'],
    pixels: (n) => (Number.isFinite(n * scale) ? n * scale : n),
  };
}
