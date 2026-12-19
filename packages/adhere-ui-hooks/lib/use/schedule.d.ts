import type { UseOptions } from './types';
type ScheduleOptions = Pick<// 限定调度器可读取的配置范围
UseOptions, // 沿用请求选项的原始类型
'debounceWait' | 'debounceLeading' | 'debounceTrailing' | 'debounceMaxWait' | 'throttleWait' | 'throttleLeading' | 'throttleTrailing'>;
/** 先防抖再节流。节流等价于 maxWait 与 wait 相同的防抖。 */
export declare function createScheduler(options?: ScheduleOptions): {
    run<T>(task: () => Promise<T>): Promise<T>;
    pending: () => boolean;
    cancel(): void;
};
export {};
