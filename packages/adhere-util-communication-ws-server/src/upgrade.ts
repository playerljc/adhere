/** @fileoverview 同一 HTTP(S) 宿主上的 P6 服务共用一个升级处理器。 */
import type { IncomingMessage, Server } from 'node:http';
import type { Server as SecureServer } from 'node:https';
import type { Duplex } from 'node:stream';

import { WSServerError } from './error.js';

/** 已匹配路径的升级回调，head 包含 HTTP 解析器预读的字节。 */
type Upgrade = (request: IncomingMessage, socket: Duplex, head: Buffer) => void;

/** 将注册表放在监听器上，允许 ESM 和 CommonJS 实例共享，避免修改宿主对象。 */
const registry = Symbol.for('@baifendian/adhere-util-communication-ws-server/upgrade/v1');
type Dispatcher = Upgrade & { [registry]: Map<string | undefined, Upgrade> };

/**
 * 注册握手路径。精确路径优先，未指定路径的实例接收剩余请求。
 * @param {Server | SecureServer} http 自建或外部 HTTP(S) 服务。
 * @param {string | undefined} path 不含查询参数的握手路径。
 * @param {Upgrade} upgrade 当前实例的升级处理器。
 * @returns {Function} 移除该路径并在最后一个实例卸载时解绑监听器。
 * @throws {WSServerError} 同一宿主上重复注册了相同路径。
 */
export function mount(
  http: Server | SecureServer,
  path: string | undefined,
  upgrade: Upgrade,
): () => void {
  let dispatch = http.listeners('upgrade').find((fn): fn is Dispatcher => registry in fn);
  if (!dispatch) {
    const routes = new Map<string | undefined, Upgrade>();
    const handle: Upgrade = (request, socket, head) => {
      const pathname = request.url?.split('?', 1)[0];
      const handler = routes.get(pathname) ?? routes.get(undefined);
      if (handler) handler(request, socket, head);
      // 存在外部监听器时，由宿主接管剩余路径，避免打断异步升级。
      else if (http.listenerCount('upgrade') === 1) socket.destroy();
    };
    dispatch = Object.assign(handle, { [registry]: routes });
    http.on('upgrade', dispatch);
  }
  const routes = dispatch[registry];
  if (routes.has(path))
    throw new WSServerError('INVALID_OPTIONS', 'Duplicate WebSocket path: ' + (path ?? '*'));
  routes.set(path, upgrade);
  return () => {
    routes.delete(path);
    if (!routes.size) http.off('upgrade', dispatch);
  };
}
