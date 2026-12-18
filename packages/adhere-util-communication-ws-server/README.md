# @baifendian/adhere-util-communication-ws-server

在 Node.js 中为 [P6 WebSocket 客户端](../adhere-util-communication-ws/README.md) 提供请求应答、单连接推送和广播。使用 `ws` 处理 WebSocket 连接。服务端运行时无需安装浏览器客户端。

## 独立启动

以下示例用 Node.js ESM 运行。CommonJS 可用 `const { WSServer } = require('@baifendian/adhere-util-communication-ws-server')`。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';

const server = new WSServer({
  host: '127.0.0.1',
  port: 8080,
  path: '/ws',
  heartbeat: { path: '/heartbeat' },
  onConnect(client, request) {
    console.log('连接', client.connectionId, request.url);
  },
  onClose(client, code, reason) {
    console.log('断开', client.connectionId, code, reason);
  },
  onError(error, client) {
    console.error(client?.connectionId, error);
  },
});

server.route('/echo', async ({ connectionId, data }) => {
  server.push(connectionId, { path: '/notice', data: '已收到请求' });
  return { data, headers: { Source: 'echo' } };
});

await server.ready;
console.log('正在监听', server.address());
```

浏览器端可直接使用现有客户端。握手路径 `/ws` 和报文中的业务路径 `/echo` 各自独立。

```js
import WS from '@baifendian/adhere-util-communication-ws';

const client = new WS({
  serviceUrl: 'ws://127.0.0.1:8080/ws',
  heartbeat: { path: '/heartbeat', interval: 15, timeOut: 5 },
});
client.on('/notice', ({ data }) => console.log(data));
const reply = await client.send({ path: '/echo', data: { hello: 'world' } });
console.log(reply.data);
```

## 挂载到已有 HTTP 或 HTTPS 服务

```js
import { createServer } from 'node:http';
import WSServer from '@baifendian/adhere-util-communication-ws-server';

