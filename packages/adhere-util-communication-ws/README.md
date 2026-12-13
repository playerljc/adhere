# P6 WebSocket 客户端

`WS` 基于浏览器原生 `WebSocket`。`send()` 返回 Promise，`on()` 按业务路径接收服务端推送。开启自动重连后，可继续使用同一个实例。

## 创建连接

```js
import WS, { WSError } from '@baifendian/adhere-util-communication-ws';

const ws = new WS({
  serviceUrl: 'wss://example.com/ws',
  serverCode: 'p6_platform_ws_service',
  clientCode: 'p6_platform_ws_console',
  timeOut: 30,
  init: () => console.log('WebSocket 已连接'),
  onClose: ({ code, reason, wasClean }) => {
    console.log('WebSocket 已关闭', { code, reason, wasClean });
  },
  onDestroy: () => console.log('WS 实例已主动销毁'),
});
```

| 构造参数     | 含义                                                              |
| ------------ | ----------------------------------------------------------------- |
| `serviceUrl` | 必填，服务端 WebSocket 地址。创建实例时开始连接。                 |
| `serverCode` | 服务端消息标识，默认 `p6_platform_ws_service`。                   |
| `clientCode` | 客户端消息标识，默认 `p6_platform_ws_console`。                   |
| `origin`     | 请求报文中的发送来源，默认取 `window.location.origin`，允许覆盖。 |
| `timeOut`    | 默认请求超时，单位为秒，默认 `30`。`1000` 秒等于 16 分 40 秒。    |
| `init`       | 连接打开并发送仍在有效期内的排队请求后触发。                      |
| `heartbeat` | 可选的 P6 心跳请求，包含 `path`、`interval`（秒），可指定 `data`、`headers` 和 `timeOut`（秒）。默认关闭。 |
| `onHeartbeatError` | 心跳请求在本地准备失败时调用一次，参数为 `WSError`，可通过 `error.cause` 查看原因。 |
| `reconnectInterval` | 可选的重连间隔（秒）。设置后持续重试，直到连接成功或调用 `destroy()`。默认关闭。 |
| `onClose`    | 每条连接结束时触发一次，包括浏览器报告关闭和客户端判定心跳失败。 |
| `onDestroy`  | 首次调用 `destroy()` 时触发。                                     |

## 发送请求

```js
const path = '/console/get/config6';

ws.send({
  path,
  headers: { ContentType: 'application/json' },
  data: {},
  timeOut: 5,
})
  .then(({ statusCode, headers, data }) => {
    console.log(statusCode, headers, data);
  })
  .catch(error => {
    if (error instanceof WSError && error.response) {
      console.error(error.response.statusCode, error.response.data);
      return;
    }
    console.error(error);
  });
```

`path` 为必填的业务路径。`data` 传入可 JSON 序列化的对象，默认 `{}`。`headers` 是 JSON 报文内的请求头，默认包含 `ContentType: 'application/json'`。单次 `timeOut` 覆盖构造配置，从调用 `send()` 开始计时。连接建立期间，请求排队并消耗本次超时时间。

`200` 通过 `.then()` 返回 `{ id, clientId, path, headers, statusCode, data }`。`500` 通过 `.catch()` 返回 `WSError`，并在 `error.response` 中保留同样结构的响应。WebSocket 收发的是 JSON 文本帧，解析外层报文后，`body` 的值会交给调用方作为 `data`。因此 `application/json` 的对象可以直接使用，`text/plain` 的字符串也按原样交付。

| `WSError.code`      | 触发条件                                 |
| ------------------- | ---------------------------------------- |
| `TIMEOUT`           | 在超时时间内未完成请求。                 |
| `CONNECTION_CLOSED` | 连接已经关闭或正处于关闭过程中。         |
| `DESTROYED`         | 实例已主动销毁。                         |
| `SEND_FAILED`       | 请求参数、序列化或原生发送失败。         |
| `INVALID_RESPONSE`  | 匹配到请求的响应缺少有效载荷字段。       |
| `SERVER_ERROR`      | 匹配到请求的响应返回 `statusCode: 500`。 |

## 订阅推送和关闭

```js
const handleConfig = ({ statusCode, data }) => {
  console.log('收到配置推送', statusCode, data);
};

const unsubscribe = ws.on('/console/get/config6', handleConfig);
```

同一路径可以同时用于请求和推送，也可以注册多个回调。每个推送回调收到 `{ path, headers, statusCode, data }`。订阅在客户端本地生效，服务端按业务逻辑决定何时发送推送。

需要取消订阅时，调用 `unsubscribe()`，或调用 `ws.remove('/console/get/config6', handleConfig)`，传入注册时使用的同一个回调。连接不再使用时，调用 `ws.destroy()` 关闭连接并清理待处理请求和订阅。`destroy()` 可以重复调用。

每个推送回调可以独立修改收到的消息。实例已销毁时调用 `on()` 会抛出 `DESTROYED`，连接正在关闭或已关闭且未启用重连时会抛出 `CONNECTION_CLOSED`。两者都是 `WSError`。

原草稿中的 `serverDestory` 对应 `onClose`，`destory` 回调对应 `onDestroy`。

### 心跳和自动重连

```js
const ws = new WS({
  serviceUrl: 'wss://example.com/ws',
  heartbeat: { path: '/heartbeat', interval: 15, timeOut: 5 },
  reconnectInterval: 3,
});
```

