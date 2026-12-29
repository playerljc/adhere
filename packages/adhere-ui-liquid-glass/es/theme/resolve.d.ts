import type { GlassComponentName, HostSources, LiquidGlassThemeConfig, LiquidGlassToken, SeedToken, ThemeSource } from "./types.js";
type Values = Partial<LiquidGlassToken>;
export declare function merge<T extends object>(base: T, override?: object, path?: string): T;
export declare function getDesignToken(config?: LiquidGlassThemeConfig): LiquidGlassToken;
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
export declare function resolveTheme(config?: LiquidGlassThemeConfig, parent?: ResolvedTheme, incoming?: HostSources, priority?: readonly ThemeSource[]): ResolvedTheme;
export declare function forComponent(scope: ResolvedTheme, name: GlassComponentName, part?: GlassComponentName, mode?: SeedToken['mode']): Partial<LiquidGlassToken>;
export {};
