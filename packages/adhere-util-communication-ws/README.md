# P6 WebSocket 客户端

`WS` 基于浏览器原生 `WebSocket`。`send()` 像 Axios 一样返回 Promise，`on()` 按业务路径接收服务端推送。每个实例对应一条连接。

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
| `onClose`    | 浏览器报告连接关闭时触发，包括远端断开和本地主动关闭。            |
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

原草稿中的 `serverDestory` 对应 `onClose`，`destory` 回调对应 `onDestroy`。当前通过浏览器的关闭事件感知断线，恢复时由调用方创建新实例并重新订阅。接入应用层心跳前，需要与服务端约定心跳请求、应答和超时判定，再确定心跳间隔与应答超时的配置。

## 报文协议

标识码同时作为 JSON 字段名和值。使用默认值时，请求包含 `"p6_platform_ws_console": "p6_platform_ws_console"`，服务端消息包含 `"p6_platform_ws_service": "p6_platform_ws_service"`。如果指定 `clientCode: 'my_console'`，请求会改为 `"my_console": "my_console"`。自定义 `serverCode` 同理，收发双方需要使用一致的配置。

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
  "headers": { "ContentType": "application/json" },
  "statusCode": 200,
  "body": { "isPoweredOn": false }
}
```

## 本地验证

在包目录运行 `npm test`，构建 CommonJS、ESM 和类型声明，并用模拟 WebSocket 运行协议测试。测试使用 Node.js 20 或以上版本。
