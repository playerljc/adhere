import { Context } from '#adhere-context';
import type { AdhereMedia } from "../rem.js";
import type { LiquidGlassToken } from "../types.js";
export interface AdhereBridgeProps {
    /** 宿主与应用使用的模块格式不同时，直接指定宿主的 ConfigProvider.Context。 */
    adhereContext?: typeof Context;
}
export declare function useAdhereTokens(context?: typeof Context): Partial<LiquidGlassToken>;
export declare function useAdhereMedia(context?: typeof Context): AdhereMedia | undefined;
export declare function useAdhereLanguage(context?: typeof Context): string | undefined;
