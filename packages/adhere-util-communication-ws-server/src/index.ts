/** @fileoverview 管理 Node.js WebSocket 连接、P6 路由、消息推送和服务端资源。 */
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { type IncomingMessage, type Server, createServer } from 'node:http';
import type { Server as SecureServer } from 'node:https';
import { WebSocket, WebSocketServer } from 'ws';

import { WSServerError } from './error.js';
import { validateOptions } from './options.js';
import { decode, encode, nonempty } from './protocol.js';
import type { WSPush, WSReply, WSRequest } from './protocol.js';
import { mount } from './upgrade.js';

export { WSServerError, type WSServerErrorCode } from './error.js';
export type { WSPush, WSReply, WSRequest } from './protocol.js';

/** 单条连接在查询或回调时的快照，修改快照不会改变服务端记录。 */
export interface WSClient {
  /** 服务端在握手成功后分配的唯一标识。重连产生新值，旧标识随连接关闭失效。 */
  connectionId: string;
  /** 最近一次有效请求声明的客户端标识。首次请求前为 undefined，不能作为身份凭证。 */
  clientId?: string;
}

/**
 * 按业务路径处理单个请求。同一连接上的请求可并发执行，响应按完成顺序发送。
 * @param {WSRequest} request 已通过 P6 结构校验的业务请求。
 * @returns {WSReply | Promise<WSReply>} 同步或异步应答。抛错或拒绝时由服务端生成 500 应答。
 */
export type WSHandler = (request: WSRequest) => WSReply | Promise<WSReply>;

/** 启动配置。传入 port 时由本实例监听和释放端口，传入 server 时由宿主管理 HTTP(S) 服务。 */
export type WSServerOptions = (
  | {
      /** 独立监听端口。传 0 时由系统分配，可在 ready 完成后通过 address() 查询。 */
      port: number;
      /** 独立监听地址，省略时遵循 Node.js 的默认绑定规则。 */
      host?: string;
      /** 独立监听时不能同时提供宿主服务。 */
      server?: never;
    }
  | {
      /** 接收升级请求的 HTTP(S) 服务，宿主负责启动、处理监听错误和关闭。 */
      server: Server | SecureServer;
      /** 挂载模式复用宿主端口。 */
      port?: never;
      /** 挂载模式复用宿主监听地址。 */
      host?: never;
    }
) & {
  /** WebSocket 握手路径，以 / 开头，匹配时忽略查询参数。省略时接收未被同一宿主上其他实例精确匹配的路径。 */
  path?: string;
  /** 单条入站消息的字节上限，范围为 1 至 2147483647。默认 1 MiB。 */
  maxPayload?: number;
  /** 单连接已缓冲字节数与待发文本字节数之和的上限。省略时不限制。 */
  maxBufferedAmount?: number;
  /** 超限时默认关闭连接。drop 仅丢弃本次推送，业务应答超限始终关闭连接。 */
  overflowPolicy?: 'close' | 'drop';
  /** 单次业务处理超时毫秒数，省略时不设置定时器。 */
  requestTimeoutMs?: number;
  /** 单连接同时执行的业务处理器上限，默认不限制。 */
  maxPendingRequestsPerConnection?: number;
  /** 实例内同时执行的业务处理器上限，默认不限制。 */
  maxPendingRequests?: number;
  /** 销毁时等待关闭握手的毫秒数，范围 0 至 30000，默认 3000，传 0 立即终止。 */
  shutdownTimeoutMs?: number;
  /** 应答和推送使用的通信标识，默认 p6_platform_ws_service。 */
  serverCode?: string;
  /** 请求必须携带的通信标识，默认 p6_platform_ws_console。 */
  clientCode?: string;
  /** 自动应答客户端发起的 P6 心跳。省略时可用 route() 自定义处理。 */
  heartbeat?: {
    /** 保留的业务路径，匹配时返回状态码 200 和 { pong: true }。 */
    path: string;
  };
  /**
   * 连接登记后触发，此时可按 connectionId 推送，无需等待客户端请求。
   * @param {WSClient} client 新连接快照。
   * @param {IncomingMessage} handshake 完成升级的 HTTP 请求。
   * @returns {void}
   */
  onConnect?: (client: WSClient, handshake: IncomingMessage) => void;
  /**
   * 连接移出在线列表后触发。
   * @param {WSClient} client 断开时的快照。
   * @param {number} code 底层 WebSocket 报告的关闭码。
   * @param {string} reason 对端提供的关闭原因，可能为空。
   * @returns {void}
   */
  onClose?: (client: WSClient, code: number, reason: string) => void;
  /**
   * 接收监听、连接、协议、业务处理和生命周期回调中的错误。回调抛出的错误和异步拒绝会被隔离，不会递归上报。
   * @param {WSServerError} error 带稳定错误码的服务端异常。
   * @param {WSClient} [client] 关联连接的快照，服务级错误不携带此参数。
   * @returns {void}
   */
  onError?: (error: WSServerError, client?: WSClient) => void;
};

