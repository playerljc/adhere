"use strict";
/** @fileoverview 定义 WS 模块用于校验和结算报文的 P6 协议状态码。 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.WS_STATUS_CODE = void 0;
/** 服务端响应与推送共用的状态码。 */
exports.WS_STATUS_CODE = Object.freeze({
    /** 服务端完成请求或发送正常推送。 */
    SUCCESS: 200,
    /** 服务端返回错误响应或推送。 */
    SERVER_ERROR: 500,
});
