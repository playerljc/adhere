"use strict";
/** @fileoverview 定义服务端本地错误码。P6 报文仍使用 200 和 500。 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.WSServerError = void 0;
/** 业务日志可通过 cause 获取原始异常，服务端不会把异常详情写入应答。 */
class WSServerError extends Error {
    /** 供调用方识别错误类别的稳定标识。 */
    code;
    /**
     * 创建带分类的服务端异常。
     * @param {WSServerErrorCode} code 错误类别。
     * @param {string} message 本地诊断信息。
     * @param {ErrorOptions} [options] 可选的原始异常。
     */
    constructor(code, message, options) {
        super(message, options);
        this.name = 'WSServerError';
        this.code = code;
    }
    /**
     * 保留已分类的错误，为底层异常和业务抛出的任意值补充上下文。
     * @param {WSServerErrorCode} code 未分类时使用的错误码。
     * @param {unknown} cause 捕获到的异常。
     * @returns {WSServerError} 可直接交给错误回调的异常。
     */
    static from(code, cause) {
        if (cause instanceof WSServerError)
            return cause;
        const message = cause instanceof Error ? cause.message : typeof cause === 'string' ? cause : code;
        return new WSServerError(code, message, { cause });
    }
}
exports.WSServerError = WSServerError;
