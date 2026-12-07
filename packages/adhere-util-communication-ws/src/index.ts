/** @fileoverview 将浏览器 WebSocket 封装为 P6 请求应答和推送订阅客户端。 */
import { WS_STATUS_CODE } from './config.js';

const DEFAULT_SERVER_CODE = 'p6_platform_ws_service';
const DEFAULT_CLIENT_CODE = 'p6_platform_ws_console';
const DEFAULT_TIMEOUT_SECONDS = 30;
const MAX_TIMEOUT_MS = 2_147_483_647;
const RESERVED_FIELDS = new Set([
  'body',
  'channelType',
  'clientId',
  'headers',
  'id',
  'origin',
  'path',
  'statusCode',
]);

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
  heartbeat?: WSSendOptions & { interval: number };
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

export type WSErrorCode =
  | 'TIMEOUT'
  | 'CONNECTION_CLOSED'
  | 'DESTROYED'
  | 'SEND_FAILED'
  | 'INVALID_RESPONSE'
  | 'SERVER_ERROR';

interface WSErrorDetails extends ErrorOptions {
  response?: WSResponse;
}

export class WSError extends Error {
  readonly code: WSErrorCode;

  readonly response?: WSResponse;

  /**
   * 创建带稳定错误码的请求错误。
   * @param {WSErrorCode} code 错误码
   * @param {string} message 错误描述
   * @param {WSErrorDetails} [details] 原因及服务端响应
   */
  constructor(code: WSErrorCode, message: string, details?: WSErrorDetails) {
    super(message, details);
    this.name = 'WSError';
    this.code = code;
    this.response = details?.response;
  }
}

/** 区分本地请求准备失败和原生 WebSocket 发送失败，保留公开的 SEND_FAILED 错误码。 */
class RequestPreparationError extends WSError {}

interface PendingRequest {
  path: string;
  frame: string | undefined;
  deadline: number;
  timer: ReturnType<typeof setTimeout>;
  resolve: (response: WSResponse) => void;
  reject: (error: WSError) => void;
}

/**
 * 校验用作 JSON 字段名的通信标识码。
 * @param {string} code 通信标识码
 * @returns {void}
 */
function validateCode(code: string): void {
  if (!code.trim() || RESERVED_FIELDS.has(code)) {
    throw new TypeError(`Invalid WebSocket message code: ${code}`);
  }
}

/**
 * 将配置中的秒数转换为浏览器定时器可接受的毫秒数。
 * @param {number} seconds 超时秒数
 * @returns {number} 超时毫秒数
 */
function timeoutInMs(seconds: number): number {
  const milliseconds = seconds * 1000;
  if (
    !Number.isFinite(milliseconds) ||
    milliseconds <= 0 ||
    milliseconds > MAX_TIMEOUT_MS
  ) {
    throw new RangeError(
      'WebSocket timeOut must be a positive duration within the timer range'
    );
  }
  return milliseconds;
}

/**
 * 生成在 HTTP 和 HTTPS 页面都可用的连接或请求标识。
 * @returns {string} 随机十六进制标识
 */
function createId(): string {
  const words = globalThis.crypto.getRandomValues(new Uint32Array(4));
  return Array.from(words, word => word.toString(16).padStart(8, '0')).join('');
}

/**
 * 编码请求报文，并确认自定义序列化保留协议要求的 body。
 * @param {Record<string, unknown>} request 待发送的完整请求报文。
 * @returns {string} 可发送的 JSON 文本。
 */