/** 内部连接记录。对外仅暴露 client 的副本，避免业务代码修改连接索引。 */
interface Connection {
  /** 当前握手建立的底层连接。 */
  socket: WebSocket;
  /** 随有效请求更新 clientId 的连接元数据。 */
  client: WSClient;
  /** 当前连接中还未完成的业务请求，在连接关闭时统一发出中止信号。 */
  pending: Set<AbortController>;
}

/** 独立监听或挂载到现有 HTTP(S) 服务的 P6 服务端。 */
export class WSServer {
  /** 处理升级请求的服务，只有独立模式拥有其关闭权。 */
  private readonly http: Server | SecureServer;
  /** 以 noServer 模式执行升级，跟踪所属连接并通知关闭完成。 */
  private readonly transport: WebSocketServer;
  /** 只移除当前实例的升级路径。 */
  private readonly unmount: () => void;
  /** 业务路径到处理器的精确映射，不含自动心跳路径。 */
  private readonly routes = new Map<string, WSHandler>();
  /** 以 connectionId 索引的连接，关闭事件触发后移除。 */
  private readonly connections = new Map<string, Connection>();
  /** 包含已取消但业务尚未退出的任务，避免超时后绕过并发上限。 */
  private pendingCount = 0;
  /** 已校验的出站通信标识。 */
  private readonly serverCode: string;
  /** 已校验的入站通信标识。 */
  private readonly clientCode: string;
  /** 启用自动应答时保留的心跳路径。 */
  private readonly heartbeatPath?: string;
  /** 构造时浅拷贝的配置，保留宿主服务和回调引用。 */
  private readonly options: WSServerOptions;
  /** 首次销毁时创建的共享任务，存在时禁止注册路由和发送新消息。 */
  private shutdown?: Promise<void>;

  /** 独立启动时在监听成功后完成，监听失败时拒绝。挂载时仅表示已注册升级监听器。 */
  readonly ready: Promise<void>;

  /**
   * 校验配置并立即启动监听或挂载升级处理器。异步监听结果通过 ready 获取。
   * @param {WSServerOptions} options 启动方式、协议参数和生命周期回调。
   * @throws {WSServerError} 配置无效或同一宿主重复注册握手路径。
   */
  constructor(options: WSServerOptions) {
    options = { ...options };
    validateOptions(options);
    this.options = options;
    this.clientCode = options.clientCode ?? 'p6_platform_ws_console';
    this.serverCode = options.serverCode ?? 'p6_platform_ws_service';
    this.heartbeatPath = options.heartbeat?.path;

    this.http =
      options.server ??
      createServer((_req, res) => {
        res.writeHead(426, { Connection: 'close', Upgrade: 'websocket' }).end();
      });
    this.transport = new WebSocketServer({
      noServer: true,
      path: options.path,
      maxPayload: options.maxPayload ?? 1024 * 1024,
    });
    this.unmount = mount(this.http, options.path, (request, socket, head) => {
      this.transport.handleUpgrade(request, socket, head, (ws) => this.connect(ws, request));
    });
    if (options.server) {
      this.ready = Promise.resolve();
    } else {
      this.http.on('error', this.reportServerError);
      this.http.listen(options.port, options.host);
      this.ready = once(this.http, 'listening').then(() => {});
      // 允许只通过 onError 处理监听失败，await ready 仍会收到异常。
      void this.ready.catch(() => {});
    }
  }

