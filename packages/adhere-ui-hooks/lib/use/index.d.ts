import type { Use } from './types';
/**
 * 管理异步请求。manual 优先决定是否自动加载，省略时沿用 defaultArgs 的挂载规则。
 * reset / reload 始终使用本次参数请求，轮询和重新聚焦沿用上一次的参数。
 * @see ./README.md
 */
declare const useAdhereRequest: Use;
export { clearCache } from './cache';
export type { Use, UseOptions, UseResult, UseType } from './types';
export default useAdhereRequest;
