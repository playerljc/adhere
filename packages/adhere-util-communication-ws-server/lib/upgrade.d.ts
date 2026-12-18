/** @fileoverview 同一 HTTP(S) 宿主上的 P6 服务共用一个升级处理器。 */
import type { IncomingMessage, Server } from 'node:http';
import type { Server as SecureServer } from 'node:https';
import type { Duplex } from 'node:stream';
/** 已匹配路径的升级回调，head 包含 HTTP 解析器预读的字节。 */
type Upgrade = (request: IncomingMessage, socket: Duplex, head: Buffer) => void;
/**
 * 注册握手路径。精确路径优先，未指定路径的实例接收剩余请求。
 * @param {Server | SecureServer} http 自建或外部 HTTP(S) 服务。
 * @param {string | undefined} path 不含查询参数的握手路径。
 * @param {Upgrade} upgrade 当前实例的升级处理器。
 * @returns {Function} 移除该路径并在最后一个实例卸载时解绑监听器。
 * @throws {WSServerError} 同一宿主上重复注册了相同路径。
 */
export declare function mount(http: Server | SecureServer, path: string | undefined, upgrade: Upgrade): () => void;
export {};