  /**
   * 查询底层 HTTP(S) 服务当前的监听地址。
   * @returns {import('node:net').AddressInfo | string | null} TCP 地址信息、管道名称或未监听时的 null。
   */
  address() {
    return this.http.address();
  }

  /**
   * 转发独立 HTTP 服务的错误，保留同一函数引用供销毁时解绑。
   * @param {Error} error 底层服务错误。
   * @returns {void}
   */
  private reportServerError = (error: Error) =>
    this.report(WSServerError.from('LISTEN_FAILED', error));

  /**
   * 统一错误类型并向业务层传递连接快照。
   * @param {WSServerError} error 已分类的异常。
   * @param {WSClient} [client] 发生异常的连接。
   * @returns {void}
   */
  private report(error: WSServerError, client?: WSClient): void {
    try {
      // 错误回调可异步写日志，但不能阻塞应答，也不能将异常再次交给自身。
      void Promise.resolve(this.options.onError?.(error, client && { ...client })).catch(() => {});
    } catch {
      // 同步抛错与异步拒绝采用相同的隔离策略。
    }
  }

  /**
   * 登记新连接并绑定消息、错误和关闭事件，再通知业务层。
   * @param {WebSocket} socket 完成握手的连接。
   * @param {IncomingMessage} request 发起升级的 HTTP 请求。
   * @returns {void}
   */
  private connect(socket: WebSocket, request: IncomingMessage): void {
    const connectionId = randomUUID();
    const client: WSClient = { connectionId };
    const pending = new Set<AbortController>();
    this.connections.set(connectionId, { socket, client, pending });
    socket.on('error', (error) => this.report(WSServerError.from('SOCKET_ERROR', error), client));
    socket.on('message', (raw, binary) => {
      if (binary) {
        this.report(new WSServerError('INVALID_REQUEST', 'Expected a P6 text frame'), client);
        return;
      }
      this.receive(client, raw.toString()).catch((error) =>
        this.report(WSServerError.from('INVALID_REQUEST', error), client),
      );
    });
    socket.once('close', (code, reason) => {
      this.connections.delete(connectionId);
      for (const controller of pending) controller.abort();
      this.notify(client, () => this.options.onClose?.({ ...client }, code, reason.toString()));
    });
    this.notify(client, () => this.options.onConnect?.({ ...client }, request));
  }

  /**
   * 捕获连接或关闭回调的同步异常及异步拒绝。连接事件处理无需等待回调完成。
   * @param {WSClient} client 回调所属连接。
   * @param {Function} callback 待执行的生命周期回调。
   * @returns {Promise<void>} 回调完成或异常已上报时结束。
   */
  private async notify(client: WSClient, callback: () => void): Promise<void> {
    try {
      await callback();
    } catch (error) {
      this.report(WSServerError.from('CALLBACK_FAILED', error), client);
    }
  }

  /**
   * 注册精确匹配的业务路由。先移除同名路由才能更换处理器。
   * @param {string} path 非空白业务路径，按原字符串匹配。
   * @param {WSHandler} handler 同步或异步请求处理器。
   * @returns {void}
   * @throws {WSServerError} 路由无效、重复注册、与自动心跳路径冲突或服务端已开始销毁。
   */
  route(path: string, handler: WSHandler): void {
    if (this.shutdown) throw new WSServerError('SERVER_DESTROYED', 'Server destroyed');
    if (!nonempty(path) || typeof handler !== 'function')
      throw new WSServerError('INVALID_ROUTE', 'Invalid route');
    if (path === this.heartbeatPath || this.routes.has(path))
      throw new WSServerError('ROUTE_DUPLICATE', 'Duplicate route: ' + path);
    this.routes.set(path, handler);
  }

