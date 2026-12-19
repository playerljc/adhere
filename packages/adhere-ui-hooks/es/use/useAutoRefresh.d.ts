import type { UseOptions } from './types';
type RefreshOptions = Pick<// 限定自动刷新可读取的配置
UseOptions, // 从请求配置中选取相关字段
'pollingInterval' | 'pollingWhenHidden' | 'pollingErrorRetryCount' | 'refreshOnWindowFocus' | 'focusTimespan'>;
/** 一轮请求包含它的全部重试。只有本轮结束或命中新鲜缓存后才开始下一次计时。 */
export declare function createAutoRefresh(refresh: () => void, canRefresh: () => boolean): {
    subscribe: ({ pollingInterval, pollingWhenHidden, pollingErrorRetryCount, refreshOnWindowFocus, focusTimespan, }: RefreshOptions) => (() => void) | undefined;
    cancel(): void;
    start(): void;
    finish(result: "success" | "error" | "cached"): void;
};
export default function useAutoRefresh(// 把刷新控制器接入组件生命周期
{ // 解构会影响自动刷新订阅的选项
pollingInterval, // 读取相邻两轮的时间间隔
pollingWhenHidden, // 读取页面隐藏时的轮询策略
pollingErrorRetryCount, // 读取轮询连续失败上限
refreshOnWindowFocus, // 读取窗口聚焦刷新开关
focusTimespan, }: RefreshOptions, // 只接收与自动刷新有关的配置
refresh: () => void, // 调用最新的静默刷新逻辑
canRefresh: () => boolean, // 检查当前是否允许刷新
cacheKey?: string): {
    subscribe: ({ pollingInterval, pollingWhenHidden, pollingErrorRetryCount, refreshOnWindowFocus, focusTimespan, }: RefreshOptions) => (() => void) | undefined;
    cancel(): void;
    start(): void;
    finish(result: "success" | "error" | "cached"): void;
};
export {};
