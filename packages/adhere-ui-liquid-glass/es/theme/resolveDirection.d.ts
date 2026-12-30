import type { GlassDirection, GlassDirectionMode } from "./types.js";
export declare function fixedDirection(dir?: string | null): GlassDirection | undefined;
export declare function currentLocale(): string | undefined;
export declare function localeDirection(code?: string): GlassDirection | undefined;
export interface DirectionPolicy {
    mode?: GlassDirectionMode;
    host?: GlassDirection;
    lang?: string;
    localeFirst?: boolean;
}
export declare function resolveDirection(policy: DirectionPolicy, locale?: string): GlassDirection | undefined;
export declare function domDirection(node?: Element | null): GlassDirection | undefined;