  /**
   * 移除业务路由，不影响已开始执行的请求或自动心跳应答。
   * @param {string} path 注册时使用的完整业务路径。
   * @returns {boolean} 找到并删除对应处理器时返回 true。
   */
  remove(path: string): boolean {
    return this.routes.delete(path);
  }

  /**
   * 处理单条 P6 请求。无效报文由消息监听器上报，不发送无法关联的应答。
   * 未知路由、处理器异常和编码失败均返回 500，内部异常详情仅交给 onError。
   * @param {WSClient} client 当前连接的内部元数据。
   * @param {string} text 收到的 JSON 文本。
   * @returns {Promise<void>} 应答提交发送或连接失效后完成，不等待对端确认。
   * @throws {SyntaxError} JSON 解析失败时拒绝。
   * @throws {TypeError} 请求结构或客户端标识无效时拒绝。
   */
  private async receive(client: WSClient, text: string): Promise<void> {
    const entry = this.active(client.connectionId);
    if (!entry) return;
    const request = decode(text, this.clientCode, client.connectionId);
    // 业务处理器可能修改请求，提前保存应答关联字段。
    const { id, clientId, path, connectionId } = request;
    client.clientId = clientId;
    const handler = this.routes.get(path);
    let message: string;
    try {
      let reply: WSReply;
      if (path === this.heartbeatPath) reply = { data: { pong: true } };
      else if (handler) reply = await this.runHandler(entry, handler, request);
      else throw new WSServerError('ROUTE_NOT_FOUND', 'Unknown route: ' + path);
      message = encode(this.serverCode, path, reply, { id, clientId });
    } catch (error) {
      if (!this.active(connectionId)) return;
      const failure = WSServerError.from('HANDLER_FAILED', error);
      const description =
        failure.code === 'ROUTE_NOT_FOUND'
          ? 'Unknown route'
          : failure.code === 'REQUEST_LIMIT'
          ? 'Server busy'
          : failure.code === 'REQUEST_TIMEOUT'
          ? 'Request timed out'
          : 'Internal server error';
      message = encode(
        this.serverCode,
        path,
        {
          statusCode: 500,
          data: { message: description },
        },
        { id, clientId },
      );
      this.report(failure, client);
    }
    // 异步处理期间连接可能已关闭或重建，发送时重新检查原连接的状态。
    this.send(connectionId, message, true);
  }

