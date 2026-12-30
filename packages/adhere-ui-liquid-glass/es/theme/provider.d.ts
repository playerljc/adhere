import type { GlassDirection, HostSources, LiquidGlassProviderProps } from "./types.js";
export type { LiquidGlassProviderProps } from "./types.js";
export declare function LiquidGlassProvider({ children, theme, priority, direction, directionPriority, hostDirection, hostLanguage, wrapper, sources, rem: config, nonce, }: LiquidGlassProviderProps & {
    sources?: HostSources;
    hostDirection?: GlassDirection;
    hostLanguage?: string;
}): import("react").JSX.Element;
