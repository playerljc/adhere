import { toast } from '@ui-sdk/react/toast';
import { type GlassDimensions } from "./dimensions.js";
import { type GlassRem } from "./rem.js";
import { type ResolvedTheme } from "./resolve.js";
import type { ComponentsConfig, GlassComponentName, GlassDirection, LiquidGlassToken, ThemeMode } from "./types.js";
export type GlassTokenValues = Partial<LiquidGlassToken> & {
    direction?: GlassDirection;
    scopeId?: string;
    attributes?: Record<string, string>;
};
export interface GlassContextValue {
    theme: ResolvedTheme;
    rem: GlassRem;
    id?: string;
    toast: typeof toast;
}
export declare const GlassContext: import("react").Context<GlassContextValue>;
export declare function useRem(): GlassRem;
export declare function useToken(): {
    token: LiquidGlassToken;
    theme: import("./types.js").LiquidGlassThemeConfig;
    hashId: string;
};
type ResolvedComponent<K extends GlassComponentName> = GlassTokenValues & NonNullable<ComponentsConfig[K]> & Pick<GlassRem, 'pixels' | 'cssLength'> & {
    dimensions: GlassDimensions<K>;
    dimensionOverrides?: Partial<GlassDimensions<K>>;
};
export declare function useGlassTokens<K extends GlassComponentName>(name: K, part?: GlassComponentName, inherited?: GlassTokenValues | ThemeMode): ResolvedComponent<K>;
export {};
