/**
 * @file 执行一轮请求，按固定间隔或指数退避重试。
 * 所有尝试共用一个 Promise，取消时停止等待中的重试。
 */
import type { UseOptions } from './types';
export declare function abortError(): Error;
/** 整轮尝试对应同一个 Promise。未指定间隔时从 2 秒开始指数退避。 */
export declare function execute<T>(// 用服务返回值类型约束整轮请求的结果
service: () => Promise<T>, // 每次尝试都调用同一个服务函数
{ retryCount, retryInterval }: Pick<UseOptions, 'retryCount' | 'retryInterval'>, // 默认不重试，允许指定重试次数和间隔
signal: AbortSignal): Promise<T>;
