/**
 * @file 定义 Hooks.use 的调用签名、可用配置、返回值以及手动操作类型。
 */
import type { useRequest } from 'ahooks';
/**
 * use hook 的操作类型
 */
export type UseType = 'reset' | 'reload';
/** 支持显式控制首次请求，未指定 manual 时沿用 defaultArgs 的旧规则。 */
export type UseOptions<T = any, Args extends any[] = any[]> = Pick<// 按结果类型 T 和调用参数元组 Args 选取支持的配置
NonNullable<Parameters<typeof useRequest<T, Args>>[1]>, // 取 useRequest 的第二个参数类型，去掉可选参数带来的空值
'manual' | 'cacheKey' | 'cacheTime' | 'staleTime' | 'getCache' | 'setCache' | 'retryCount' | 'retryInterval' | 'debounceWait' | 'debounceLeading' | 'debounceTrailing' | 'debounceMaxWait' | 'throttleWait' | 'throttleLeading' | 'throttleTrailing' | 'refreshOnWindowFocus' | 'focusTimespan' | 'pollingInterval' | 'pollingWhenHidden' | 'pollingErrorRetryCount'>;
/**
 * use hook 返回的数据结构
 * @template T - Promise 返回的数据类型
 */
export type UseResult<T = any> = {
    /** 数据结果 */
    data: T | null;
    /** 是否正在加载 */
    isPending: boolean;
    /** 是否验证失败 */
    isValidate: boolean;
    /** 操作类型 */
    type: UseType;
    /** 重置函数 */
    reset: (...args: any[]) => Promise<T>;
    /** 重新加载函数 */
    reload: (...args: any[]) => Promise<T>;
    /** 取消当前实例的排队和进行中请求，暂停自动刷新，保留当前显示。 */
    cancel: () => void;
    /** 更新当前数据和同键缓存。更新函数接收最近的成功数据。 */
    mutate: (next: T | ((prev: T | null) => T)) => void;
};
/**
 * use hook 类型定义
 * @template T - Promise 返回的数据类型
 * @template Args - Promise 函数的参数类型
 */
export type Use = <T = any, Args extends any[] = any[]>(// 由服务函数推断成功结果与参数类型
p: (...args: Args) => Promise<T>, // 服务函数按原顺序接收参数并异步返回结果
defaultArgs?: Args, // 指定自动请求参数，显式开启自动请求但未传参数时使用空数组
options?: UseOptions<T, Args>) => UseResult<T>;