`/heartbeat` 是示例路径，需要服务端按下文的 P6 应答协议返回对应请求的成功响应。连接打开 15 秒后发送首次探测，每次收到成功应答后再等 15 秒发送下一次。原生发送失败、收到无效或错误应答，或等待应答超过 5 秒时，客户端关闭该连接并立即通知 `onClose`，关闭信息为 `{ code: 4000, reason: 'Heartbeat failed', wasClean: false }`。省略心跳的 `timeOut` 时使用实例的请求超时。

如果心跳数据含有循环引用等导致本地编码失败，客户端停止该实例的后续探测，并通过可选的 `onHeartbeatError` 回调报告 `SEND_FAILED`。当前连接和业务请求继续工作。修正配置后可创建新实例恢复探测。

两项配置可独立使用。启用重连时，每次断开后等待指定间隔再建立新连接，保留本地推送订阅，每次成功连接都会触发 `init`。旧连接的待处理请求会被拒绝，库不会重放这些请求。等待重连时仍可订阅或取消订阅，调用 `send()` 会以 `CONNECTION_CLOSED` 拒绝；新连接进入握手后，`send()` 恢复排队。`destroy()` 终止心跳和后续重连。未启用重连时，由调用方新建实例并重新订阅。

## 报文协议

标识码同时作为 JSON 字段名和值。使用默认值时，请求包含 `"p6_platform_ws_console": "p6_platform_ws_console"`，服务端消息包含 `"p6_platform_ws_service": "p6_platform_ws_service"`。如果指定 `clientCode: 'my_console'`，请求会改为 `"my_console": "my_console"`。自定义 `serverCode` 同理，收发双方需要使用一致的配置。

### 原始报文字段

#### 服务端发送的 WebSocket 报文（响应与推送）

以下类型描述默认标识码下的 JSON 配置报文。其他业务路径的 `body` 由对应接口约定，例如文本响应可以返回字符串。

```ts
type ServerMessage = {
  // 服务端标识码。字段名和值均取 serverCode。
  p6_platform_ws_service: 'p6_platform_ws_service';
  // 业务路径。响应回填请求的 path，推送用此字段匹配客户端订阅。
  path: string;
  // 业务状态码。200 表示成功，500 表示服务端错误。
  statusCode: 200 | 500;
  // 配置数据。客户端将 body 作为 data 交给请求方或推送回调。
  body: object;
} & (
  | {
      // 对一次客户端请求的响应。
      channelType: 'response';
      // 原样回填请求的连接标识和请求标识。这两个字段仅用于响应。
      clientId: string;
      id: string;
      // WebSocket JSON 报文头。ContentType 表示 body 的内容类型。
      headers: { ContentType: 'application/json' };
    }
  | {
      // 服务端主动推送，按 path 投递。
      channelType: 'sse';
      headers: {
        ContentType: 'application/json';
        // 仅发往播放端的配置推送可带此头，标明变更来自编辑器或定时器。
        'Videowall-Change'?: 'editor' | 'timer';
      };
    }
);
```

#### 客户端发送给服务端的 WebSocket 报文（通常由 console 端发送）

```ts
type ClientRequest = {
  // 客户端标识码。字段名和值均取 clientCode。
  p6_platform_ws_console: 'p6_platform_ws_console';
  // 当前连接的标识。同一连接上的请求共用，重连后重新生成。
  clientId: string;
  // 本次请求的业务路径，来自 send({ path })。
  path: string;
  // 本次请求的唯一标识。服务端在响应中原样回填。
  id: string;
  // WebSocket JSON 报文头。ContentType 默认为 application/json，可由调用方覆盖。
  headers: { ContentType: string };
  // 发送来源。默认取页面的 location.origin，取不到时为空字符串，可通过 origin 配置覆盖。
  origin: string;
  // 请求数据，来自 send({ data })，省略时发送空对象 {}。
  body: object;
};
```

### 客户端发送请求

通常由 console 端调用 `send()` 发送。库为每条连接生成 `clientId`，为每次请求生成 `id`，并将 `data` 写入 `body`。

```json
{
  "p6_platform_ws_console": "p6_platform_ws_console",
  "clientId": "client-1",
  "path": "/console/get/config6",
  "id": "request-1",
  "headers": { "ContentType": "application/json" },
  "origin": "https://console.example.com",
  "body": {}
}
```

### 服务端返回响应

`channelType` 为 `response`。服务端原样回填请求的 `clientId`、`path` 和 `id`，客户端用这三个字段匹配请求。`statusCode` 用 `200` 表示成功，用 `500` 表示服务端错误。

```json
{
  "p6_platform_ws_service": "p6_platform_ws_service",
  "channelType": "response",
  "clientId": "client-1",
  "path": "/console/get/config6",
  "id": "request-1",
  "headers": { "ContentType": "application/json" },
  "statusCode": 200,
  "body": { "isPoweredOn": true }
}
```

### 服务端主动推送

`channelType` 为 `sse`。它是 WebSocket 内的推送通道标识。客户端按 `path` 分发，`id` 和 `clientId` 只在 `response` 报文中使用。

```json
{
  "p6_platform_ws_service": "p6_platform_ws_service",
  "channelType": "sse",
  "path": "/console/get/config6",
  "headers": { "ContentType": "application/json", "Videowall-Change": "editor" },
  "statusCode": 200,
  "body": { "isPoweredOn": false }
}
```

## 本地验证

在包目录运行 `npm test`，构建 CommonJS、ESM 和类型声明，并用模拟 WebSocket 运行协议测试。测试使用 Node.js 20 或以上版本。
