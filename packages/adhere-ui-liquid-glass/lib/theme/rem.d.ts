/** 视口边界是 CSS 像素，rootValue 是换算除数，不是页面实际根字号。 */
export interface GlassBreakPoint {
    minWidth?: number;
    maxWidth?: number;
    rootValue?: number;
    designWidth?: number;
}
export type GlassBreakPoints = Readonly<Record<string, GlassBreakPoint>>;
export interface GlassRemConfig {
    designWidth?: number;
    breakPoints?: GlassBreakPoints;
    root?: 'host' | 'local';
    /** 通过 adhere 或 integrations 入口使用宿主的 media 配置。 */
    inheritAdhere?: boolean;
}
export interface AdhereMedia {
    isUseMedia?: boolean;
    designWidth?: number;
}
export interface GlassRem {
    enabled: boolean;
    root: 'host' | 'local';
    rootValue?: number;
    breakPoint?: string;
    /** 设计 px 对应多少实际 CSS px，供需要像素几何的渲染逻辑使用。 */
    scale: number;
    pixels: (value: number) => number;
    cssLength: {
        (value: string): string;
        (value: number): number | string;
        (value: number | string): number | string;
        (value: number | string | undefined): number | string | undefined;
    };
}
/** 只在配置变更时检查区间。浏览器中采用与宿主一致的声明顺序。 */
export declare function checkRemConfig(config: GlassRemConfig): void;
export declare const pxOnly: GlassRem;
export declare function resolveRem(config?: GlassRemConfig | false, width?: number, fontSize?: number, media?: AdhereMedia, fallback?: GlassRem): GlassRem;
