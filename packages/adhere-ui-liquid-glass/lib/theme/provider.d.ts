import type { HostSources, LiquidGlassProviderProps } from "./types.js";
export type { LiquidGlassProviderProps } from "./types.js";
export declare function LiquidGlassProvider({ children, theme, priority, sources, rem: config, nonce, }: LiquidGlassProviderProps & {
    sources?: HostSources;
}): import("react").JSX.Element;