function encodeRequest(request: Record<string, unknown>): string {
  return JSON.stringify(
    request,
    /**
     * 校验最外层的 body，保留 JSON 对可选嵌套属性的正常处理。
     * @this {object} 当前属性所属的对象。
     * @param {string} key 当前 JSON 属性名。
     * @param {unknown} value 执行 toJSON 后的属性值。
     * @returns {unknown} 交给序列化器处理的值。
     */
    function keepRequestBody(
      this: object,
      key: string,
      value: unknown
    ): unknown {
      if (
        this === request &&
        key === 'body' &&
        (value === undefined ||
          typeof value === 'function' ||
          typeof value === 'symbol')
      ) {
        throw new TypeError('WebSocket request body must be JSON serializable');
      }

      return value;
    }
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 读取服务端的 JSON 文本帧。
 * @param {string} data 原生消息事件中的 JSON 文本
 * @returns {Record<string, unknown> | undefined} 可识别的消息对象
 */
function readFrame(data: string): Record<string, unknown> | undefined {
  try {
    const frame: unknown = JSON.parse(data);
    if (isRecord(frame)) return frame;
  } catch {
    return undefined;
  }

  return undefined;
}

/**
 * 提取推送和应答共有的字段，保留外层 JSON 解码后的载荷。
 * @param {Record<string, unknown>} frame 服务端报文
 * @param {string} path 业务路径
 * @returns {WSPush | undefined} 应用层消息
 */
function readPayload(
  frame: Record<string, unknown>,
  path: string
): WSPush | undefined {
  const { headers, statusCode, body } = frame;
  if (
    statusCode !== WS_STATUS_CODE.SUCCESS &&
    statusCode !== WS_STATUS_CODE.SERVER_ERROR
  ) {
    return undefined;
  }
  if (!isRecord(headers) || !Object.hasOwn(frame, 'body')) return undefined;
  if (!Object.values(headers).every(value => typeof value === 'string'))
    return undefined;

  return {
    path,
    headers: headers as Record<string, string>,
    statusCode,
    data: body,
  };
}

export default class WS {
  private socket?: WebSocket;

  private readonly options: WSOptions;

  private clientId = '';

  private heartbeat?: WSSendOptions;

  private readonly heartbeatIntervalMs?: number;

  private readonly reconnectIntervalMs?: number;

  private heartbeatTimer?: ReturnType<typeof setTimeout>;

  private reconnectTimer?: ReturnType<typeof setTimeout>;

  private readonly serverCode: string;

  private readonly clientCode: string;

  private readonly origin: string;

  private readonly timeoutMs: number;

  private readonly pending = new Map<string, PendingRequest>();

  private readonly listeners = new Map<string, Map<WSPushListener, symbol>>();

  private destroyed = false;

  /**
   * 创建客户端并开始连接。
   * @param {WSOptions} options 服务端地址、协议标识和生命周期回调
   */
  constructor(options: WSOptions) {
    this.options = options;
    this.serverCode = options.serverCode ?? DEFAULT_SERVER_CODE;
    this.clientCode = options.clientCode ?? DEFAULT_CLIENT_CODE;
    validateCode(this.serverCode);
    validateCode(this.clientCode);

    this.origin = options.origin ?? globalThis.location?.origin ?? '';
    this.timeoutMs = timeoutInMs(options.timeOut ?? DEFAULT_TIMEOUT_SECONDS);
    if (options.heartbeat) {
      const { interval, ...request } = options.heartbeat;
      if (!request.path?.trim())
        throw new TypeError('A heartbeat path is required');
      this.heartbeatIntervalMs = timeoutInMs(interval);
      if (request.timeOut !== undefined) timeoutInMs(request.timeOut);
      this.heartbeat = request;
    }
    if (options.reconnectInterval !== undefined) {
      this.reconnectIntervalMs = timeoutInMs(options.reconnectInterval);
    }
    this.connect();
  }

  private connect(): void {
    this.clientId = createId();
    this.socket = new WebSocket(this.options.serviceUrl);
    this.socket.addEventListener('open', this.handleOpen);
    this.socket.addEventListener('message', this.handleMessage);
    this.socket.addEventListener('close', this.handleClose);
  }

  /**
   * 发送一个请求并等待对应的服务端应答。
   * @template T 响应数据类型
   * @param {WSSendOptions} options 路径、请求头、数据和单次超时
   * @returns {Promise<WSResponse<T>>} 解析后的成功响应
   */
  send<T = unknown>(options: WSSendOptions): Promise<WSResponse<T>> {
    const startedAt = performance.now();
    /** 进入请求准备阶段前发现的连接错误。 */
    const initialError = this.getUnavailableError();
    if (initialError) return Promise.reject(initialError);

    return new Promise((resolve, reject) => {
      try {
        const { path, data = {}, headers, timeOut } = options;
        if (typeof path !== 'string' || !path.trim()) {
          throw new TypeError('A request path is required');
        }

        let duration = this.timeoutMs;
        if (timeOut !== undefined) duration = timeoutInMs(timeOut);

        const id = createId();
        /** 用于发送的 JSON 文本，编码阶段检查必填的 body。 */
        const frame = encodeRequest({
          [this.clientCode]: this.clientCode,
          clientId: this.clientId,
          path,
          id,
          headers: { ContentType: 'application/json', ...headers },
          origin: this.origin,
          body: data,
        });
        /** 自定义序列化可同步关闭连接，入队前重新检查。 */
        const errorAfterEncoding = this.getUnavailableError();
        if (errorAfterEncoding) {
          reject(errorAfterEncoding);
          return;
        }

        const deadline = startedAt + duration;
        const timer = setTimeout(
          () => this.expire(id),
          Math.ceil(deadline - performance.now())
        );
        this.pending.set(id, {
          path,
          frame,
          deadline,
          timer,
          resolve: response => resolve(response as WSResponse<T>),
          reject,
        });
        this.sendPending(id);
      } catch (cause) {
        reject(
          this.getUnavailableError() ??
            new RequestPreparationError(
              'SEND_FAILED',
              'WebSocket request could not be prepared',
              { cause }
            )
        );
      }
    });
  }

  /**
   * 订阅指定路径的服务端推送。
   * @template T 推送数据类型
   * @param {string} path 完整业务路径
   * @param {WSPushListener<T>} listener 推送回调
   * @returns {() => void} 取消本地订阅的函数
   */
  on<T = unknown>(path: string, listener: WSPushListener<T>): () => void {
    const error = this.getUnavailableError();
    if (error && (this.destroyed || this.reconnectIntervalMs === undefined))
      throw error;

    let listeners = this.listeners.get(path);
    if (!listeners) {
      listeners = new Map();
      this.listeners.set(path, listeners);
    }

    const registeredListener = listener as WSPushListener;
    const registration = listeners.get(registeredListener) ?? Symbol();
    listeners.set(registeredListener, registration);

    return () => {
      if (this.listeners.get(path)?.get(registeredListener) === registration) {
        this.remove(path, listener);
      }
    };
  }

  /**
   * 取消同一路径上通过同一个函数注册的推送订阅。
   * @template T 推送数据类型
   * @param {string} path 完整业务路径
   * @param {WSPushListener<T>} listener 注册时使用的回调
   * @returns {void}
   */
  remove<T = unknown>(path: string, listener: WSPushListener<T>): void {
    const listeners = this.listeners.get(path);
    if (!listeners) return;

    listeners.delete(listener as WSPushListener);
    if (!listeners.size) this.listeners.delete(path);
  }

  /**
   * 主动关闭连接、结束请求并清空订阅。
   * @returns {void}
   */
  destroy(): void {
    if (this.destroyed) return;

    this.destroyed = true;
    clearTimeout(this.heartbeatTimer);
    clearTimeout(this.reconnectTimer);
    this.rejectPending(
      new WSError('DESTROYED', 'WebSocket client was destroyed')
    );
    this.listeners.clear();
    if (this.socket && this.socket.readyState < WebSocket.CLOSING)
      this.socket.close();
    this.options.onDestroy?.();
  }

  /**
   * 连接成功后按登记顺序发送排队请求，并触发生命周期回调。
   * @returns {void}
   */
  private handleOpen = (): void => {
    if (this.destroyed || this.socket?.readyState !== WebSocket.OPEN) return;

    for (const id of this.pending.keys()) this.sendPending(id);
    this.scheduleHeartbeat(this.socket);
    this.options.init?.();
  };

  private scheduleHeartbeat(socket: WebSocket): void {
    const request = this.heartbeat;
    if (
      !request ||
      this.destroyed ||
      socket !== this.socket ||
      socket.readyState !== WebSocket.OPEN
    )
      return;

    this.heartbeatTimer = setTimeout(async () => {
      try {
        await this.send(request);
      } catch (error) {
        if (
          this.destroyed ||
          socket !== this.socket ||
          socket.readyState !== WebSocket.OPEN
        )
          return;
        if (error instanceof RequestPreparationError) {
          this.heartbeat = undefined;
          this.options.onHeartbeatError?.(error);
          return;
        }
        const reason = 'Heartbeat failed';
        socket.close(4000, reason);
        // 失联时关闭握手也可能延迟，立即结束本次逻辑连接。
        this.finishClose({ code: 4000, reason, wasClean: false });
        return;
      }
      this.scheduleHeartbeat(socket);
    }, this.heartbeatIntervalMs);
  }

  /**
   * 按通信标识和通道分发服务端消息。
   * @param {MessageEvent<unknown>} event 原生消息事件
   * @returns {void}
   */
  private handleMessage = (event: MessageEvent<unknown>): void => {
    const text = event.data;
    if (this.destroyed || typeof text !== 'string') return;

    const frame = readFrame(text);
    if (
      !frame ||
      !Object.hasOwn(frame, this.serverCode) ||
      frame[this.serverCode] !== this.serverCode
    ) {
      return;
    }

    const { channelType, path } = frame;
    if (typeof path !== 'string') return;

    if (channelType === 'response') this.handleResponse(frame, path);
    if (channelType === 'sse') this.publish(frame, path, text);
  };

  /**
   * 处理浏览器报告的连接关闭，释放本次连接的资源。
   * @param {CloseEvent} event 原生关闭事件
   * @returns {void}
   */
  private handleClose = ({ code, reason, wasClean }: CloseEvent): void => {
    this.finishClose({ code, reason, wasClean });
  };

  private finishClose(info: WSCloseInfo): void {
    this.socket?.removeEventListener('open', this.handleOpen);
    this.socket?.removeEventListener('message', this.handleMessage);
    this.socket?.removeEventListener('close', this.handleClose);
    this.socket = undefined;
    clearTimeout(this.heartbeatTimer);
    this.rejectPending(
      new WSError('CONNECTION_CLOSED', 'WebSocket connection is closed', {
        cause: info,
      })
    );
    if (!this.destroyed && this.reconnectIntervalMs !== undefined) {
      this.scheduleReconnect();
    } else {
      this.listeners.clear();
    }
    this.options.onClose?.(info);
  }

  private scheduleReconnect(): void {
    this.reconnectTimer = setTimeout(() => {
      try {
        this.connect();
      } catch {
        this.scheduleReconnect();
      }
    }, this.reconnectIntervalMs);
  }

  /**
   * 匹配并结算单个请求，忽略其他连接和已结算请求的应答。
   * @param {Record<string, unknown>} frame 服务端响应报文
   * @param {string} path 响应路径
   * @returns {void}
   */
  private handleResponse(frame: Record<string, unknown>, path: string): void {
    const { id, clientId } = frame;
    if (typeof id !== 'string' || clientId !== this.clientId) return;

    const request = this.pending.get(id);
    if (!request || request.path !== path || request.frame !== undefined)
      return;
    if (performance.now() >= request.deadline) {
      this.expire(id);
      return;
    }

    this.takePending(id);
    const payload = readPayload(frame, path);
    if (!payload) {
      request.reject(
        new WSError('INVALID_RESPONSE', 'WebSocket response is malformed')
      );
      return;
    }

    const response = { ...payload, id, clientId };
    if (response.statusCode === WS_STATUS_CODE.SERVER_ERROR) {
      request.reject(
        new WSError(
          'SERVER_ERROR',
          `WebSocket server returned status ${response.statusCode}`,
          {
            response,
          }
        )
      );
      return;
    }
    request.resolve(response);
  }

  /**
   * 将有效推送分发给当前路径的监听回调。
   * @param {Record<string, unknown>} frame 服务端推送报文
   * @param {string} path 推送路径
   * @param {string} text 原始 JSON 文本，可为后续监听器独立解码。
   * @returns {void}
   */
  private publish(
    frame: Record<string, unknown>,
    path: string,
    text: string
  ): void {
    const listeners = this.listeners.get(path);
    if (!listeners) return;

    const registrations = Array.from(listeners);
    for (const [index, [listener, registration]] of registrations.entries()) {
      if (this.destroyed) return;
      if (listeners.get(listener) !== registration) continue;

      const payload = readPayload(index === 0 ? frame : JSON.parse(text), path);
      if (!payload) return;
      try {
        listener(payload);
      } catch (error) {
        queueMicrotask(() => {
          throw error;
        });
      }
    }
  }

  /**
   * 检查连接是否还能接收请求，允许请求在握手期间排队。
   * @returns {WSError | undefined} 主动销毁或连接关闭对应的错误。
   */
  private getUnavailableError(): WSError | undefined {
    if (this.destroyed) {
      return new WSError('DESTROYED', 'WebSocket client was destroyed');
    }
    if (!this.socket || this.socket.readyState >= WebSocket.CLOSING) {
      return new WSError('CONNECTION_CLOSED', 'WebSocket connection is closed');
    }
    return undefined;
  }

  /**
   * 发送已经排队、仍在有效期内的请求。
   * @param {string} id 请求标识
   * @returns {void}
   */
  private sendPending(id: string): void {
    const request = this.pending.get(id);
    if (
      !request ||
      request.frame === undefined ||
      this.socket?.readyState !== WebSocket.OPEN
    )
      return;

    if (performance.now() >= request.deadline) {
      this.expire(id);
      return;
    }

    try {
      this.socket.send(request.frame);
      request.frame = undefined;
    } catch (cause) {
      this.takePending(id)?.reject(
        new WSError('SEND_FAILED', 'WebSocket send failed', { cause })
      );
    }
  }

  /**
   * 结束超时请求并回收其定时器。
   * @param {string} id 请求标识
   * @returns {void}
   */
  private expire(id: string): void {
    this.takePending(id)?.reject(
      new WSError('TIMEOUT', 'WebSocket request timed out')
    );
  }

  /**
   * 移出待处理请求并取消其超时定时器。
   * @param {string} id 请求标识
   * @returns {PendingRequest | undefined} 被移出的请求
   */
  private takePending(id: string): PendingRequest | undefined {
    const request = this.pending.get(id);
    if (request) {
      this.pending.delete(id);
      clearTimeout(request.timer);
    }
    return request;
  }

  /**
   * 结束本次连接上的全部未完成请求。
   * @param {WSError} error 请求结束的原因
   * @returns {void}
   */
  private rejectPending(error: WSError): void {
    for (const id of this.pending.keys()) this.takePending(id)?.reject(error);
  }
}