const http = createServer((_req, res) => res.end('OK'));
const server = new WSServer({ server: http, path: '/ws' });
server.route('/heartbeat', () => ({ data: { pong: true } }));
http.listen(8080, '127.0.0.1');
```

挂载后 `ready` 表示已安装升级监听器，由宿主负责监听端口和处理 HTTP 服务错误。调用 `await server.destroy()` 会注销本实例的路径并关闭所属连接，宿主仍可处理 HTTP 请求。

同一宿主上的多个实例共享一个升级监听器。优先匹配精确路径，其次交给未指定路径的实例。重复挂载同一路径会抛错。最后一个实例卸载时移除共享监听器。

没有匹配路径且没有外部升级监听器时，服务端会断开该连接。如果宿主另有 `upgrade` 监听器，宿主应跳过已由本包接管的路径，并处理或关闭所有剩余的升级请求。

## 配置

| 选项 | 含义 |
| --- | --- |
| `port`、`server` | 二选一。`server` 必须是 Node.js HTTP 或 HTTPS 服务实例。`port` 必须是 0 至 65535 的整数。独立模式支持 `port: 0`，等待 `ready` 后通过 `address()` 查询分配的端口。监听失败时 `ready` 拒绝。 |
| `host` | 独立模式绑定地址。省略时使用 Node.js 的默认监听地址。 |
| `path` | 握手路径以 `/` 开头，配置中禁止查询参数、片段、空白及控制字符。匹配客户端 URL 时忽略查询参数。省略时接收未被其他实例精确匹配的路径。 |
| `maxPayload` | 单条入站消息上限，范围 1 至 2147483647 字节，默认 1 MiB。 |
| `maxBufferedAmount` | 已缓冲字节数加上待发文本的 UTF-8 字节数上限，须为正安全整数。默认不限制。 |
| `overflowPolicy` | 超限默认用 `close` 关闭连接，关闭码 1013。`drop` 仅丢弃本次推送。请求应答超限时两种策略都会关闭连接。 |
| `maxPendingRequestsPerConnection` | 单连接正在执行的业务处理器上限，正安全整数，默认不限制。 |
| `maxPendingRequests` | 本实例所有连接正在执行的业务处理器总上限，正安全整数，默认不限制。 |
| `requestTimeoutMs` | 业务处理超时，范围 1 至 2147483647 毫秒。默认不设超时，建议短于客户端等待时间。 |
| `shutdownTimeoutMs` | 销毁时等待关闭握手的时间，范围 0 至 30000 毫秒，上限与 `ws` 默认关闭等待时间一致。默认 3000，传 0 立即终止连接。 |
| `serverCode` | 默认 `p6_platform_ws_service`，需与客户端配置一致。 |
| `clientCode` | 默认 `p6_platform_ws_console`，需与客户端配置一致。 |
| `heartbeat.path` | 自动应答该路径，返回 `{ pong: true }`。如需自定义应答，省略此配置并注册业务路由。 |
| `onConnect(client, request)` | 连接建立时触发，第二个参数为 HTTP 升级请求。 |
| `onClose(client, code, reason)` | 连接移出在线列表后触发。对端回送的关闭原因可能为空。 |
| `onError(error, client?)` | 监听、连接、协议解析或业务处理出错时触发。服务级错误没有关联客户端。回调自身抛错或返回被拒绝的 Promise 时，服务端会隔离该错误，不会重复上报。 |

## 请求与响应

`route(path, handler)` 精确匹配业务路径。重复注册和占用自动心跳路径会抛错。`remove(path)` 返回是否删除了业务路由。

- 处理器收到 `{ connectionId, clientId, id, path, origin, headers, data, signal }`，其中 `data` 是解析后的请求体。业务应自行校验数据类型和权限。
- 返回 `{ data, headers?, statusCode? }` 或其 Promise。数据必须可以 JSON 序列化，空结果使用 `null`。响应头值均为字符串，默认包含 `ContentType: 'application/json'`。
- 正常响应使用 200，业务错误使用 500。服务端原样回填请求的 `id`、`clientId`、`path`，允许并发请求乱序完成。
- 未注册路由、处理器异常和响应编码错误返回 500。内部异常详情仅通过 `onError` 提供。二进制消息、非法 JSON 和不符合 P6 的请求会触发 `onError` 并被忽略。

### 并发与超时

```js
const server = new WSServer({
  port: 8080,
  host: '127.0.0.1',
  maxPendingRequestsPerConnection: 10,
  maxPendingRequests: 100,
  requestTimeoutMs: 15000,
  shutdownTimeoutMs: 3000,
});
```

任一上限已满时，新的业务请求直接收到 500，服务端通过 `onError` 报告 `REQUEST_LIMIT`。自动心跳不占名额，自定义心跳走普通业务路由。超时和断开只发送取消信号，处理器实际退出后才归还名额。若处理器忽略取消且始终不结束，该名额将持续占用。

处理器可以把 `signal` 传给支持取消的异步操作，例如 Node.js 的 `fetch`。请求超时会触发 `signal`、调用 `onError` 并向仍在线的客户端返回 500。连接断开或服务销毁时同样会触发取消信号，但不会发送应答。超时不能抢占同步代码，忽略信号的异步任务可能继续执行，处理器结束时还会复查截止时间，迟到的结果会被丢弃。

```js
server.route('/config', async ({ signal }) => {
  const response = await fetch('http://127.0.0.1:9000/config', { signal });
  return { data: await response.json() };
});
```

## 服务端错误

通过 `import { WSServerError } from '@baifendian/adhere-util-communication-ws-server'` 导入错误类。配置、路由注册和推送编码错误会同步抛出，运行期错误通过 `onError(error, client)` 通知。按 `error.code` 判断类别，包装底层异常时可通过 `error.cause` 获取原始错误。

| 错误码 | 场景 |
| --- | --- |
| `INVALID_OPTIONS` | 启动参数无效或握手路径重复 |
| `INVALID_ROUTE`、`ROUTE_DUPLICATE`、`SERVER_DESTROYED` | 注册路由时参数无效、路径冲突或服务已开始销毁 |
| `INVALID_REQUEST`、`INVALID_RESPONSE` | 入站帧无效或出站编码失败 |
| `ROUTE_NOT_FOUND`、`HANDLER_FAILED` | 路由不存在或处理器抛错 |
| `REQUEST_TIMEOUT`、`REQUEST_LIMIT` | 超过截止时间或达到并发上限 |
| `BUFFER_OVERFLOW`、`SEND_FAILED` | 发送超限或底层写入失败 |
| `LISTEN_FAILED`、`SOCKET_ERROR`、`CALLBACK_FAILED` | 独立监听、连接或生命周期回调出错 |

服务端错误码仅用于本地诊断。客户端仍按 P6 的 200 和 500 处理应答。处理器主动返回 500 属于业务结果，不触发错误回调。`ready` 仍以原始监听错误拒绝，便于判断 `EADDRINUSE`。无效的关闭码或过长的关闭原因仍抛出 `RangeError`。

## 连接与推送

```js
const [client] = server.getClients();
if (client) {
  server.push(client.connectionId, { path: '/notice', data: '仅此连接可见' });
}
const count = server.broadcast({ path: '/notice', data: '即将维护' });
console.log('已提交发送的连接数', count);
```

- `getClients()` 返回在线连接快照。服务端生成的 `connectionId` 从建连起可用，重连后更换。`clientId` 记录最近一次有效请求中的客户端标识，首个请求前为 `undefined`。客户端提供的字段不能用作身份证明。
- `push(connectionId, message)` 返回是否已提交发送。`broadcast(message)` 返回提交发送的连接数。消息格式为 `{ path, data, headers?, statusCode? }`，使用 P6 的 `sse` 通道。发送超限时触发 `onError`，本次 `push` 返回 `false`，`broadcast` 不计入该连接。发送结果不代表对端已收到。客户端订阅只做本地过滤，请勿广播私有数据。
- `close(connectionId, code = 1000, reason = '')` 发起关闭握手，连接已离线时返回 `false`。关闭原因最多 123 个 UTF-8 字节。
- `await server.destroy()` 停止接收升级请求，清空路由并向所属连接发送 1001 关闭帧。超过 `shutdownTimeoutMs` 后强制断开剩余连接。独立模式同时释放监听端口。重复调用返回同一个 Promise。已开始的异步业务仍可能执行完毕，结果不会再发送。

## 本地验证

在仓库中安装工作区依赖后，进入本包执行 `npm test`。测试先构建 CommonJS、ESM 和类型声明，再通过本地随机端口与原客户端联调。推荐使用 Node.js 22 或更高版本。仅构建可运行 `npm run buildpackage`。
