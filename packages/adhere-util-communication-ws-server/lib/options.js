"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateOptions = validateOptions;
/** @fileoverview 创建监听器前校验运行时配置，避免无效的挂载参数意外启动端口。 */
const node_http_1 = require("node:http");
const node_https_1 = require("node:https");
const error_js_1 = require("./error.js");
const protocol_js_1 = require("./protocol.js");
/**
 * 校验启动方式、路径、通信标识和资源上限。
 * @param {WSServerOptions} options 从 JavaScript 或 TypeScript 调用方收到的配置。
 * @returns {void}
 * @throws {WSServerError} 参数无效时抛出 INVALID_OPTIONS，保留底层参数错误。
 */
function validateOptions(options) {
    try {
        if (!options ||
            typeof options !== 'object' ||
            (options.port === undefined) === (options.server === undefined)) {
            throw new TypeError('Specify either port or server');
        }
        if (options.server !== undefined) {
            const server = options.server;
            if (!(server instanceof node_http_1.Server || server instanceof node_https_1.Server)) {
                throw new TypeError('Invalid HTTP(S) server');
            }
            if (options.host !== undefined)
                throw new TypeError('Cannot specify host with server');
        }
        else if (options.host !== undefined && !(0, protocol_js_1.nonempty)(options.host)) {
            throw new TypeError('Invalid host');
        }
        if (options.clientCode !== undefined)
            (0, protocol_js_1.validateCode)(options.clientCode);
        if (options.serverCode !== undefined)
            (0, protocol_js_1.validateCode)(options.serverCode);
        if (options.heartbeat !== undefined && !(0, protocol_js_1.nonempty)(options.heartbeat?.path)) {
            throw new TypeError('Invalid heartbeat path');
        }
        // 升级请求只按 pathname 匹配。查询参数可以出现在客户端 URL 中。
        if (options.path !== undefined &&
            (typeof options.path !== 'string' ||
                !options.path.startsWith('/') ||
                /[?#\s\x00-\x1f\x7f]/u.test(options.path))) {
            throw new TypeError('Invalid WebSocket path');
        }
        // ws 将 maxPayload 转为有符号 32 位整数，关闭握手自身最多等待 30 秒。
        for (const [key, min, max] of [
            ['port', 0, 65535],
            ['maxPayload', 1, 0x7fffffff],
            ['maxBufferedAmount', 1, Number.MAX_SAFE_INTEGER],
            ['maxPendingRequestsPerConnection', 1, Number.MAX_SAFE_INTEGER],
            ['maxPendingRequests', 1, Number.MAX_SAFE_INTEGER],
            ['requestTimeoutMs', 1, 0x7fffffff],
            ['shutdownTimeoutMs', 0, 30000],
        ]) {
            const value = options[key];
            if (value !== undefined && (!Number.isInteger(value) || value < min || value > max)) {
                throw new RangeError('Invalid ' + key);
            }
        }
        if (options.overflowPolicy !== undefined &&
            !['drop', 'close'].includes(options.overflowPolicy)) {
            throw new TypeError('Invalid overflowPolicy');
        }
        for (const key of ['onConnect', 'onClose', 'onError']) {
            if (options[key] !== undefined && typeof options[key] !== 'function') {
                throw new TypeError('Invalid ' + key);
            }
        }
    }
    catch (cause) {
        throw error_js_1.WSServerError.from('INVALID_OPTIONS', cause);
    }
}
