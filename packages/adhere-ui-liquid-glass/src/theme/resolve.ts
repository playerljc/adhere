import { aliases, colorKeys, darkAlgorithm, defaultAlgorithm, defaultSeed } from './algorithms';
import { componentRanges } from './components';
import { controlRanges } from './controls';
import type {
  GlassComponentName,
  HostSources,
  LiquidGlassThemeConfig,
  LiquidGlassToken,
  MapToken,
  MappingAlgorithm,
  SeedToken,
  ThemeAlgorithm,
  ThemeSource,
} from './types';

declare const process: { env: { NODE_ENV?: string } } | undefined;
type Values = Partial<LiquidGlassToken>;
type Fields = Record<string, unknown>;
const ranges: Record<string, [number, number]> = {
  glassTint: [0, 1],
  glassBlur: [0, 128],
  glassRefraction: [0, 16],
  glassSaturation: [0, 8],
  glassDispersion: [0, 10],
  glassShadow: [0, 10],
  fontWeightStrong: [1, 1000],
  fontSize: [1, 512],
  borderRadius: [0, 1e4],
  lineHeight: [0.1, 10],
  controlHeight: [1, 4096],
  lineWidth: [0, 256],
  sizeUnit: [0.1, 100],
  sizeStep: [1, 100],
  motionUnit: [0, 10],
  motionBase: [0, 10],
  omega: [0.1, 200],
  zeta: [0.05, 2],
  gamma: [0.05, 8],
  borderAlpha: [0, 1],
  outlineAlpha: [0, 1],
  frostMix: [0, 1],
  zoom: [0.25, 8],
  bendCurve: [0.05, 100],
  maskOpacity: [0, 1],
};
const specialRanges = { ...componentRanges, ...controlRanges };
const lengths =
  /^(?:fontSize|borderRadius|controlHeight|padding|margin|lineWidth|controlOutlineWidth|panelWidth|alertWidth|boxSize)/;
const enumValues: Record<string, readonly string[]> = {
  mode: ['dark', 'light'],
  glassSurface: ['frosted', 'liquid', 'hybrid'],
  glassMaterial: ['clear', 'tinted'],
  glassTempo: ['quick', 'default'],
};
const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const unsafe = new Set(['constructor', 'prototype', '__proto__']);
function invalid(path: string) {
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.warn(`[LiquidGlass] 无效或越界的主题参数 ${path}`);
  }
}

// 只合并显式配置。忽略 undefined 和无效值，数组（色板、动画曲线等）整体替换。
export function merge<T extends object>(base: T, override?: object, path = 'token'): T {
  if (!override) return base;
  const target = { ...base } as Fields;
  for (const [key, value] of Object.entries(override as Fields)) {
    if (value == null || unsafe.has(key) || key in Object.prototype) continue;
    const field = path + '.' + key;
    if (
      path.endsWith('.dimensions') &&
      (typeof value !== 'number' || !Number.isFinite(value) || value < 0)
    ) {
      invalid(field);
      continue;
    }
    const range =
      key === 'zoom' && field.endsWith('.morph.zoom')
        ? [0, 1]
        : ranges[key] ??
          (!/\.(?:glassPhysics|glassFace|optics|lensOptics)(?:\.|$)/.test(field)
            ? specialRanges[key]
            : undefined);
    if (
      (enumValues[key] && !enumValues[key].includes(value as string)) ||
      (typeof value === 'string' && !value.trim()) ||
      (range &&
        typeof value !== 'number' &&
        !(typeof value === 'string' && (lengths.test(key) || key === 'tintAmount'))) ||
      (key === 'motion' && typeof value !== 'boolean')
    ) {
      invalid(field);
      continue;
    }
    if (isObject(value)) {
      target[key] = merge(isObject(target[key]) ? (target[key] as Fields) : {}, value, field);
    } else if (typeof value === 'number') {
      if (!Number.isFinite(value)) {
        invalid(field);
        continue;
      }
      const safe = range ? Math.min(range[1], Math.max(range[0], value)) : value;
      if (safe !== value) invalid(field);
      target[key] = safe;
    } else if (
      Array.isArray(value) &&
      value.some((n) => typeof n === 'number' && !Number.isFinite(n))
    ) {
      invalid(field);
    } else {
      target[key] = value;
    }
  }
  return target as T;
}

