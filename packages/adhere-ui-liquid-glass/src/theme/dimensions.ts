import { displaySizes } from './displaySizes';
import { formSizes } from './formSizes';

/** 组件自身的设计尺寸，单位为 CSS px。保持现有各档尺寸，不在这里换算。 */
export const defaultDimensions = Object.freeze({ ...formSizes, ...displaySizes });
for (const sizes of Object.values(defaultDimensions)) Object.freeze(sizes);

type Defaults = typeof defaultDimensions;
type DimensionsOf<K> = [K] extends [never]
  ? {}
  : K extends keyof Defaults
  ? { [P in keyof Defaults[K]]: number }
  : {};
export type GlassDimensions<K extends string> = DimensionsOf<
  K extends keyof Defaults
    ? K
    : {
        [P in keyof Defaults]: K extends `${P}${string}` ? P : never;
      }[keyof Defaults]
>;

export function componentDimensions<K extends string>(name: K, input: unknown): GlassDimensions<K> {
  const defaults: Record<string, number> = defaultDimensions[name as keyof Defaults] ?? {};
  if (!input || typeof input !== 'object') return defaults as GlassDimensions<K>;
  const result = { ...defaults };
  for (const [field, n] of Object.entries(input)) {
    if (Object.hasOwn(defaults, field) && Number.isFinite(n)) result[field] = n;
  }
  return result as GlassDimensions<K>;
}
