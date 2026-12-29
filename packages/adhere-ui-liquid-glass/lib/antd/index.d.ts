import type { LiquidGlassProviderProps as BaseProps } from "../theme/types.js";
export type LiquidGlassProviderProps = Omit<BaseProps, 'priority'>;
export declare function LiquidGlassProvider(props: LiquidGlassProviderProps): import("react").JSX.Element;