function resolve(input: Values, algorithm?: ThemeAlgorithm): LiquidGlassToken {
  const seed = { ...defaultSeed };
  for (const key of Object.keys(defaultSeed) as (keyof SeedToken)[]) {
    if (input[key] !== undefined) Object.assign(seed, { [key]: input[key] });
  }
  const chain: readonly MappingAlgorithm[] =
    typeof algorithm === 'function' ? [algorithm] : algorithm ?? [];
  const implicit = seed.mode === 'dark' ? darkAlgorithm : defaultAlgorithm;
  let map: MapToken | undefined;
  for (const fn of chain) {
    if (typeof fn !== 'function') {
      invalid('theme.algorithm');
      continue;
    }
    map = fn(seed, map);
  }
  if (!map) map = implicit(seed);
  // 显式梯度覆盖参与别名计算，显式别名优先级最高。
  const mapped = merge(map, input);
  return merge(
    {
      glassRefraction: 1,
      glassShadow: 1,
      glassSaturation: 1,
      glassDispersion: 0.12,
      glassTempo: 'default' as const,
      ...aliases(mapped),
    },
    input,
  );
}

export function getDesignToken(config: LiquidGlassThemeConfig = {}): LiquidGlassToken {
  return resolve(merge({}, config.token), config.algorithm);
}

const baseline = getDesignToken();
const darkBaseline = getDesignToken({ algorithm: darkAlgorithm });

function effective(
  token: LiquidGlassToken,
  explicit: Values,
  base: LiquidGlassToken = baseline,
): Values {
  // 组件默认值并不相同，未定制的值交给原组件选择。
  return Object.fromEntries(
    Object.entries(token).filter(
      ([key, value]) =>
        Object.prototype.hasOwnProperty.call(explicit, key) ||
        value !== base[key as keyof LiquidGlassToken],
    ),
  );
}

export interface ResolvedTheme {
  inputs: Values;
  host: Values;
  sources: HostSources;
  priority: readonly ThemeSource[];
  config: LiquidGlassThemeConfig;
  token: LiquidGlassToken;
  applied: Values;
  components: Record<string, Values>;
  variableNames: readonly string[];
}

function withoutOldPalette(host: Values, own: Values) {
  const result = { ...host };
  // 下层修改基础颜色时，不能带入宿主基于旧主色算出的梯度。
  for (const name of colorKeys) {
    if (own[name] === undefined || own[name] === host[name]) continue;
    for (const key of Object.keys(host)) {
      if (
        key.startsWith(name) ||
        (name === 'colorPrimary' && /^(colorLink|controlOutline$)/.test(key))
      )
        delete result[key as keyof Values];
    }
  }
  for (const name of [
    'fontSize',
    'controlHeight',
    'borderRadius',
    'colorTextBase',
    'colorBgBase',
  ] as const) {
    if (own[name] === undefined || own[name] === host[name]) continue;
    const prefix = name.replace(/Base$/, '');
    for (const key of Object.keys(host))
      if (key.startsWith(prefix)) delete result[key as keyof Values];
  }
  return result;
}

function resetMode(values: Values, mode?: SeedToken['mode']) {
  if (!mode || !values.mode || values.mode === mode) return values;
  const copy = { ...values };
  for (const key of Object.keys(copy)) {
    if (/^(mode$|color(Text|Bg|Border|Split|Fill)|boxShadow)/.test(key))
      delete copy[key as keyof Values];
  }
  return copy;
}