  /**
   * 给业务请求绑定独立的取消信号。即使处理器忽略信号，超时后也不再等待其结果。
   * @param {Connection} entry 请求所属连接。
   * @param {WSHandler} handler 已匹配的业务处理器。
   * @param {Omit<WSRequest, 'signal'>} request 解码后的请求。
   * @returns {Promise<WSReply>} 首次完成的业务结果，超时或断开时拒绝。
   */
  private async runHandler(
    entry: Connection,
    handler: WSHandler,
    request: Omit<WSRequest, 'signal'>,
  ): Promise<WSReply> {
    const { maxPendingRequests, maxPendingRequestsPerConnection, requestTimeoutMs } = this.options;
    if (
      (maxPendingRequests !== undefined && this.pendingCount >= maxPendingRequests) ||
      (maxPendingRequestsPerConnection !== undefined &&
        entry.pending.size >= maxPendingRequestsPerConnection)
    ) {
      throw new WSServerError('REQUEST_LIMIT', 'Too many pending requests');
    }
    const controller = new AbortController();
    const { signal } = controller;
    const deadline =
      requestTimeoutMs === undefined ? Infinity : performance.now() + requestTimeoutMs;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const expire = () =>
      controller.abort(new WSServerError('REQUEST_TIMEOUT', 'Request timed out'));
    // 定时器可能稍早触发，按单调时钟计算剩余时间。
    const checkTimeout = () => {
      const remaining = deadline - performance.now();
      if (remaining <= 0) expire();
      else timer = setTimeout(checkTimeout, Math.ceil(remaining));
    };
    let rejectAbort!: (reason: unknown) => void;
    const cancelled = new Promise<never>((_, reject) => {
      rejectAbort = reject;
    });
    const onAbort = () => rejectAbort(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
    try {
      if (requestTimeoutMs !== undefined) timer = setTimeout(checkTimeout, requestTimeoutMs);
      const task = this.execute(entry, handler, request, controller);
      // 检查成功和失败两条路径。同步工作可能阻塞定时器，越过截止时间后统一按超时处理。
      const checkDeadline = () => {
        if (performance.now() >= deadline) expire();
        signal.throwIfAborted();
      };
      let result: WSReply;
      try {
        result = await Promise.race([cancelled, task]);
      } catch (error) {
        checkDeadline();
        throw error;
      }
      checkDeadline();
      return result;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
    }
  }

  /**
   * 只在业务处理器实际退出时归还并发名额，超时和断开无法强制停止忽略信号的任务。
   * @param {Connection} entry 连接记录。
   * @param {WSHandler} handler 路由处理器。
   * @param {Omit<WSRequest, 'signal'>} request 解码后的请求。
   * @param {AbortController} controller 当前请求对应的控制器。
   * @returns {Promise<WSReply>} 业务处理器的原始结果。
   */
  private async execute(
    entry: Connection,
    handler: WSHandler,
    request: Omit<WSRequest, 'signal'>,
    controller: AbortController,
  ): Promise<WSReply> {
    entry.pending.add(controller);
    this.pendingCount++;
    try {
      return await handler({ ...request, signal: controller.signal });
    } finally {
      entry.pending.delete(controller);
      this.pendingCount--;
    }
  }

  /**
   * 筛选仍可发送消息的连接，排除关闭握手中的连接。
   * @param {string} connectionId 服务端分配的连接标识。
   * @returns {Connection | undefined} 可用连接，服务端销毁中或连接不可用时返回 undefined。
   */
  private active(connectionId: string): Connection | undefined {
    const entry = this.connections.get(connectionId);
    if (!this.shutdown && entry?.socket.readyState === WebSocket.OPEN) return entry;
  }

  /**
   * 向活动连接提交已编码的文本帧，异步写入失败时通知 onError。
   * @param {string} connectionId 服务端分配的连接标识。
   * @param {string} text 已编码的应答或推送。
   * @param {boolean} [response=false] 业务应答超限时关闭连接，避免客户端一直等待。
   * @returns {boolean} 已调用底层发送方法时返回 true，连接不可用时返回 false。
   */
  private send(connectionId: string, text: string, response = false): boolean {
    const entry = this.active(connectionId);
    if (!entry) return false;
    const limit = this.options.maxBufferedAmount;
    if (limit !== undefined && entry.socket.bufferedAmount + Buffer.byteLength(text) > limit) {
      if (response || this.options.overflowPolicy !== 'drop') {
        entry.socket.close(1013, 'Send buffer limit exceeded');
      }
      this.report(new WSServerError('BUFFER_OVERFLOW', 'Send buffer limit exceeded'), entry.client);
      return false;
    }
    try {
      entry.socket.send(text, (error) => {
        if (error) this.report(WSServerError.from('SEND_FAILED', error), entry.client);
      });
      return true;
    } catch (error) {
      this.report(WSServerError.from('SEND_FAILED', error), entry.client);
      return false;
    }
  }

  /**
   * 列出调用时仍处于 OPEN 状态的连接。尚未发送请求的连接也会列出。
   * @returns {WSClient[]} 在线连接快照数组。服务端开始销毁后返回空数组。
   */
  getClients(): WSClient[] {
    const clients: WSClient[] = [];
    for (const [id, entry] of this.connections) {
      if (this.active(id)) clients.push({ ...entry.client });
    }
    return clients;
  }

  /**
   * 向指定连接推送一条消息。先编码再查询连接，目标离线时也会校验消息。
   * @param {string} connectionId 服务端分配的连接标识。
   * @param {WSPush} message 包含业务路径和数据的推送内容。
   * @returns {boolean} true 表示已提交发送，不保证客户端已收到。连接不可用或发送超限时返回 false。
   * @throws {WSServerError} 消息字段无效或数据无法编码为 JSON。
   */
  push(connectionId: string, message: WSPush): boolean {
    return this.send(connectionId, encode(this.serverCode, message.path, message));
  }

  /**
   * 将同一条消息编码一次并发给所有活动连接。客户端订阅只影响本地分发。
   * @param {WSPush} message 所有在线客户端均可接收的推送内容。
   * @returns {number} 已提交发送的连接数，不统计送达确认。
   * @throws {WSServerError} 消息字段无效或数据无法编码为 JSON。
   */
  broadcast(message: WSPush): number {
    const text = encode(this.serverCode, message.path, message);
    let count = 0;
    for (const id of this.connections.keys()) {
      if (this.send(id, text)) count++;
    }
    return count;
  }

  /**
   * 对单条活动连接发起关闭握手。实际断开时触发 onClose。
   * @param {string} connectionId 服务端分配的连接标识。
   * @param {number} [code=1000] WebSocket 关闭码，业务自定义码可使用 4000 至 4999。
   * @param {string} [reason=""] 关闭原因，按 UTF-8 编码后最多 123 字节。
   * @returns {boolean} 已发起握手时返回 true，连接不可用时返回 false。
   * @throws {RangeError} 目标连接可用，但关闭码无效或原因过长。
   */
  close(connectionId: string, code = 1000, reason = ''): boolean {
    const entry = this.active(connectionId);
    if (!entry) return false;
    // ws 在校验参数前就会切换到 CLOSING，先检查以免无效调用卡住连接。
    const validCode =
      (code >= 1000 && code <= 1014 && ![1004, 1005, 1006].includes(code)) ||
      (code >= 3000 && code <= 4999);
    if (!Number.isInteger(code) || !validCode || Buffer.byteLength(reason) > 123) {
      throw new RangeError('Invalid WebSocket close code or reason');
    }
    entry.socket.close(code, reason);
    return true;
  }

  /**
   * 停止接收新连接，清空路由并向本实例的连接发起关闭握手，超时后强制终止。仅独立模式释放 HTTP 端口。
   * 已启动的业务处理器仍可能继续执行，其返回值不会再发送。
   * @returns {Promise<void>} 资源释放完成时兑现，重复调用返回同一个 Promise。
   */
  destroy(): Promise<void> {
    return (this.shutdown ??= this.stop());
  }

  /**
   * 解绑升级监听器并等待底层连接关闭。独立模式需等启动结果确定后再释放端口，
   * 以处理构造后立即销毁及端口占用导致启动失败的情况。
   * @returns {Promise<void>} 本实例的 WebSocket 服务及自建 HTTP 服务均已关闭时完成。
   */
  private async stop(): Promise<void> {
    this.unmount();
    this.routes.clear();
    const closed = new Promise<void>((resolve) => this.transport.close(() => resolve()));
    const timeout = this.options.shutdownTimeoutMs ?? 3000;
    const terminate = () => {
      for (const { socket } of this.connections.values()) socket.terminate();
    };
    // 先完成 shutdown 赋值，再触发业务层的同步 abort 监听，避免重入销毁。
    await Promise.resolve();
    for (const { socket, pending } of this.connections.values()) {
      if (timeout > 0) socket.close(1001, 'Server shutting down');
      for (const controller of pending) controller.abort();
    }
    if (timeout === 0) terminate();
    else if (this.connections.size) {
      const timer = setTimeout(terminate, timeout);
      void closed.then(() => clearTimeout(timer));
    }
    if (!this.options.server) {
      await this.ready.catch(() => {});
      if (this.http.listening) {
        await new Promise<void>((resolve) => {
          this.http.close(() => resolve());
          this.http.closeAllConnections();
        });
      }
      this.http.off('error', this.reportServerError);
    }
    await closed;
  }
}

export default WSServer;
