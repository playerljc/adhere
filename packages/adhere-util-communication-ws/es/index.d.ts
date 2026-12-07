/** @fileoverview 将浏览器 WebSocket 封装为 P6 请求应答和推送订阅客户端。 */
import { WS_STATUS_CODE } from './config.js';
export interface WSCloseInfo {
    code: number;
    reason: string;
    wasClean: boolean;
}
export interface WSOptions {
    serviceUrl: string;
    serverCode?: string;
    clientCode?: string;
    origin?: string;
    /** 默认请求超时，单位为秒。 */
    timeOut?: number;
    /** 周期性发送的 P6 请求。interval 和 timeOut 的单位均为秒。 */
    heartbeat?: WSSendOptions & {
        interval: number;
    };
    /** 心跳请求无法在本地准备时触发一次，该实例停止探测。 */
    onHeartbeatError?: (error: WSError) => void;
    /** 意外断开后再次连接的间隔，单位为秒。省略时不重连。 */
    reconnectInterval?: number;
    init?: () => void;
    onClose?: (info: WSCloseInfo) => void;
    onDestroy?: () => void;
}
export interface WSSendOptions {
    path: string;
    headers?: Record<string, string>;
    data?: object;
    /** 本次请求超时，单位为秒。 */
    timeOut?: number;
}
/** 从协议配置派生的响应状态码类型。 */
type WSStatusCode = (typeof WS_STATUS_CODE)[keyof typeof WS_STATUS_CODE];
export interface WSPush<T = unknown> {
    path: string;
    headers: Record<string, string>;
    /** 服务端报文声明的状态码。 */
    statusCode: WSStatusCode;
    data: T;
}
export interface WSResponse<T = unknown> extends WSPush<T> {
    id: string;
    clientId: string;
}
export type WSPushListener<T = unknown> = (message: WSPush<T>) => void;
export type WSErrorCode = 'TIMEOUT' | 'CONNECTION_CLOSED' | 'DESTROYED' | 'SEND_FAILED' | 'INVALID_RESPONSE' | 'SERVER_ERROR';
interface WSErrorDetails extends ErrorOptions {
    response?: WSResponse;
}
export declare class WSError extends Error {
    readonly code: WSErrorCode;
    readonly response?: WSResponse;
    /**
     * 创建带稳定错误码的请求错误。
     * @param {WSErrorCode} code 错误码
     * @param {string} message 错误描述
     * @param {WSErrorDetails} [details] 原因及服务端响应
     */
    constructor(code: WSErrorCode, message: string, details?: WSErrorDetails);
}
export default class WS {
    private socket?;
    private readonly options;
    private clientId;
    private heartbeat?;
    private readonly heartbeatIntervalMs?;
    private readonly reconnectIntervalMs?;
    private heartbeatTimer?;
    private reconnectTimer?;
    private readonly serverCode;
    private readonly clientCode;
    private readonly origin;
    private readonly timeoutMs;
    private readonly pending;
    private readonly listeners;
    private destroyed;
    /**
     * 创建客户端并开始连接。
     * @param {WSOptions} options 服务端地址、协议标识和生命周期回调
     */
    constructor(options: WSOptions);
    private connect;
    /**
     * 发送一个请求并等待对应的服务端应答。
     * @template T 响应数据类型
     * @param {WSSendOptions} options 路径、请求头、数据和单次超时
     * @returns {Promise<WSResponse<T>>} 解析后的成功响应
     */
    send<T = unknown>(options: WSSendOptions): Promise<WSResponse<T>>;
    /**
     * 订阅指定路径的服务端推送。
     * @template T 推送数据类型
     * @param {string} path 完整业务路径
     * @param {WSPushListener<T>} listener 推送回调
     * @returns {() => void} 取消本地订阅的函数
     */
    on<T = unknown>(path: string, listener: WSPushListener<T>): () => void;
    /**
     * 取消同一路径上通过同一个函数注册的推送订阅。
     * @template T 推送数据类型
     * @param {string} path 完整业务路径
     * @param {WSPushListener<T>} listener 注册时使用的回调
     * @returns {void}
     */
    remove<T = unknown>(path: string, listener: WSPushListener<T>): void;
    /**
     * 主动关闭连接、结束请求并清空订阅。
     * @returns {void}
     */
    destroy(): void;
    /**
     * 连接成功后按登记顺序发送排队请求，并触发生命周期回调。
     * @returns {void}
     */
    private handleOpen;
    private scheduleHeartbeat;
    /**
     * 按通信标识和通道分发服务端消息。
     * @param {MessageEvent<unknown>} event 原生消息事件
     * @returns {void}
     */
    private handleMessage;
    /**
     * 处理浏览器报告的连接关闭，释放本次连接的资源。
     * @param {CloseEvent} event 原生关闭事件
     * @returns {void}
     */
    private handleClose;
    private finishClose;
    private scheduleReconnect;
    /**
     * 匹配并结算单个请求，忽略其他连接和已结算请求的应答。
     * @param {Record<string, unknown>} frame 服务端响应报文
     * @param {string} path 响应路径
     * @returns {void}
     */
    private handleResponse;
    /**
     * 将有效推送分发给当前路径的监听回调。
     * @param {Record<string, unknown>} frame 服务端推送报文
     * @param {string} path 推送路径
     * @param {string} text 原始 JSON 文本，可为后续监听器独立解码。
     * @returns {void}
     */
    private publish;
    /**
     * 检查连接是否还能接收请求，允许请求在握手期间排队。
     * @returns {WSError | undefined} 主动销毁或连接关闭对应的错误。
     */
    private getUnavailableError;
    /**
     * 发送已经排队、仍在有效期内的请求。
     * @param {string} id 请求标识
     * @returns {void}
     */
    private sendPending;
    /**
     * 结束超时请求并回收其定时器。
     * @param {string} id 请求标识
     * @returns {void}
     */
    private expire;
    /**
     * 移出待处理请求并取消其超时定时器。
     * @param {string} id 请求标识
     * @returns {PendingRequest | undefined} 被移出的请求
     */
    private takePending;
    /**
     * 结束本次连接上的全部未完成请求。
     * @param {WSError} error 请求结束的原因
     * @returns {void}
     */
    private rejectPending;
}
export {};