export function resolveTheme(
  config: LiquidGlassThemeConfig = {},
  parent?: ResolvedTheme,
  incoming?: HostSources,
  priority?: readonly ThemeSource[],
): ResolvedTheme {
  const outer = config.inherit === false ? undefined : parent;
  const order = priority ?? outer?.priority ?? ['adhere', 'antd'];
  const sources = { ...outer?.sources, ...incoming };
  let host: Values = {};
  for (const source of [...order].reverse()) {
    host = merge(withoutOldPalette(host, sources[source] ?? {}), sources[source]);
  }
  const local = merge(outer?.config ?? {}, config, 'theme');
  const inputs = merge<Values>({ ...outer?.inputs }, config.token);
  if (config.algorithm && !config.token?.mode) delete inputs.mode;
  if (config.token?.mode && !config.algorithm)
    local.algorithm = config.token.mode === 'dark' ? darkAlgorithm : defaultAlgorithm;
  const list = Array.isArray(local.algorithm) ? local.algorithm : [local.algorithm];
  const explicitMode =
    inputs.mode ??
    (list.includes(darkAlgorithm) ? 'dark' : list.includes(defaultAlgorithm) ? 'light' : undefined);
  const combined = merge(withoutOldPalette(resetMode(host, explicitMode), inputs), inputs);
  if (explicitMode) combined.mode = explicitMode;
  const token = resolve(combined, local.algorithm);
  const applied = effective(token, combined);
  const components: Record<string, Values> = {};
  for (const [name, settings] of Object.entries(local.components ?? {})) {
    if (!settings) continue;
    const { algorithm, ...own } = settings;
    const componentAlgorithms = Array.isArray(algorithm) ? algorithm : [algorithm];
    const componentMode =
      own.mode ??
      (componentAlgorithms.includes(darkAlgorithm)
        ? 'dark'
        : componentAlgorithms.includes(defaultAlgorithm)
        ? 'light'
        : undefined);
    const fields = merge(withoutOldPalette(resetMode(combined, componentMode), own), own);
    if (componentMode) fields.mode = componentMode;
    const ownAlgorithm = algorithm === true ? (own.mode ? undefined : local.algorithm) : algorithm;
    const current = algorithm
      ? effective(resolve(fields, ownAlgorithm || undefined), own, token)
      : own;
    // 组件覆盖结果单独保留，子项不会将全局值反向覆盖父组件。
    components[name] = Object.fromEntries(
      Object.entries(current).filter(
        ([key, value]) =>
          Object.prototype.hasOwnProperty.call(own, key) || value !== applied[key as keyof Values],
      ),
    );
    for (const [k, v] of Object.entries(own)) {
      if (isObject(v)) Object.assign(components[name], { [k]: v });
    }
  }
  // 即使 inherit=false 也要清掉 DOM 从父主题继承到的私有变量。
  const variableNames = Array.from(
    new Set([
      ...(parent?.variableNames ?? []),
      ...Object.keys(applied),
      ...Object.values(components).flatMap((values) => Object.keys(values)),
    ]),
  );
  return {
    inputs,
    host,
    sources,
    priority: order,
    config: local,
    token,
    applied,
    components,
    variableNames,
  };
}

export function forComponent(
  scope: ResolvedTheme,
  name: GlassComponentName,
  part?: GlassComponentName,
  mode?: SeedToken['mode'],
) {
  const family = merge(scope.applied, scope.components[name]);
  const values = part ? merge(family, scope.components[part]) : family;
  if (!mode || !values.mode || mode === values.mode) return values;
  // 控件的显式亮暗属性替换由算法生成的文字和底色，保留用户显式覆盖。
  const colors = mode === 'light' ? baseline : darkBaseline;
  const explicit = merge(
    merge(scope.inputs, scope.config.components?.[name]),
    part ? scope.config.components?.[part] : undefined,
  );
  return {
    ...values,
    mode,
    colorText: explicit.colorText ?? explicit.colorTextBase ?? colors.colorText,
    colorTextSecondary: explicit.colorTextSecondary ?? colors.colorTextSecondary,
    colorBgBase: explicit.colorBgBase ?? colors.colorBgBase,
  };
}
