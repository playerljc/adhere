import { type AdhereBridgeProps } from "../theme/adapters/adhere.js";
import type { LiquidGlassProviderProps as BaseProps } from "../theme/types.js";
export type LiquidGlassProviderProps = Omit<BaseProps, 'priority'> & AdhereBridgeProps;
export declare function LiquidGlassProvider({ adhereContext, ...props }: LiquidGlassProviderProps): import("react").JSX.Element;
