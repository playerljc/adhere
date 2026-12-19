# @baifendian/adhere-util-communication-ws-server

用 Node.js 提供 P6 WebSocket 服务。可以独立监听端口，也可以复用已有的 HTTP 或 HTTPS 服务。配合 [浏览器客户端](../adhere-util-communication-ws/README.md)，同一条连接可以同时处理请求、应答、心跳和主动推送。

| 你要做什么 | 从这里开始 |
| --- | --- |
| 第一次运行，观察一次推送和一次应答 | [快速联调](#快速联调) · [浏览器接入](#浏览器接入) |
| 开启心跳、观察失败后重新连接 | [心跳与重连](#心跳与重连) · [自动应答示例](#自动应答示例) · [自定义应答示例](#自定义应答示例) · [重连示例](#重连示例) · [心跳超时示例](#心跳超时示例) · [本地错误](#本地心跳准备失败示例) |
| 查启动方式、配置默认值、回调参数 | [WSServer](#wsserver) · [WSServerOptions](#wsserveroptions) · [生命周期回调](#生命周期回调) |
| 查询实例方法和返回值 | [成员速查](#成员速查) · [路由](#route) · [单连接推送](#push) · [广播](#broadcast) · [销毁](#destroy) |
| 写 TypeScript 处理器 | [WSHandler](#wshandler) · [WSRequest](#wsrequest) · [WSReply](#wsreply) · [WSPush](#wspush) · [WSClient](#wsclient) |
| 定位异常 | [WSServerError](#wsservererror) · [15 个错误码](#wsservererrorcode) · [常见问题](#常见问题) |
| 复制完整用例 | [实战示例](#实战示例) · [P6 报文对照](#p6-报文对照) |
| 维护这个包 | [内部实现索引](#内部实现索引) · [构建与验证](#构建与验证) |

## 安装与导入

在仓库中开发时，先安装工作区依赖，然后进入 `packages/adhere-util-communication-ws-server` 执行 `npm run buildpackage`。在该目录保存并运行下文的示例，可以直接按包名导入当前构建版本。

在其他项目中使用尚未发布的本地版本，可以在本包目录运行 `npm pack`，再到目标项目执行 `npm install <生成的 tgz 文件路径>`。使用已发布版本时按包名安装。

```sh
npm install @baifendian/adhere-util-communication-ws-server
```

服务端运行时依赖 `ws`，无需单独安装客户端。只有需要联调的项目才需安装 `@baifendian/adhere-util-communication-ws`。下文同进程联调示例使用 Node.js 内置的全局 `WebSocket`，建议使用 Node.js 22.4+ 或 24。

**ESM** 使用默认导出或同名导出，两者指向同一个类。

```js
import WSServer, { WSServerError } from '@baifendian/adhere-util-communication-ws-server';
```

**CommonJS** 从模块对象取出构造函数。保存为 `check.cjs` 后运行 `node check.cjs`。

```js
const { WSServer, WSServerError } = require('@baifendian/adhere-util-communication-ws-server');

const server = new WSServer({ host: '127.0.0.1', port: 0 });
server.ready
  .then(() => console.log('监听地址', server.address()))
  .catch(error => {
    console.error(error.code, error.message);
    process.exitCode = 1;
  })
  .finally(() => server.destroy());
```

**TypeScript** 从包根入口导入类型。`WSHandler` 等类型在编译后会被擦除。下例可保存为 `typed.mts`，由项目的 TypeScript 工具链编译。

```ts
import { WSServer, WSServerError } from '@baifendian/adhere-util-communication-ws-server';
import type {
  WSServerOptions, WSHandler, WSRequest, WSReply, WSClient, WSPush, WSServerErrorCode,
} from '@baifendian/adhere-util-communication-ws-server';

const options: WSServerOptions = {
  host: '127.0.0.1',
  port: 0,
  onError(error: WSServerError, client?: WSClient) {
    const code: WSServerErrorCode = error.code;
    console.error(code, client?.connectionId);
  },
};

const server = new WSServer(options);
const square: WSHandler = ({ data }: WSRequest): WSReply => {
  if (typeof data !== 'object' || data === null || !('value' in data) ||
      typeof data.value !== 'number') {
    return { statusCode: 500, data: { message: 'value 必须是数字' } };
  }
  return { data: { result: data.value ** 2 } };
};
server.route('/square', square);
await server.ready;
const notice: WSPush = { path: '/status', data: { ready: true } };
console.log(server.broadcast(notice)); // 没有客户端时为 0
await server.destroy();
```

## 快速联调

保存为 `demo.mjs`，执行 `node demo.mjs`。脚本在本机随机端口启动服务，连接真实客户端，验证一条定向推送和一条应答，然后释放端口。无需浏览器或额外的后端服务。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const server = new WSServer({ host: '127.0.0.1', port: 0, path: '/ws' });
let client;
try {
  server.route('/orders/find', ({ connectionId, data }) => {
    server.push(connectionId, { path: '/progress', data: { step: '已接单' } });
    return { data: { id: data.id, state: '已支付' }, headers: { Source: 'orders' } };
  });

  await server.ready;
  const { port } = server.address();
  client = new WS({ serviceUrl: 'ws://127.0.0.1:' + port + '/ws', timeOut: 3 });
  client.on('/progress', event => console.log('推送', event.data.step));
  const reply = await client.send({ path: '/orders/find', data: { id: 42 } });
  console.log('应答', reply.statusCode, reply.data.id, reply.data.state, reply.headers.Source);
} finally {
  client?.destroy();
  await server.destroy();
}
```

预期输出如下。

```text
推送 已接单
应答 200 42 已支付 orders
```

三个路径各有用途。`/ws` 是 HTTP 升级地址，`/orders/find` 是由 `route()` 注册的业务路径，`/progress` 是客户端通过 `on()` 订阅的推送路径。只有第一个写在 WebSocket URL 中。

## 浏览器接入

**第一步**，将以下代码保存为 `server.mjs` 并执行 `node server.mjs`。此示例持续监听本机端口，按 Ctrl+C 退出。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';

const server = new WSServer({
  port: 8080,
  host: '127.0.0.1',
  path: '/ws',
  heartbeat: { path: '/heartbeat' },
  onConnect(client, handshake) {
    console.log('上线', client.connectionId, handshake.url);
  },
  onClose(client, code, reason) {
    console.log('离线', client.connectionId, code, reason);
  },
  onError(error, client) {
    console.error(error.code, client?.connectionId, error.message);
  },
});

server.route('/echo', ({ connectionId, data }) => {
  server.push(connectionId, { path: '/notice', data: '已收到请求' });
  return { data };
});

await server.ready;
console.log('正在监听 ws://127.0.0.1:8080/ws');
process.once('SIGINT', async () => {
  await server.destroy();
  console.log('服务已关闭');
});
```

**第二步**，在能解析 npm 包名的本地浏览器项目中运行下面的代码。收到 `/notice` 推送后会打印回显数据。需要观察心跳或重连时先保留连接，在组件卸载时调用 `dispose()`。

```js
import WS from '@baifendian/adhere-util-communication-ws';

const client = new WS({
  serviceUrl: 'ws://127.0.0.1:8080/ws',
  timeOut: 5,
  reconnectInterval: 3,
  heartbeat: { path: '/heartbeat', interval: 15, timeOut: 5 },
});
const unsubscribe = client.on('/notice', event => console.log(event.data));
const reply = await client.send({ path: '/echo', data: { message: '你好' } });
console.log(reply.data.message); // 你好

function dispose() {
  unsubscribe();
  client.destroy();
}
```

> 服务端 `requestTimeoutMs` 和 `shutdownTimeoutMs` 的单位是毫秒。配套客户端的 `timeOut`、`reconnectInterval` 和 `heartbeat.interval` 的单位是秒。

## WSServer

`WSServer` 是服务端入口类。每个实例拥有独立的业务路由表、在线连接和并发计数。即使多个实例共用同一个 HTTP 端口，`broadcast()` 也只发送给当前实例的连接。

### 成员速查

| 成员 | 类型或返回值 | 用途 |
| --- | --- | --- |
| [new WSServer(options)](#constructor) | `WSServer` | 创建实例并启动监听或挂载 |
| [ready](#ready) | `readonly Promise<void>` | 等待本实例准备完成 |
| [address()](#address) | `AddressInfo \| string \| null` | 读取底层服务地址 |
| [route(path, handler)](#route) | `void` | 注册同步或异步处理器 |
| [remove(path)](#remove) | `boolean` | 注销业务路由 |
| [getClients()](#getclients) | `WSClient[]` | 读取在线连接快照 |
| [push(connectionId, message)](#push) | `boolean` | 向一条连接提交推送 |
| [broadcast(message)](#broadcast) | `number` | 广播并返回已提交数 |
| [close(connectionId, code?, reason?)](#close) | `boolean` | 对指定连接发起关闭握手 |
| [destroy()](#destroy) | `Promise<void>` | 卸载实例并释放资源 |

### constructor

`new WSServer(options: WSServerOptions)` 接收一个必填的 [配置对象](#wsserveroptions)，立即返回服务端实例。没有额外的 `start()` 或 `listen()` 调用。

| 模式 | 示例参数 | 谁负责启动 | 谁负责释放 HTTP 端口 |
| --- | --- | --- | --- |
| 独立 | `{ port: 8080, host: '127.0.0.1' }` | 构造函数立即监听 | `await server.destroy()` |
| 挂载 | `{ server: httpServer, path: '/ws' }` | 宿主调用 `httpServer.listen(...)` | 宿主调用 `httpServer.close()` |

启动配置校验失败或同一宿主重复注册相同握手路径时，同步抛出 `WSServerError`，错误码为 `INVALID_OPTIONS`。独立模式下普通 HTTP 请求收到 `426 Upgrade Required`。需要同时提供网页或 HTTP API 时使用挂载模式。

### ready

`readonly ready: Promise<void>` 是只读实例属性。成功时没有返回数据，可多次等待。

- 独立模式在底层发出 `listening` 事件后完成。端口占用时，`await server.ready` 抛出原始 Node.js 错误，例如 `EADDRINUSE`。若配置了 `onError`，它还会收到包装后的 `LISTEN_FAILED`。
- 挂载模式在安装升级监听器后即完成。即使 `httpServer.listen()` 尚未调用，`ready` 也可以完成。端口就绪和监听失败由宿主负责。
- `ready` 只表示启动结果。要查询当前监听状态，请读取 `address()`。

### address

`address(): import('node:net').AddressInfo | string | null` 无参数，直接返回底层 HTTP(S) 服务的地址。

| 返回值 | 含义 |
| --- | --- |
| `AddressInfo` | TCP 地址。`address: string` 为绑定地址，`family: string` 为地址族，`port: number` 为实际端口 |
| `string` | 宿主监听的管道或 Unix 域套接字路径 |
| `null` | 尚未监听，或底层服务已关闭 |

独立模式设置 `port: 0` 后应先等待 `ready`。挂载模式销毁实例后，只要宿主还在监听，`address()` 仍能读到底层地址。

```js
// 以下成员示例均假设已有名为 server 的 WSServer 实例。
await server.ready;
const address = server.address();
if (address && typeof address !== 'string') {
  console.log(address.address, address.family, address.port);
}
```

### route

`route(path: string, handler: WSHandler): void` 注册一个精确匹配的业务处理器。返回 `undefined`，不支持链式调用。

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `path` | `string` | 是 | 必须含非空白字符。按原字符串匹配，区分大小写和末尾斜杠，不解析参数或通配符 |
| `handler` | [WSHandler](#wshandler) | 是 | 每个匹配的请求调用一次。可返回对象或 Promise |

路径无效或处理器不是函数时抛出 `INVALID_ROUTE`。重复注册或与自动心跳路径冲突时抛出 `ROUTE_DUPLICATE`。开始销毁后注册会抛出 `SERVER_DESTROYED`。

```js
server.route('/version', () => ({ data: { version: 1 } }));
server.route('/echo', ({ data, headers }) => ({
  data,
  headers: { Trace: headers.Trace ?? 'none' },
}));
```

### remove

`remove(path: string): boolean` 接收注册时的完整业务路径。删除成功返回 `true`，未找到返回 `false`。已经开始处理的请求继续执行。自动心跳不在业务路由表里，无法通过此方法移除。

```js
server.route('/price', () => ({ data: 10 }));
console.log(server.remove('/price')); // true
console.log(server.remove('/price')); // false
server.route('/price', () => ({ data: 12 }));
```

### getClients

`getClients(): WSClient[]` 无参数，返回调用时状态为 `OPEN` 的 [连接快照](#wsclient)数组。握手后尚未发送请求的连接也会列出。正在关闭的连接不再列出，实例开始销毁后返回空数组。

```js
const online = server.getClients();
console.log('在线连接数', online.length);
for (const { connectionId, clientId } of online) {
  console.log(connectionId, clientId ?? '尚未发送请求');
}
```

数组及其中的对象是副本。连接状态随时可能变化，读取列表后仍应检查 `push()` 或 `close()` 的返回值。

### push

`push(connectionId: string, message: WSPush): boolean` 向一条活动连接提交推送。

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `connectionId` | `string` | 是 | 取自 `onConnect`、`getClients()` 或当前请求，重连后必须更新 |
| `message` | [WSPush](#wspush) | 是 | 必须包含 `path` 和 `data`，可带 `headers` 和 `statusCode` |

`true` 表示已交给底层发送，不保证客户端已收到或订阅了该路径。连接失效、超限或同步写入失败返回 `false`。异步写入失败通过 `onError` 报告 `SEND_FAILED`，不会改变已经返回的值。

编码发生在连接检查前。即使目标离线，无效的推送内容仍可能同步抛出 `INVALID_RESPONSE`。

```js
server.route('/jobs/start', ({ connectionId }) => {
  const queued = server.push(connectionId, {
    path: '/jobs/progress',
    data: { percent: 0 },
    headers: { Source: 'jobs' },
  });
  return { data: { queued } };
});
```

### broadcast

`broadcast(message: WSPush): number` 的唯一参数是必填的 [推送对象](#wspush)。每次只编码一次，返回实际提交的连接数，范围为 `0` 到当前实例的在线连接数。无可用连接时返回 `0`。编码失败会同步抛出 `INVALID_RESPONSE`。

```js
const count = server.broadcast({
  path: '/maintenance',
  data: { startsAt: '22:00', durationMinutes: 15 },
});
console.log('已提交发送的连接数', count);
```

**客户端订阅只做本地过滤。** 当前实例的每条活动连接都会收到发送尝试。私有消息应在业务层确认接收者后用 `push()` 发送。

### close

`close(connectionId: string, code = 1000, reason = ''): boolean` 只关闭指定连接，其他连接和业务路由不受影响。

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `connectionId` | `string` | 必填 | 服务端分配的当前连接标识 |
| `code` | `number` | `1000` | 整数。允许 1000 至 1014，排除 1004、1005、1006，另允许 3000 至 4999 |
| `reason` | `string` | 空字符串 | UTF-8 编码后最多 123 字节，中文字符可能占多个字节 |

已发起关闭握手时返回 `true`。找不到活动连接时直接返回 `false`。目标在线但关闭码无效或原因过长时同步抛出原生 `RangeError`，连接保持可用。实际断开由 `onClose` 通知，客户端若配置自动重连，后续会得到新的 `connectionId`。

```js
const [target] = server.getClients();
if (target) {
  console.log(server.close(target.connectionId, 4001, '会话已过期')); // true
  console.log(server.close(target.connectionId)); // false，已在关闭中
}
```

### destroy

`destroy(): Promise<void>` 无参数。重复调用返回同一个 Promise。完成时本实例的连接和监听资源已释放。

1. 注销握手路径并清空业务路由，停止接收新连接。
2. 中止正在处理的请求信号。默认向所属连接发出 `1001` 关闭帧，原因是 `Server shutting down`。
3. 等待关闭握手。超过 `shutdownTimeoutMs` 后强制断开剩余连接。配置为 `0` 时立即终止。
4. 独立模式关闭自建 HTTP 服务，挂载模式保留宿主和其他实例。

```js
const closing = server.destroy();
console.log(closing === server.destroy()); // true
await closing;
console.log(server.getClients()); // []
```

`destroy()` 不等待忽略取消信号的业务任务完成，也不会再发送它们的结果。销毁后的实例不能重新启动，需要重新构造。

## 心跳与重连

**由客户端定时发起，服务端按路径应答。** 这里的心跳是一条 P6 请求。配置服务端 `heartbeat.path` 只会注册自动应答，不会启动服务端定时器，也不会主动探测、清理空闲连接。要看到周期流量，还需要在客户端配置 `heartbeat.interval`。

| 需求 | 服务端怎么写 | 客户端怎么写 |
| --- | --- | --- |
| 只检查 P6 链路是否正常 | `heartbeat: { path: '/heartbeat' }` | `heartbeat: { path: '/heartbeat', interval: 15, timeOut: 5 }` |
| 检查业务状态或记录探测时间 | 省略自动心跳配置，使用 `server.route('/health', handler)` | 将心跳路径设为 `/health` |
| 并存两种检查 | 自动应答 `/heartbeat`，另注册 `/health` | 用 `heartbeat` 定时探测一条路径，另一条可用 `send()` 手动查询 |
| 关闭周期探测 | 可保留自动应答以便手动检查 | 省略客户端 `heartbeat`，关闭现有实例可调用 `client.destroy()` |

### 两端参数

| 位置 | 属性 | 类型 | 默认值与作用 |
| --- | --- | --- | --- |
| 服务端 | `heartbeat` | `{ path: string }` | 可选，默认不自动应答。启用时 `path` 必须为非空白字符串 |
| 服务端 | `heartbeat.path` | `string` | 与客户端业务路径精确匹配。此路径不能再调用 `route()` 注册，也不能用 `remove()` 注销 |
| 服务端 | `requestTimeoutMs` | `number` | 只约束自定义路由的处理时间，单位毫秒。自动心跳不占用路由并发名额，也不等待业务处理器 |
| 客户端 | `heartbeat.path` | `string` | 启用心跳时必填，发送给服务端的业务路径，与 URL 的握手路径相互独立 |
| 客户端 | `heartbeat.interval` | `number` | 启用心跳时必填，单位秒。建连成功后和每次应答成功后等待这段时间 |
| 客户端 | `heartbeat.timeOut` | `number` | 单次心跳等待秒数。省略则使用客户端顶层 `timeOut`，后者默认 30 秒 |
| 客户端 | `heartbeat.headers` | `Record<string, string>` | 可选，附加 P6 请求头，默认包含 `ContentType: 'application/json'` |
| 客户端 | `heartbeat.data` | `object` | 可选，请求体默认 `{}`。自动应答不使用它，自定义处理器可读取 `request.data` |
| 客户端 | `reconnectInterval` | `number` | 断开后再次尝试连接的等待秒数。省略则不自动重连 |
| 客户端 | `init` | `() => void` | 首次连接和每次重连成功都会调用 |
| 客户端 | `onClose` | `(info: WSCloseInfo) => void` | 接收 `code`、`reason`、`wasClean`，用于观察心跳失败引起的断开 |
| 客户端 | `onHeartbeatError` | `(error: WSError) => void` | 心跳请求在本地准备失败时调用，例如请求体无法序列化。该实例停止后续心跳，连接可继续使用 |

客户端时间值需为正数，可使用小数秒，换算为毫秒后最多为 2147483647。`timeOut` 的大写 `O` 需要保留。服务端的 `heartbeat` 没有 `interval` 或 `timeOut` 属性。

### 心跳时序

以 `interval: 15`、`timeOut: 5`、`reconnectInterval: 3` 为例。客户端会等待本次心跳完成，再安排下一次，避免同时挂起多条定时心跳。

```text
 0.0 秒   WebSocket 打开，安排第一次心跳
15.0 秒   客户端发送 /heartbeat
15.2 秒   收到匹配的 200 应答，从现在开始再等 15 秒
30.2 秒   客户端发送第二次心跳
35.2 秒   若一直没收到有效应答，客户端判定超时并结束本次连接
38.2 秒   若开启重连，开始下一次连接尝试
```

以上为示意时间。收到匹配的 500 应答会提前进入失败流程。配套客户端在连接仍打开时会以 `4000`、`Heartbeat failed` 主动关闭，立即触发本地 `onClose`，其中 `wasClean` 为 `false`。其他未完成请求以 `CONNECTION_CLOSED` 结束，不会自动重发。配置重连后原本地订阅保留，新连接会重新安排心跳。调用 `client.destroy()` 会取消定时器和重连。

### 自动应答示例

以下五个心跳示例均可分别保存为 `.mjs` 文件，用 `node 文件名.mjs` 直接运行。短间隔只用于本地观察。

自动应答固定返回 `statusCode: 200` 和 `data: { pong: true }`。客户端周期心跳的结果由内部消费，想查看内容时可再手动发送一次同路径请求。示例先等待约两个周期，观察服务端记录的 `clientId`，再手动发起一次探测。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';
import { setTimeout as delay } from 'node:timers/promises';

const server = new WSServer({
  host: '127.0.0.1', port: 0, path: '/ws',
  heartbeat: { path: '/heartbeat' },
});
let client;
try {
  await server.ready;
  client = new WS({
    serviceUrl: 'ws://127.0.0.1:' + server.address().port + '/ws',
    heartbeat: { path: '/heartbeat', interval: 0.2, timeOut: 1 },
    onClose: info => console.log('连接关闭', info.code),
  });
  await delay(550);
  console.log('已收到周期心跳', Boolean(server.getClients()[0]?.clientId));
  const reply = await client.send({ path: '/heartbeat', timeOut: 2 });
  console.log(reply.statusCode, reply.data.pong); // 200 true
} finally {
  client?.destroy();
  await server.destroy();
}
```

如果在同一实例上再执行 `server.route('/heartbeat', handler)` 会同步抛出 `ROUTE_DUPLICATE`。`server.remove('/heartbeat')` 返回 `false`。切换到下面的自定义方案时，应移除构造参数中的同名自动心跳配置。

### 自定义应答示例

自定义心跳是普通路由，可以读取报文头、记录最后活跃时间、返回自定义数据。配套客户端依据匹配成功的 `200` 应答判定心跳成功，业务数据不必包含 `pong`。客户端周期探测不会将应答作为推送转交给 `client.on()`。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';
import { setTimeout as delay } from 'node:timers/promises';

const lastSeen = new Map();
const server = new WSServer({
  host: '127.0.0.1', port: 0, requestTimeoutMs: 500,
  onClose: ({ connectionId }) => lastSeen.delete(connectionId),
});

server.route('/health', ({ connectionId, headers, data }) => {
  const now = Date.now();
  lastSeen.set(connectionId, now);
  console.log('探测', headers.App, data.region, now);
  return { data: { healthy: true, serverTime: now } };
});

let client;
try {
  await server.ready;
  client = new WS({
    serviceUrl: 'ws://127.0.0.1:' + server.address().port,
    heartbeat: {
      path: '/health', interval: 0.2, timeOut: 1,
      headers: { App: 'console' }, data: { region: 'east' },
    },
  });
  await delay(750);
  console.log('最近发送心跳的连接数', lastSeen.size); // 本例为 1
} finally {
  client?.destroy();
  await server.destroy();
}
```

如果业务希望连接保持在线，依赖暂时不可用时可以返回 `{ data: { healthy: false } }`，并由业务另行查询或推送状态。若希望客户端断开，则可返回 `{ statusCode: 500, data: { message: '暂不可用' } }`。自定义心跳受并发上限和超时约束，业务繁忙时的 `REQUEST_LIMIT` 或 `REQUEST_TIMEOUT` 也会导致心跳失败。

### 重连示例

本例让第一次心跳返回 500，下一次成功。可观察到客户端 `onClose` 的关闭码 `4000`、两次 `init`，以及服务端分配的两个不同 `connectionId`。服务恢复后，原客户端实例可以继续发送请求。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const ids = [];
const server = new WSServer({
  host: '127.0.0.1', port: 0,
  onConnect: ({ connectionId }) => ids.push(connectionId),
});
let attempts = 0;
server.route('/probe', () => {
  attempts += 1;
  if (attempts === 1) return { statusCode: 500, data: { message: '模拟故障' } };
  return { data: { pong: true } };
});

let client, timer;
try {
  await server.ready;
  await new Promise((resolve, reject) => {
    timer = setTimeout(() => reject(new Error('等待重连超时')), 5000);
    let opened = 0;
    client = new WS({
      serviceUrl: 'ws://127.0.0.1:' + server.address().port,
      heartbeat: { path: '/probe', interval: 0.2, timeOut: 1 },
      reconnectInterval: 0.2,
      init() {
        console.log('连接成功次数', ++opened);
        if (opened === 2) resolve();
      },
      onClose: info => console.log('断开', info.code, info.reason),
      onHeartbeatError: reject,
    });
  });
  const reply = await client.send({ path: '/probe', timeOut: 2 });
  console.log('新连接', ids[0] !== ids[1], '服务恢复', reply.data.pong);
} finally {
  clearTimeout(timer);
  client?.destroy();
  await server.destroy();
}
```

### 心跳超时示例

这里让客户端只等 0.3 秒，服务端的自定义心跳处理器需要 2 秒。服务端没有设置 `requestTimeoutMs`，因此会由客户端先判定超时。客户端未开启重连，服务端收到连接关闭事件后会中止自定义处理器的 `signal`。

```js
import { setTimeout as delay } from 'node:timers/promises';
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const server = new WSServer({ host: '127.0.0.1', port: 0 });
server.route('/slow-heartbeat', async ({ signal }) => {
  signal.addEventListener('abort', () => console.log('服务端收到取消信号'), { once: true });
  await delay(2000, undefined, { signal });
  return { data: { pong: true } };
});

let client, timer;
try {
  await server.ready;
  const closed = await new Promise((resolve, reject) => {
    timer = setTimeout(() => reject(new Error('等待心跳超时事件失败')), 4000);
    client = new WS({
      serviceUrl: 'ws://127.0.0.1:' + server.address().port,
      heartbeat: { path: '/slow-heartbeat', interval: 0.1, timeOut: 0.3 },
      onClose: resolve,
      onHeartbeatError: reject,
    });
  });
  console.log(closed.code, closed.reason, closed.wasClean); // 4000 Heartbeat failed false
} finally {
  clearTimeout(timer);
  client?.destroy();
  await server.destroy();
}
```

### 本地心跳准备失败示例

这个例子刻意把循环引用放进心跳 `data`，触发客户端本地 JSON 序列化失败。`onHeartbeatError` 收到一次 `SEND_FAILED`，当前客户端实例随后停用心跳。服务端没有收到这条心跳，普通请求仍可通过原连接完成。需要恢复周期心跳时，应修正数据并重新创建客户端。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const server = new WSServer({
  host: '127.0.0.1', port: 0, heartbeat: { path: '/heartbeat' },
});
server.route('/status', () => ({ data: '仍在线' }));

const invalid = {};
invalid.self = invalid; // 仅用于演示错误，不能序列化为 JSON
let client, timer;
try {
  await server.ready;
  const failure = await new Promise((resolve, reject) => {
    timer = setTimeout(() => reject(new Error('没有收到预期的准备错误')), 3000);
    client = new WS({
      serviceUrl: 'ws://127.0.0.1:' + server.address().port,
      heartbeat: { path: '/heartbeat', interval: 0.1, data: invalid },
      onHeartbeatError: resolve,
    });
  });
  console.log(failure.code); // SEND_FAILED
  console.log((await client.send({ path: '/status', timeOut: 2 })).data); // 仍在线
} finally {
  clearTimeout(timer);
  client?.destroy();
  await server.destroy();
}
```

### 心跳排查

| 现象 | 检查项 |
| --- | --- |
| 服务端没有周期日志 | 只配服务端不会发起心跳。自动应答也不会执行自定义 `route()`。可在浏览器开发者工具的 WebSocket 消息列表查看请求和应答 |
| 每次心跳后立即断开 | 查看对应的 `response` 是否为 500。检查业务路径、`ROUTE_NOT_FOUND`、`REQUEST_LIMIT` 和 `REQUEST_TIMEOUT` |
| 等满 `timeOut` 才断开 | 检查两端通信标识、应答的 `id/clientId/path` 和网络。收到无法匹配的帧不会结算心跳请求 |
| `onHeartbeatError` 没有触发 | 网络超时和 500 看客户端 `onClose`。`onHeartbeatError` 用于本地请求准备失败 |
| 重连后原定向推送返回 `false` | 原 `connectionId` 已失效。通过新一次 `onConnect` 获取标识，重新建立业务映射 |
| 已经关闭客户端但仍看到新连接 | 确认已调用该客户端实例的 `destroy()`。仅在服务端调用 `close()` 时，启用重连的客户端会再次尝试连接 |

## WSServerOptions

构造参数是两种启动配置与公共选项的组合。下表的默认值均指省略属性或传入 `undefined`。不要用 `null` 表示省略。构造后没有动态修改启动参数的方法。

### 启动与握手

| 属性 | 类型 | 必填与默认 | 约束与效果 |
| --- | --- | --- | --- |
| `port` | `number` | 独立模式必填 | 整数 0 到 65535。0 表示动态分配，不接受 `'8080'` 等字符串。与 `server` 互斥 |
| `host` | `string` | 可选，使用 Node.js 默认绑定地址 | 仅独立模式允许，不能全为空白。只供本机使用时显式设为 `'127.0.0.1'` |
| `server` | `http.Server \| https.Server` | 挂载模式必填 | 传入 Node.js 服务实例。挂载时不能同时传 `port` 或 `host`。使用 Express 等框架时传底层 HTTP 服务实例 |
| `path` | `string` | 可选，匹配剩余路径 | 以 `/` 开头。不能含 `?`、`#`、空白或控制字符。`/ws` 和 `/ws/` 不同。客户端 URL 可带查询参数，匹配时会去掉它们 |

**同一宿主挂载多实例。** 每个实例只注册一条握手路径。所有实例共享一个 `upgrade` 监听器，先匹配精确路径，再匹配省略 `path` 的实例。每个精确路径及缺省路径均只能注册一次。最后一个实例销毁时解绑共享监听器。

没有匹配路径且没有其他升级监听器时，服务端断开该套接字。宿主若另有 `upgrade` 监听器，应跳过本包接管的路径，并负责处理或关闭其余请求。参见[同端口多路径](#同端口多路径)。

### 协议与心跳配置

| 属性 | 类型 | 默认值 | 作用 |
| --- | --- | --- | --- |
| `clientCode` | `string` | `p6_platform_ws_console` | 请求必须携带同名、同值的自有 JSON 属性 |
| `serverCode` | `string` | `p6_platform_ws_service` | 每条应答和推送都写入这个属性名及其值。客户端按此识别消息 |
| `heartbeat` | `{ path: string }` | 关闭自动应答 | 传入该对象启用自动应答。不会创建主动探活任务 |
| `heartbeat.path` | `string` | 启用后必填 | 非空白业务路径。固定响应 `{ data: { pong: true } }`。详见[心跳与重连](#心跳与重连) |

`clientCode` 和 `serverCode` 不能是空白字符串，也不能与以下固定字段重名。

```text
body  channelType  clientId  headers  id  origin  path  statusCode
```

这些标识用于识别报文。它们会出现在明文 JSON 中，不能用作身份凭证。

### 大小与发送限制

| 属性 | 类型 | 默认值 | 合法值及行为 |
| --- | --- | --- | --- |
| `maxPayload` | `number` | `1048576`，即 1 MiB | 单条入站消息上限，单位为字节。整数 1 到 2147483647。超限由底层 `ws` 关闭连接，客户端通常看到 1009 |
| `maxBufferedAmount` | `number` | 不限制 | 每条连接独立计算的发送上限，单位为字节。正安全整数。检查值为 `socket.bufferedAmount + Buffer.byteLength(text)`，包括完整 JSON 文本 |
| `overflowPolicy` | `'close' \| 'drop'` | `'close'` | 仅配置 `maxBufferedAmount` 时生效。应答与推送的差别见下表 |

| 超限场景 | `close` | `drop` |
| --- | --- | --- |
| 单连接推送 | 返回 `false`，发起 1013 关闭 | 返回 `false`，跳过当前消息，连接继续使用 |
| 广播 | 对超限连接发起 1013 关闭，继续尝试其余连接 | 跳过超限连接，继续尝试其余连接 |
| 请求应答，包括心跳 | 发起 1013 关闭 | 同样发起 1013 关闭，避免客户端无提示地等待应答 |

只有总和**大于**上限时才触发 `BUFFER_OVERFLOW`。广播返回值不包含被跳过的连接。即使发送队列为空，一条过大的消息本身也能触发上限。参见[限制慢连接](#限制慢连接)。

### 并发与时间限制

| 属性 | 类型 | 默认值 | 合法值及行为 |
| --- | --- | --- | --- |
| `maxPendingRequestsPerConnection` | `number` | 不限制 | 正安全整数。一条连接上同时执行的业务处理器数量上限 |
| `maxPendingRequests` | `number` | 不限制 | 正安全整数。当前实例跨连接的业务处理器总数上限，不与同端口其他实例共用 |
| `requestTimeoutMs` | `number` | 不限时 | 整数 1 到 2147483647，单位毫秒。单次路由处理的等待上限，不含网络往返 |
| `shutdownTimeoutMs` | `number` | `3000` | 整数 0 到 30000，单位毫秒。`destroy()` 等待连接关闭握手的上限，0 表示立即终止 |

正安全整数指 1 至 `Number.MAX_SAFE_INTEGER`。两级并发上限中任一已满时，下一条业务请求不排队、不执行处理器，直接返回 500 并报告 `REQUEST_LIMIT`。

超时会触发 `signal` 的 `abort` 事件，并通过 `onError` 报告 `REQUEST_TIMEOUT`。仍可发送时，客户端收到 500。处理器完成后会再次检查截止时间，以防同步工作阻塞定时器。超时无法抢占同步执行的代码。

**业务处理器真正退出才释放名额。** 超时、断开或销毁会发出取消信号。忽略信号且一直不结束的处理器会持续占用名额，即使原连接已断开。耗时操作应传递 `signal`，例如 `fetch(url, { signal })`。参见[取消耗时任务](#取消耗时任务)。

## 生命周期回调

三个回调都是 `WSServerOptions` 的可选属性。默认均不注册。传入非函数值将导致 `INVALID_OPTIONS`。业务回调的返回值不作为协议应答。

### onConnect

`onConnect?: (client: WSClient, handshake: IncomingMessage) => void`

| 参数 | 含义 |
| --- | --- |
| `client` | 新连接快照，含 `connectionId`，此时通常还没有 `clientId` |
| `handshake` | Node.js 升级请求，可读 `url`、`headers` 和 `socket.remoteAddress` 等信息 |

握手成功、连接已登记、消息监听器已安装后触发。可以立即向此连接推送。握手已经完成，异步回调也不会阻塞后续请求执行。因此，不能假设 `onConnect` 内的异步初始化在第一条消息到达前已经结束。

### onClose

`onClose?: (client: WSClient, code: number, reason: string) => void`

| 参数 | 含义 |
| --- | --- |
| `client` | 断开时的连接快照。服务端已将它从在线列表移除 |
| `code` | 底层连接报告的关闭码，可能显示为异常断开码 1006 |
| `reason` | 对端回送的原因字符串，可能为空。不能假定与调用 `close()` 时传入的值相同 |

适合按 `connectionId` 清理缓存和订阅关系。发起关闭握手时不会立即调用此回调。`onConnect` 和 `onClose` 抛出的同步异常或返回的 Promise 拒绝都会上报 `CALLBACK_FAILED`。

### onError

`onError?: (error: WSServerError, client?: WSClient) => void`

| 参数 | 含义 |
| --- | --- |
| `error` | [服务端错误](#wsservererror)，可按 `code` 分支处理，底层异常见 `cause` |
| `client` | 关联连接的快照。监听失败等实例级错误没有对应连接，此时是 `undefined` |

回调本身的同步异常和异步拒绝会被隔离，避免递归上报，也不会阻塞原请求的错误应答。需要自行处理日志写入失败。构造参数错误、重复注册和主动推送编码失败等同步调用错误应使用 `try/catch` 捕获。

```js
// 把这些属性传给 new WSServer({ ...callbacks, port: 8080 })。
const sessions = new Map();
const callbacks = {
  onConnect({ connectionId }, handshake) {
    sessions.set(connectionId, { since: Date.now(), address: handshake.socket.remoteAddress });
  },
  onClose({ connectionId }, code, reason) {
    sessions.delete(connectionId);
    console.log('连接结束', connectionId, code, reason);
  },
  onError(error, client) {
    const scope = client?.connectionId ?? 'server';
    if (error.code === 'REQUEST_LIMIT') console.warn('并发已满', scope);
    else console.error(scope, error.code, error.message);
  },
};
```

## 业务类型

### WSClient

`getClients()` 和生命周期回调返回的连接快照。业务代码更改快照不会写回服务端。

| 属性 | 类型 | 必有 | 由谁产生、什么时候有效 |
| --- | --- | --- | --- |
| `connectionId` | `string` | 是 | 服务端为每次连接生成的 UUID。从握手完成起可用，关闭后失效。用于 `push()` 和 `close()` |
| `clientId` | `string` | 否 | 最近一条有效请求携带的值。首条请求前为 `undefined`，后续可能改变。配套客户端重连会重新生成 |

同一用户开两个标签页通常有两条连接。两个标识都不能直接当作已认证的业务用户 ID。需要跨连接通知用户时，由业务维护用户和当前连接标识之间的映射。

### WSHandler

`type WSHandler = (request: WSRequest) => WSReply | Promise<WSReply>`

只有一个必填参数 `request`。返回 [WSReply](#wsreply) 或解析为它的 Promise。没有数据时返回 `{ data: null }`。同步抛错、异步拒绝、返回值不能编码这三种情况都会触发服务端错误处理。

同一连接的多个处理器可以同时运行。服务端在进入业务逻辑前保存 `id`、`clientId`、`path`，即使请求乱序完成，客户端也能将应答匹配到对应的 `send()`。

### WSRequest

路由处理器的入参。以下八个属性均由服务端提供。报文只经过结构校验，`data` 的业务结构仍需处理器自行检查。

| 属性 | 类型 | 来源与用途 |
| --- | --- | --- |
| `connectionId` | `string` | 服务端本地连接标识，适合向当前请求方推送进度 |
| `clientId` | `string` | 当前请求中的非空白标识，原样回填到应答 |
| `id` | `string` | 当前请求的非空白标识，区分同一路径上的多个并发请求 |
| `path` | `string` | 精确匹配 `route()` 的业务路径 |
| `origin` | `string` | 报文声明的来源，可能为空。与 HTTP 握手头 `Origin` 分开处理 |
| `headers` | `Record<string, string>` | P6 业务请求头。允许空对象，值须为字符串 |
| `data` | `unknown` | JSON 文本解码后的 `body`，允许 `null`。不会对字符串再次解析 JSON |
| `signal` | `AbortSignal` | 当前业务调用的取消信号。请求超时、连接断开或服务销毁时中止。未写入网络报文 |

### WSReply

处理器返回的业务应答对象。协议中的 `id`、`clientId`、`path` 和 `channelType` 由服务端补齐。

| 属性 | 类型 | 必填或默认 | 说明 |
| --- | --- | --- | --- |
| `data` | `unknown` | 必填 | 映射到 `body`。可以是对象、数组、字符串、数字、布尔值或 `null`。避免 `undefined`、循环引用和无法直接序列化的 `BigInt` |
| `headers` | `Record<string, string>` | 默认 `{ ContentType: 'application/json' }` | 自定义字段与默认头合并。同名的 `ContentType` 可以覆盖默认值 |
| `statusCode` | `200 \| 500` | 默认 `200` | 200 让配套客户端的 `send()` 成功，500 使其以 `SERVER_ERROR` 拒绝，可读 `error.response.data` |

```js
server.route('/orders/cancel', ({ data }) => {
  if (!Number.isInteger(data?.id)) {
    return { statusCode: 500, data: { code: 'INVALID_ORDER_ID', message: '需要整数订单号' } };
  }
  return { data: null, headers: { Order: String(data.id) } };
});
```

业务主动返回 500 不会触发服务端 `onError`。此时 `data` 中的内容会原样发给客户端，不要放入内部堆栈或凭据。

### WSPush

`interface WSPush extends WSReply`。供 `push()` 和 `broadcast()` 使用，发送时使用 `channelType: 'sse'`。这是 P6 在 WebSocket 内定义的推送通道。

| 属性 | 类型 | 必填或默认 | 说明 |
| --- | --- | --- | --- |
| `path` | `string` | 必填 | 原样匹配客户端 `client.on(path, listener)` 的订阅路径 |
| `data` | `unknown` | 必填 | JSON 可序列化的推送内容 |
| `headers` | `Record<string, string>` | 默认带 `ContentType` | 可传事件来源、版本号等字符串元数据 |
| `statusCode` | `200 \| 500` | 默认 `200` | 推送回调可直接读取。500 推送不会拒绝其他进行中的 `send()` 请求 |

```js
server.broadcast({
  path: '/jobs/state',
  statusCode: 500,
  headers: { Source: 'scheduler' },
  data: { jobId: 'J-8', state: 'failed' },
});
```

## WSServerError

`class WSServerError extends Error` 是具名导出。服务端使用它进行本地分类，网络上仍使用 P6 的 200 和 500。客户端捕获的是客户端自己的 `WSError`。

### new WSServerError

`new WSServerError(code: WSServerErrorCode, message: string, options?: ErrorOptions)`

| 参数 | 必填 | 作用 |
| --- | --- | --- |
| `code` | 是 | [WSServerErrorCode](#wsservererrorcode) 中的一个错误码 |
| `message` | 是 | 本地诊断信息，类型为 `string` |
| `options` | 否 | 标准 `ErrorOptions` 对象。`options.cause?: unknown` 用来保留原始异常 |

| 实例属性 | 类型 | 说明 |
| --- | --- | --- |
| `name` | `string` | 固定初始化为 `'WSServerError'` |
| `code` | `readonly WSServerErrorCode` | 稳定的错误分类，供分支判断 |
| `message` | `string` | 继承自 `Error` 的诊断文本 |
| `cause` | `unknown`，可选 | 原始异常或被抛出的值。没有提供时通常为 `undefined` |
| `stack` | `string`，可选 | 运行环境提供的本地调用栈 |

### WSServerError.from

`static from(code: WSServerErrorCode, cause: unknown): WSServerError` 将任意捕获值转换为服务端错误，两个参数都必填。

- `cause` 已是当前类的实例时直接返回原对象，保留已有的 `code`。
- `cause` 是普通 `Error` 时取其 `message`，字符串直接用作消息。其他值用传入的 `code` 作为消息。
- 新创建的错误保留原始 `cause`。传入的 `code` 只为未分类值提供类别。

```js
import { WSServerError } from '@baifendian/adhere-util-communication-ws-server';

const original = new Error('库存服务没有响应');
const failure = new WSServerError('HANDLER_FAILED', '查询库存失败', { cause: original });
console.log(failure.name, failure.code, failure.cause.message);
console.log(WSServerError.from('SOCKET_ERROR', failure) === failure); // true
const wrapped = WSServerError.from('HANDLER_FAILED', original);
console.log(wrapped.message, wrapped.cause === original); // 库存服务没有响应 true
```

### WSServerErrorCode

这是 TypeScript 字符串联合类型。表中 `onError` 指服务端回调，`500` 表示在连接仍可发送时返回的 P6 应答码。

| 错误码 | 触发条件 | 从哪里观察、如何处理 |
| --- | --- | --- |
| `INVALID_OPTIONS` | 配置错误、同一宿主重复挂载握手路径 | 构造函数同步抛出。检查 `port/server`、握手路径、回调、时间和大小范围 |
| `INVALID_REQUEST` | 二进制消息、无效 JSON、通信标识或请求结构不符合 P6 | `onError`。忽略该消息，不构造无法关联的应答 |
| `INVALID_RESPONSE` | `data` 无法编码、头值不是字符串、状态码错误或推送路径无效 | `push/broadcast` 同步抛出。路由应答编码失败时触发 `onError` 并返回 500 |
| `ROUTE_NOT_FOUND` | 请求路径既没有业务路由也不是自动心跳 | `onError`，500，`data.message` 为 `Unknown route` |
| `ROUTE_DUPLICATE` | 重复注册或占用自动心跳路径 | `route()` 同步抛出。使用其他路径或先移除已有业务路由 |
| `INVALID_ROUTE` | 路径为空白或处理器不是函数 | `route()` 同步抛出 |
| `REQUEST_TIMEOUT` | 处理器超过截止时间 | `onError`，中止 `signal`，500，消息为 `Request timed out` |
| `REQUEST_LIMIT` | 单连接或实例并发使用量达到上限 | `onError`，500，消息为 `Server busy`。本次未调用处理器 |
| `HANDLER_FAILED` | 处理器抛出未分类异常或 Promise 拒绝 | `onError` 可读 `cause`，500，消息为 `Internal server error` |
| `CALLBACK_FAILED` | `onConnect` 或 `onClose` 执行失败 | `onError`。检查生命周期回调的实现 |
| `BUFFER_OVERFLOW` | 积压字节数与本条文本大小之和超过发送上限 | `onError`。按超限策略跳过或发起 1013 关闭 |
| `SEND_FAILED` | 底层发送同步抛错或异步写入失败 | `onError`。检查关联连接及 `cause`，不能据此推断对端是否已处理 |
| `LISTEN_FAILED` | 独立 HTTP 服务监听出错 | `onError`。启动失败时 `ready` 还会以原始错误拒绝 |
| `SOCKET_ERROR` | 底层 WebSocket 报错 | `onError`。检查协议、入站消息大小和 `cause` |
| `SERVER_DESTROYED` | 开始销毁后继续注册路由 | `route()` 同步抛出。请创建新实例 |

显式抛出的 `WSServerError` 会保留自身分类。业务若只想让客户端看到可读的失败原因，直接返回 `{ statusCode: 500, data: ... }` 更合适。

## 实战示例

下表中的示例相互独立。任选一个代码块保存为 `.mjs` 文件并执行 `node 文件名.mjs`。代码使用本地动态端口，运行结束后自动清理资源。

| 场景 | 可以看到的结果 |
| --- | --- |
| [同端口多路径](#同端口多路径) | 两个服务复用同一 HTTP 端口，销毁其中一个后另一个和 HTTP 仍可用 |
| [自定义通信标识](#自定义通信标识) | 两端使用自定义字段、传入请求头、读取业务错误和未知路由错误 |
| [两个客户端定向推送和广播](#两个客户端定向推送和广播) | A 收到私有通知，A 和 B 都收到公告 |
| [并发与乱序返回](#并发与乱序返回) | 后发的请求先完成，两个调用仍得到各自的结果 |
| [取消耗时任务](#取消耗时任务) | 并发超限、超时中止和归还名额 |
| [限制慢连接](#限制慢连接) | 跳过过大的推送，同一连接继续接收后续消息 |
| [启动失败与释放端口](#启动失败与释放端口) | 区分同步参数错误和异步监听失败，销毁后复用原端口 |

### 同端口多路径

一个宿主同时提供 HTTP 健康检查、订单和库存两个 WebSocket 服务。两个实例都注册 `/name`，结果由握手路径决定。换成已有的 `https.Server` 时，客户端 URL 使用 `wss://`，证书和监听端口由宿主配置。

```js
import { createServer } from 'node:http';
import { once } from 'node:events';
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const http = createServer((_req, res) => res.end('HTTP 正常'));
const orders = new WSServer({ server: http, path: '/orders' });
const stock = new WSServer({ server: http, path: '/stock' });
orders.route('/name', () => ({ data: '订单' }));
stock.route('/name', () => ({ data: '库存' }));

const clients = [];
try {
  http.listen(0, '127.0.0.1');
  await once(http, 'listening');
  const host = '127.0.0.1:' + http.address().port;
  for (const path of ['/orders?app=console', '/stock']) {
    clients.push(new WS({ serviceUrl: 'ws://' + host + path, timeOut: 2 }));
  }
  console.log((await clients[0].send({ path: '/name' })).data); // 订单
  await orders.destroy();
  console.log((await clients[1].send({ path: '/name' })).data); // 库存
  console.log(await (await fetch('http://' + host)).text()); // HTTP 正常
} finally {
  for (const client of clients) client.destroy();
  await Promise.all([orders.destroy(), stock.destroy()]);
  await new Promise(resolve => http.close(resolve));
}
```

### 自定义通信标识

用 `clientCode` 和 `serverCode` 覆盖默认标识，两个方向都需要一致。注意区分业务主动拒绝与找不到处理器。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const codes = { clientCode: 'order_console', serverCode: 'order_service' };
const server = new WSServer({
  ...codes, port: 0, host: '127.0.0.1',
  onError: error => console.log('服务端', error.code),
});
server.route('/lookup', ({ headers, data }) => {
  if (data.id !== 42) return { statusCode: 500, data: { message: '订单不存在' } };
  return { data: { total: 120 }, headers: { Trace: headers.Trace } };
});

let client;
try {
  await server.ready;
  client = new WS({
    ...codes, serviceUrl: 'ws://127.0.0.1:' + server.address().port, timeOut: 2,
  });
  for (const id of [99, 42, 42]) {
    try {
      const result = await client.send({ path: '/lookup', headers: { Trace: 'req-1' }, data: { id } });
      console.log(result.data.total, result.headers.Trace); // 120 req-1
      server.remove('/lookup');
    } catch (error) {
      console.log('客户端', error.code, error.response?.data.message);
    }
  }
} finally {
  client?.destroy();
  await server.destroy();
}
```

三次查询的订单号依次为 99、42、42。第一条业务拒绝只触发客户端 `SERVER_ERROR`。第二条成功后移除路由，第三条同时触发服务端 `ROUTE_NOT_FOUND` 和客户端 `SERVER_ERROR`。

### 两个客户端定向推送和广播

使用请求方的 `connectionId` 定向回答，不依赖 `getClients()` 的顺序。示例在两个客户端都完成第一次请求后再广播，保证两者都已上线。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const server = new WSServer({ host: '127.0.0.1', port: 0 });
server.route('/who', ({ connectionId }) => ({ data: connectionId }));
const clients = [];
try {
  await server.ready;
  const serviceUrl = 'ws://127.0.0.1:' + server.address().port;
  const inbox = { A: [], B: [] };
  for (const name of ['A', 'B']) {
    const client = new WS({ serviceUrl, timeOut: 2 });
    client.on('/notice', event => inbox[name].push(event.data));
    clients.push(client);
  }

  const identify = () => Promise.all(clients.map(c => c.send({ path: '/who' })));
  const [a] = await identify();
  console.log(server.getClients().length); // 2
  console.log(server.push(a.data, { path: '/notice', data: '仅 A 可见' })); // true
  console.log(server.broadcast({ path: '/notice', data: '所有人可见' })); // 2
  await identify(); // 每条连接上前面的推送已先于本次应答发送
  console.log(inbox.A); // ['仅 A 可见', '所有人可见']
  console.log(inbox.B); // ['所有人可见']
  console.log(server.close(a.data, 1000, '完成')); // true
  console.log(server.push(a.data, { path: '/notice', data: '不再发送' })); // false
} finally {
  for (const client of clients) client.destroy();
  await server.destroy();
}
```

### 并发与乱序返回

`Promise.all` 保持输入顺序。服务端通过请求标识关联应答，无需维护先入先出的请求队列。

```js
import { setTimeout as delay } from 'node:timers/promises';
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const server = new WSServer({ host: '127.0.0.1', port: 0 });
server.route('/work', async ({ data, signal }) => {
  await delay(data.ms, undefined, { signal });
  console.log('完成', data.name);
  return { data: data.name };
});

let client;
try {
  await server.ready;
  client = new WS({ serviceUrl: 'ws://127.0.0.1:' + server.address().port, timeOut: 2 });
  const slow = client.send({ path: '/work', data: { name: '慢', ms: 100 } });
  const fast = client.send({ path: '/work', data: { name: '快', ms: 5 } });
  const [a, b] = await Promise.all([slow, fast]);
  console.log(a.data, b.data, a.id !== b.id); // 慢 快 true
} finally {
  client?.destroy();
  await server.destroy();
}
```

### 取消耗时任务

本例将单连接并发上限设为 1，实例总上限设为 4。第一条请求占用名额，第二条业务请求被拒绝，自动心跳仍能应答。超时后 `delay` 响应取消信号并退出，此后可继续处理业务。

```js
import { setTimeout as delay } from 'node:timers/promises';
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const server = new WSServer({
  port: 0, host: '127.0.0.1',
  maxPendingRequestsPerConnection: 1, maxPendingRequests: 4,
  requestTimeoutMs: 300, heartbeat: { path: '/ping' },
  onError: error => console.log('服务端', error.code),
});
server.route('/slow', async ({ signal }) => {
  await delay(2000, undefined, { signal });
  return { data: '不会送达' };
});
server.route('/fast', () => ({ data: '已恢复' }));

let client;
try {
  await server.ready;
  client = new WS({ serviceUrl: 'ws://127.0.0.1:' + server.address().port, timeOut: 3 });
  const send = path => client.send({ path })
    .then(reply => reply.data)
    .catch(error => error.response?.data.message ?? error.code);
  const slow = send('/slow');
  console.log(await send('/fast')); // Server busy
  console.log(await send('/ping')); // { pong: true }
  console.log(await slow);          // Request timed out
  console.log(await send('/fast')); // 已恢复
} finally {
  client?.destroy();
  await server.destroy();
}
```

### 限制慢连接

这里用一条超过上限的推送稳定触发 `drop`，不依赖实际网络拥塞。`maxBufferedAmount` 计算完整编码文本的字节数，中文字符串的字节数会大于它的字符数。

```js
import WSServer from '@baifendian/adhere-util-communication-ws-server';
import WS from '@baifendian/adhere-util-communication-ws';

const server = new WSServer({
  host: '127.0.0.1', port: 0,
  maxBufferedAmount: 1024, overflowPolicy: 'drop',
  onError: error => console.log(error.code),
});
server.route('/sync', () => ({ data: null }));

let client;
try {
  await server.ready;
  client = new WS({ serviceUrl: 'ws://127.0.0.1:' + server.address().port, timeOut: 2 });
  client.on('/log', event => console.log('收到', event.data));
  await client.send({ path: '/sync' });
  const [{ connectionId }] = server.getClients();
  console.log(server.push(connectionId, { path: '/log', data: '大'.repeat(500) })); // false
  console.log(server.push(connectionId, { path: '/log', data: '正常' })); // true
  await client.send({ path: '/sync' });
} finally {
  client?.destroy();
  await server.destroy();
}
```

### 启动失败与释放端口

构造时校验参数，实际监听结果由 `ready` 提供。下面先捕获无效参数，再让两个实例竞争同一端口，最后释放并复用端口。

```js
import WSServer, { WSServerError } from '@baifendian/adhere-util-communication-ws-server';

try {
  new WSServer({ port: 0, path: '/ws?invalid=1' });
} catch (error) {
  if (!(error instanceof WSServerError)) throw error;
  console.log(error.code); // INVALID_OPTIONS
}

const host = '127.0.0.1';
const first = new WSServer({ host, port: 0 });
let second, third;
try {
  await first.ready;
  const { port } = first.address();
  second = new WSServer({ host, port, onError: error => console.log(error.code) });
  try {
    await second.ready;
  } catch (error) {
    console.log(error.code); // EADDRINUSE，onError 收到 LISTEN_FAILED
  }
  await first.destroy();
  third = new WSServer({ host, port });
  await third.ready;
  console.log('端口已复用', third.address().port === port);
} finally {
  await Promise.all([first.destroy(), second?.destroy(), third?.destroy()]);
}
```

## P6 报文对照

使用原生 WebSocket 或其他语言实现客户端时，每次发送一条完整的 JSON 文本消息。下例展示一次 `/orders/find` 查询。应用层访问 `data`，网络传输使用 `body`。

### 客户端请求

```json
{
  "p6_platform_ws_console": "p6_platform_ws_console",
  "clientId": "client-7",
  "id": "req-42",
  "path": "/orders/find",
  "origin": "https://console.example.com",
  "headers": { "ContentType": "application/json" },
  "body": { "id": 42 }
}
```

`clientId`、`id`、`path` 都必须包含非空白字符。`origin` 必须是字符串，允许为空。`headers` 可以是空对象。`body` 必须存在，允许为 `null`。`connectionId` 和 `signal` 由服务端提供，不需要发送。

### 服务端应答

```json
{
  "p6_platform_ws_service": "p6_platform_ws_service",
  "channelType": "response",
  "clientId": "client-7",
  "id": "req-42",
  "path": "/orders/find",
  "statusCode": 200,
  "headers": { "ContentType": "application/json", "Source": "orders" },
  "body": { "id": 42, "state": "已支付" }
}
```

应答中的 `clientId`、`id`、`path` 必须和请求一致。配套客户端先识别通信标识和通道，再匹配这三个字段。自动心跳也遵循相同格式，只是路径改为配置的心跳路径，成功时 `body` 为 `{ "pong": true }`。

### 服务端推送

```json
{
  "p6_platform_ws_service": "p6_platform_ws_service",
  "channelType": "sse",
  "path": "/progress",
  "statusCode": 200,
  "headers": { "ContentType": "application/json" },
  "body": { "step": "已接单" }
}
```

推送不包含请求 `id` 和 `clientId`。定向推送与广播的报文格式相同，接收范围由调用的服务端方法决定。

### 原生 WebSocket 联调

先运行[浏览器接入](#浏览器接入)中的 `server.mjs`。在本机另一个终端使用 Node.js 22.4+ 运行以下脚本，不依赖配套客户端包。将 `/echo` 改成 `/heartbeat` 可观察自动心跳的原始应答。

```js
const socket = new WebSocket('ws://127.0.0.1:8080/ws');
socket.addEventListener('open', () => {
  socket.send(JSON.stringify({
    p6_platform_ws_console: 'p6_platform_ws_console',
    id: 'req-1', clientId: 'client-1', path: '/echo',
    origin: '', headers: {}, body: { text: 'hello' },
  }));
});
socket.addEventListener('message', event => {
  const frame = JSON.parse(event.data);
  console.log(frame.channelType, frame.path, frame.body);
  if (frame.channelType === 'response' && frame.id === 'req-1') socket.close();
});
socket.addEventListener('error', () => console.error('请检查本地服务和端口'));
```

## 常见问题

| 现象 | 先检查什么 |
| --- | --- |
| HTTP 请求返回 426 | 独立服务只接受 WebSocket 升级。请用 `ws://` 连接，或挂载到提供 HTTP API 的宿主 |
| `await server.ready` 后 `address()` 仍为 `null` | 挂载模式还要由宿主执行 `listen()` 并等待 `listening` 事件 |
| 连接成功但 `send()` 超时 | 对照客户端的 `clientCode/serverCode`、必填字段、字符串请求头及客户端的 `timeOut`。检查服务端 `onError` |
| 返回 `SERVER_ERROR` | 先查看客户端 `error.response?.data`。服务端有错误时对照 [WSServerErrorCode](#wsservererrorcode)，主动业务拒绝不会触发 `onError` |
| 关闭码为 1009 或 1013 | 1009 通常检查入站 `maxPayload`。1013 检查出站 `maxBufferedAmount` 和 `overflowPolicy` |
| `push()` 返回 `true` 但页面没有更新 | 核对订阅是否已注册、路径是否完全相同、是否误用了旧连接。`true` 只确认提交发送 |
| 客户端收到 4000 并反复连接 | 查看[心跳排查](#心跳排查)，核对自动路由、超时单位和重连设置 |
| 连接已经断开但业务仍报告并发已满 | 检查任务是否监听 `signal` 并真正结束。仅发出取消信号不会立即释放业务名额 |
| 业务需要识别同一个用户的多个设备 | 在业务层使用已验证的用户身份关联多个 `connectionId`。断开时逐条清理，重连时重新关联 |

## 内部实现索引

以下内容供维护源码时定位实现。包根入口对外提供上面列出的类和类型。带 `private` 的成员及内部模块函数不属于公开调用接口。

### WSServer 私有属性

| 属性 | 类型 | 维护的状态 |
| --- | --- | --- |
| `http` | `http.Server \| https.Server` | 接收 HTTP 升级请求的自建服务或外部宿主 |
| `transport` | `WebSocketServer` | 使用 `noServer` 模式处理升级及跟踪所属连接 |
| `unmount` | `() => void` | 当前握手路径的注销函数 |
| `routes` | `Map<string, WSHandler>` | 业务路径与处理器的映射，不包含自动心跳 |
| `connections` | `Map<string, Connection>` | 按 `connectionId` 保存内部连接，实际关闭后移除 |
| `pendingCount` | `number` | 当前实例正在执行的处理器数量，初始值 0 |
| `serverCode` | `string` | 已校验的出站标识 |
| `clientCode` | `string` | 已校验的入站标识 |
| `heartbeatPath` | `string \| undefined` | 自动心跳的保留路径 |
| `options` | `WSServerOptions` | 构造参数的浅拷贝，保留宿主及回调引用 |
| `shutdown` | `Promise<void> \| undefined` | 首次销毁创建的任务，后续调用复用该任务 |

内部 `Connection` 包含 `socket: WebSocket`（底层连接）、`client: WSClient`（维护中的连接元数据）、`pending: Set<AbortController>`（尚未退出的处理器各自的取消控制器）。这些对象不会随 `getClients()` 暴露给调用者。

### WSServer 私有方法

| 方法或函数字段 | 返回值 | 职责 |
| --- | --- | --- |
| `reportServerError(error)` | `void` | 将自建服务错误分类为 `LISTEN_FAILED` |
| `report(error, client?)` | `void` | 复制连接快照并调用 `onError`，隔离错误回调自身的失败 |
| `connect(socket, request)` | `void` | 建立连接索引，注册消息、关闭、错误监听，触发连接回调 |
| `notify(client, callback)` | `Promise<void>` | 执行连接或关闭回调并捕获异常 |
| `receive(client, text)` | `Promise<void>` | 解码请求，选择心跳或业务路由，编码应答，发送前重新检查连接 |
| `runHandler(entry, handler, request)` | `Promise<WSReply>` | 检查并发限制，创建取消信号，控制截止时间 |
| `execute(entry, handler, request, controller)` | `Promise<WSReply>` | 执行处理器，在 `finally` 中归还连接及实例的名额 |
| `active(connectionId)` | `Connection \| undefined` | 只返回实例未销毁且套接字仍打开的连接 |
| `send(connectionId, text, response?)` | `boolean` | 检查积压量，按策略提交、跳过或发起关闭。`response` 默认 `false` |
| `stop()` | `Promise<void>` | 注销路径、中止任务、等待关闭握手并释放本实例资源 |

### 内部模块

| 源文件 | 函数 | 返回值与作用 |
| --- | --- | --- |
| `src/options.ts` | `validateOptions(options)` | `void`。在监听前验证宿主、路径、限制和回调 |
| `src/upgrade.ts` | `mount(http, path, upgrade)` | `() => void`。注册宿主的路径，返回卸载函数 |
| `src/protocol.ts` | `nonempty(value)` | `boolean`。判断是否为非空白字符串，保留原值 |
| `src/protocol.ts` | `validateCode(code)` | `void`。检查通信标识是否可用作报文字段名 |
| `src/protocol.ts` | `record(value)` | `boolean`。排除 `null`、数组和非对象值 |
| `src/protocol.ts` | `validHeaders(value)` | `boolean`。校验头对象的值是否都是字符串 |
| `src/protocol.ts` | `decode(text, code, connectionId)` | `Omit<WSRequest, 'signal'>`。解析 JSON，校验标识并映射 `body` 到 `data` |
| `src/protocol.ts` | `encode(code, path, reply, ids?)` | `string`。提供 `ids` 时生成应答，省略时生成推送 |

## 构建与验证

在已安装工作区依赖的仓库中执行。

```sh
cd packages/adhere-util-communication-ws-server
npm run buildpackage
npm test
npm pack --dry-run
```

| 命令 | 作用 |
| --- | --- |
| `npm run buildpackage:cjs` | 生成 `lib` 下的 CommonJS 和类型声明 |
| `npm run buildpackage:esm` | 生成 `es` 下的 ESM、类型声明及模块标记 |
| `npm run buildpackage` | 顺序构建上述两种产物 |
| `npm test` | 先构建，再通过本机随机端口运行真实连接联调、错误处理和资源释放测试 |
| `npm pack --dry-run` | 核对将发布的 README、入口、类型声明及依赖模块，不发布到注册表 |
