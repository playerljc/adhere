import type { WSServerOptions } from './index.js';
/**
 * 校验启动方式、路径、通信标识和资源上限。
 * @param {WSServerOptions} options 从 JavaScript 或 TypeScript 调用方收到的配置。
 * @returns {void}
 * @throws {WSServerError} 参数无效时抛出 INVALID_OPTIONS，保留底层参数错误。
 */
export declare function validateOptions(options: WSServerOptions): void;
