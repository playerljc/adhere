"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WSServer = exports.WSServerError = void 0;
/** @fileoverview 管理 Node.js WebSocket 连接、P6 路由、消息推送和服务端资源。 */
const node_crypto_1 = require("node:crypto");
const node_events_1 = require("node:events");
const node_http_1 = require("node:http");
const ws_1 = require("ws");
const error_js_1 = require("./error.js");
const options_js_1 = require("./options.js");
const protocol_js_1 = require("./protocol.js");
const upgrade_js_1 = require("./upgrade.js");
var error_js_2 = require("./error.js");
Object.defineProperty(exports, "WSServerError", { enumerable: true, get: function () { return error_js_2.WSServerError; } });
/** 独立监听或挂载到现有 HTTP(S) 服务的 P6 服务端。 */
class WSServer {
    /** 处理升级请求的服务，只有独立模式拥有其关闭权。 */
    http;
    /** 以 noServer 模式执行升级，跟踪所属连接并通知关闭完成。 */
    transport;
    /** 只移除当前实例的升级路径。 */
    unmount;
    /** 业务路径到处理器的精确映射，不含自动心跳路径。 */
    routes = new Map();
    /** 以 connectionId 索引的连接，关闭事件触发后移除。 */
    connections = new Map();
    /** 包含已取消但业务尚未退出的任务，避免超时后绕过并发上限。 */
    pendingCount = 0;
    /** 已校验的出站通信标识。 */
    serverCode;
    /** 已校验的入站通信标识。 */
    clientCode;
    /** 启用自动应答时保留的心跳路径。 */
    heartbeatPath;
    /** 构造时浅拷贝的配置，保留宿主服务和回调引用。 */
    options;
    /** 首次销毁时创建的共享任务，存在时禁止注册路由和发送新消息。 */
    shutdown;
    /** 独立启动时在监听成功后完成，监听失败时拒绝。挂载时仅表示已注册升级监听器。 */
    ready;
    /**
     * 校验配置并立即启动监听或挂载升级处理器。异步监听结果通过 ready 获取。
     * @param {WSServerOptions} options 启动方式、协议参数和生命周期回调。
     * @throws {WSServerError} 配置无效或同一宿主重复注册握手路径。
     */
    constructor(options) {
        options = { ...options };
        (0, options_js_1.validateOptions)(options);
        this.options = options;
        this.clientCode = options.clientCode ?? 'p6_platform_ws_console';
        this.serverCode = options.serverCode ?? 'p6_platform_ws_service';
        this.heartbeatPath = options.heartbeat?.path;
        this.http =
            options.server ??
                (0, node_http_1.createServer)((_req, res) => {
                    res.writeHead(426, { Connection: 'close', Upgrade: 'websocket' }).end();
                });
        this.transport = new ws_1.WebSocketServer({
            noServer: true,
            path: options.path,
            maxPayload: options.maxPayload ?? 1024 * 1024,
        });
        this.unmount = (0, upgrade_js_1.mount)(this.http, options.path, (request, socket, head) => {
            this.transport.handleUpgrade(request, socket, head, (ws) => this.connect(ws, request));
        });
        if (options.server) {
            this.ready = Promise.resolve();
        }
        else {
            this.http.on('error', this.reportServerError);
            this.http.listen(options.port, options.host);
            this.ready = (0, node_events_1.once)(this.http, 'listening').then(() => { });
            // 允许只通过 onError 处理监听失败，await ready 仍会收到异常。
            void this.ready.catch(() => { });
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
    reportServerError = (error) => this.report(error_js_1.WSServerError.from('LISTEN_FAILED', error));
    /**
     * 统一错误类型并向业务层传递连接快照。
     * @param {WSServerError} error 已分类的异常。
     * @param {WSClient} [client] 发生异常的连接。
     * @returns {void}
     */
    report(error, client) {
        try {
            // 错误回调可异步写日志，但不能阻塞应答，也不能将异常再次交给自身。
            void Promise.resolve(this.options.onError?.(error, client && { ...client })).catch(() => { });
        }
        catch {
            // 同步抛错与异步拒绝采用相同的隔离策略。
        }
    }
    /**
     * 登记新连接并绑定消息、错误和关闭事件，再通知业务层。
     * @param {WebSocket} socket 完成握手的连接。
     * @param {IncomingMessage} request 发起升级的 HTTP 请求。
     * @returns {void}
     */
    connect(socket, request) {
        const connectionId = (0, node_crypto_1.randomUUID)();
        const client = { connectionId };
        const pending = new Set();
        this.connections.set(connectionId, { socket, client, pending });
        socket.on('error', (error) => this.report(error_js_1.WSServerError.from('SOCKET_ERROR', error), client));
        socket.on('message', (raw, binary) => {
            if (binary) {
                this.report(new error_js_1.WSServerError('INVALID_REQUEST', 'Expected a P6 text frame'), client);
                return;
            }
            this.receive(client, raw.toString()).catch((error) => this.report(error_js_1.WSServerError.from('INVALID_REQUEST', error), client));
        });
        socket.once('close', (code, reason) => {
            this.connections.delete(connectionId);
            for (const controller of pending)
                controller.abort();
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
    async notify(client, callback) {
        try {
            await callback();
        }
        catch (error) {
            this.report(error_js_1.WSServerError.from('CALLBACK_FAILED', error), client);
        }
    }
    /**
     * 注册精确匹配的业务路由。先移除同名路由才能更换处理器。
     * @param {string} path 非空白业务路径，按原字符串匹配。
     * @param {WSHandler} handler 同步或异步请求处理器。
     * @returns {void}
     * @throws {WSServerError} 路由无效、重复注册、与自动心跳路径冲突或服务端已开始销毁。
     */
    route(path, handler) {
        if (this.shutdown)
            throw new error_js_1.WSServerError('SERVER_DESTROYED', 'Server destroyed');
        if (!(0, protocol_js_1.nonempty)(path) || typeof handler !== 'function')
            throw new error_js_1.WSServerError('INVALID_ROUTE', 'Invalid route');
        if (path === this.heartbeatPath || this.routes.has(path))
            throw new error_js_1.WSServerError('ROUTE_DUPLICATE', 'Duplicate route: ' + path);
        this.routes.set(path, handler);
    }
    /**
     * 移除业务路由，不影响已开始执行的请求或自动心跳应答。
     * @param {string} path 注册时使用的完整业务路径。
     * @returns {boolean} 找到并删除对应处理器时返回 true。
     */
    remove(path) {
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
    async receive(client, text) {
        const entry = this.active(client.connectionId);
        if (!entry)
            return;
        const request = (0, protocol_js_1.decode)(text, this.clientCode, client.connectionId);
        // 业务处理器可能修改请求，提前保存应答关联字段。
        const { id, clientId, path, connectionId } = request;
        client.clientId = clientId;
        const handler = this.routes.get(path);
        let message;
        try {
            let reply;
            if (path === this.heartbeatPath)
                reply = { data: { pong: true } };
            else if (handler)
                reply = await this.runHandler(entry, handler, request);
            else
                throw new error_js_1.WSServerError('ROUTE_NOT_FOUND', 'Unknown route: ' + path);
            message = (0, protocol_js_1.encode)(this.serverCode, path, reply, { id, clientId });
        }
        catch (error) {
            if (!this.active(connectionId))
                return;
            const failure = error_js_1.WSServerError.from('HANDLER_FAILED', error);
            const description = failure.code === 'ROUTE_NOT_FOUND'
                ? 'Unknown route'
                : failure.code === 'REQUEST_LIMIT'
                    ? 'Server busy'
                    : failure.code === 'REQUEST_TIMEOUT'
                        ? 'Request timed out'
                        : 'Internal server error';
            message = (0, protocol_js_1.encode)(this.serverCode, path, {
                statusCode: 500,
                data: { message: description },
            }, { id, clientId });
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
    async runHandler(entry, handler, request) {
        const { maxPendingRequests, maxPendingRequestsPerConnection, requestTimeoutMs } = this.options;
        if ((maxPendingRequests !== undefined && this.pendingCount >= maxPendingRequests) ||
            (maxPendingRequestsPerConnection !== undefined &&
                entry.pending.size >= maxPendingRequestsPerConnection)) {
            throw new error_js_1.WSServerError('REQUEST_LIMIT', 'Too many pending requests');
        }
        const controller = new AbortController();
        const { signal } = controller;
        const deadline = requestTimeoutMs === undefined ? Infinity : performance.now() + requestTimeoutMs;
        let timer;
        const expire = () => controller.abort(new error_js_1.WSServerError('REQUEST_TIMEOUT', 'Request timed out'));
        // 定时器可能稍早触发，按单调时钟计算剩余时间。
        const checkTimeout = () => {
            const remaining = deadline - performance.now();
            if (remaining <= 0)
                expire();
            else
                timer = setTimeout(checkTimeout, Math.ceil(remaining));
        };
        let rejectAbort;
        const cancelled = new Promise((_, reject) => {
            rejectAbort = reject;
        });
        const onAbort = () => rejectAbort(signal.reason);
        signal.addEventListener('abort', onAbort, { once: true });
        try {
            if (requestTimeoutMs !== undefined)
                timer = setTimeout(checkTimeout, requestTimeoutMs);
            const task = this.execute(entry, handler, request, controller);
            // 检查成功和失败两条路径。同步工作可能阻塞定时器，越过截止时间后统一按超时处理。
            const checkDeadline = () => {
                if (performance.now() >= deadline)
                    expire();
                signal.throwIfAborted();
            };
            let result;
            try {
                result = await Promise.race([cancelled, task]);
            }
            catch (error) {
                checkDeadline();
                throw error;
            }
            checkDeadline();
            return result;
        }
        finally {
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
    async execute(entry, handler, request, controller) {
        entry.pending.add(controller);
        this.pendingCount++;
        try {
            return await handler({ ...request, signal: controller.signal });
        }
        finally {
            entry.pending.delete(controller);
            this.pendingCount--;
        }
    }
    /**
     * 筛选仍可发送消息的连接，排除关闭握手中的连接。
     * @param {string} connectionId 服务端分配的连接标识。
     * @returns {Connection | undefined} 可用连接，服务端销毁中或连接不可用时返回 undefined。
     */
    active(connectionId) {
        const entry = this.connections.get(connectionId);
        if (!this.shutdown && entry?.socket.readyState === ws_1.WebSocket.OPEN)
            return entry;
    }
    /**
     * 向活动连接提交已编码的文本帧，异步写入失败时通知 onError。
     * @param {string} connectionId 服务端分配的连接标识。
     * @param {string} text 已编码的应答或推送。
     * @param {boolean} [response=false] 业务应答超限时关闭连接，避免客户端一直等待。
     * @returns {boolean} 已调用底层发送方法时返回 true，连接不可用时返回 false。
     */
    send(connectionId, text, response = false) {
        const entry = this.active(connectionId);
        if (!entry)
            return false;
        const limit = this.options.maxBufferedAmount;
        if (limit !== undefined && entry.socket.bufferedAmount + Buffer.byteLength(text) > limit) {
            if (response || this.options.overflowPolicy !== 'drop') {
                entry.socket.close(1013, 'Send buffer limit exceeded');
            }
            this.report(new error_js_1.WSServerError('BUFFER_OVERFLOW', 'Send buffer limit exceeded'), entry.client);
            return false;
        }
        try {
            entry.socket.send(text, (error) => {
                if (error)
                    this.report(error_js_1.WSServerError.from('SEND_FAILED', error), entry.client);
            });
            return true;
        }
        catch (error) {
            this.report(error_js_1.WSServerError.from('SEND_FAILED', error), entry.client);
            return false;
        }
    }
    /**
     * 列出调用时仍处于 OPEN 状态的连接。尚未发送请求的连接也会列出。
     * @returns {WSClient[]} 在线连接快照数组。服务端开始销毁后返回空数组。
     */
    getClients() {
        const clients = [];
        for (const [id, entry] of this.connections) {
            if (this.active(id))
                clients.push({ ...entry.client });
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
    push(connectionId, message) {
        return this.send(connectionId, (0, protocol_js_1.encode)(this.serverCode, message.path, message));
    }
    /**
     * 将同一条消息编码一次并发给所有活动连接。客户端订阅只影响本地分发。
     * @param {WSPush} message 所有在线客户端均可接收的推送内容。
     * @returns {number} 已提交发送的连接数，不统计送达确认。
     * @throws {WSServerError} 消息字段无效或数据无法编码为 JSON。
     */
    broadcast(message) {
        const text = (0, protocol_js_1.encode)(this.serverCode, message.path, message);
        let count = 0;
        for (const id of this.connections.keys()) {
            if (this.send(id, text))
                count++;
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
    close(connectionId, code = 1000, reason = '') {
        const entry = this.active(connectionId);
        if (!entry)
            return false;
        // ws 在校验参数前就会切换到 CLOSING，先检查以免无效调用卡住连接。
        const validCode = (code >= 1000 && code <= 1014 && ![1004, 1005, 1006].includes(code)) ||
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
    destroy() {
        return (this.shutdown ??= this.stop());
    }
    /**
     * 解绑升级监听器并等待底层连接关闭。独立模式需等启动结果确定后再释放端口，
     * 以处理构造后立即销毁及端口占用导致启动失败的情况。
     * @returns {Promise<void>} 本实例的 WebSocket 服务及自建 HTTP 服务均已关闭时完成。
     */
    async stop() {
        this.unmount();
        this.routes.clear();
        const closed = new Promise((resolve) => this.transport.close(() => resolve()));
        const timeout = this.options.shutdownTimeoutMs ?? 3000;
        const terminate = () => {
            for (const { socket } of this.connections.values())
                socket.terminate();
        };
        // 先完成 shutdown 赋值，再触发业务层的同步 abort 监听，避免重入销毁。
        await Promise.resolve();
        for (const { socket, pending } of this.connections.values()) {
            if (timeout > 0)
                socket.close(1001, 'Server shutting down');
            for (const controller of pending)
                controller.abort();
        }
        if (timeout === 0)
            terminate();
        else if (this.connections.size) {
            const timer = setTimeout(terminate, timeout);
            void closed.then(() => clearTimeout(timer));
        }
        if (!this.options.server) {
            await this.ready.catch(() => { });
            if (this.http.listening) {
                await new Promise((resolve) => {
                    this.http.close(() => resolve());
                    this.http.closeAllConnections();
                });
            }
            this.http.off('error', this.reportServerError);
        }
        await closed;
    }
}
exports.WSServer = WSServer;
exports.default = WSServer;
