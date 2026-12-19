/**
 * @file 按 cacheKey 管理缓存、过期时间和订阅，合并同键的自动请求。
 * 通过版本号防止旧响应覆盖新请求或 mutate 写入的数据。
 */
import type { UseOptions } from './types';
type Cached<T, Args extends any[]> = {
    data: T;
    params: Args;
    time: number;
};
type Listener<T> = (data: T) => void;
/** 有键时跨实例共享，无键时每个 Hook 只持有自己的请求。 */
export declare function getStore<T, Args extends any[]>(key?: string): RequestStore<T, Args>;
export declare function clearCache(key?: string | string[]): void;
declare class RequestStore<T, Args extends any[]> {
    private readonly key?;
    private readonly listeners;
    private cached?;
    private expiresAt;
    private timer?;
    private flight?;
    private version;
    constructor(key?: string);
    private disposeIfEmpty;
    subscribe(listener: Listener<T>): () => void;
    private scheduleExpiry;
    clear(): void;
    read(options: UseOptions<T, Args>, args?: Args): Cached<T, Args> | undefined;
    private publish;
    private invalidate;
    mutate(data: T, params: Args, options: UseOptions<T, Args>): void;
    request(// 创建一次请求或加入可复用的同键请求
    params: Args, // 本次请求的参数，成功后随结果一起缓存
    options: UseOptions<T, Args>, // 本轮使用的缓存和重试配置
    force: boolean, // 手动调用传入真值，要求独立发送请求
    run: (signal: AbortSignal) => Promise<T>): {
        promise: Promise<T>;
        current: () => boolean;
        release: (cancelled?: Listener<T>) => void;
    };
}
export {};
