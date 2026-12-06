/** @fileoverview 通过模拟浏览器连接验证 WS 的公开接口。 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

/** 通过包的 CommonJS 入口加载客户端和错误类，验证实际构建产物。 */
const { default: WS, WSError } = createRequire(import.meta.url)('..');

const serverCode = 'p6_platform_ws_service';
const path = '/console/get/config6';
const jsonHeaders = { ContentType: 'application/json' };

class FakeWebSocket extends EventTarget {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  static instances = [];

  readyState = FakeWebSocket.CONNECTING;
  sent = [];
  closeCalls = 0;
  sendError = null;

  constructor(url) {
    super();
    this.url = url;
    FakeWebSocket.instances.push(this);
  }

  open() {
    this.readyState = FakeWebSocket.OPEN;
    this.dispatchEvent(new Event('open'));
  }

  send(text) {
    assert.equal(this.readyState, FakeWebSocket.OPEN);
    if (this.sendError) {
      throw this.sendError;
    }
    this.sent.push(JSON.parse(text));
  }

  receive(message) {
    this.dispatchEvent(
      new MessageEvent('message', { data: JSON.stringify(message) })
    );
  }

  /**
   * 派发携带原生关闭字段的事件，供不同 Node 版本运行断线测试。
   * @param {{code?: number, reason?: string, wasClean?: boolean}} details 模拟的关闭详情。
   * @returns {void}
   */
  finishClose(details) {
    this.readyState = FakeWebSocket.CLOSED;
    this.dispatchEvent(
      Object.assign(
        new Event('close'),
        { code: 0, reason: '', wasClean: false },
        details
      )
    );
  }

  close() {
    this.closeCalls += 1;
    this.readyState = FakeWebSocket.CLOSING;
    queueMicrotask(() => this.finishClose({ code: 1000, wasClean: true }));
  }
}

function createWS(t, options = {}) {
  const serviceUrl = 'wss://ws.example.test/console';
  const origin = 'https://page.example.test';
  const previousSocket = Object.getOwnPropertyDescriptor(
    globalThis,
    'WebSocket'
  );
  const previousLocation = Object.getOwnPropertyDescriptor(
    globalThis,
    'location'
  );
  Object.defineProperty(globalThis, 'WebSocket', {
    configurable: true,
    value: FakeWebSocket,
  });
  Object.defineProperty(globalThis, 'location', {
    configurable: true,
    value: { origin },
  });

  let ws;
  t.after(() => {
    ws?.destroy();
    FakeWebSocket.instances.length = 0;
    Object.defineProperty(globalThis, 'WebSocket', previousSocket);
    if (previousLocation) {
      Object.defineProperty(globalThis, 'location', previousLocation);
      return;
    }
    Reflect.deleteProperty(globalThis, 'location');
  });

  ws = new WS({ serviceUrl, timeOut: 1, ...options });
  return { ws, socket: FakeWebSocket.instances.at(-1), serviceUrl, origin };
}

function responseFor(request, overrides = {}, marker = serverCode) {
  return {
    [marker]: marker,
    channelType: 'response',
    clientId: request.clientId,
    id: request.id,
    path: request.path,
    statusCode: 200,
    headers: jsonHeaders,
    body: {},
    ...overrides,
  };
}

test('queues until open and sends the default protocol fields', async t => {
  const init = t.mock.fn();
  const { ws, socket, serviceUrl, origin } = createWS(t, { init });

  const pending = ws.send({ path, data: { floor: 6 } });
  assert.equal(socket.url, serviceUrl);
  assert.equal(init.mock.callCount(), 0);
  assert.deepEqual(socket.sent, []);

  socket.open();
  assert.equal(init.mock.callCount(), 1);
  const [request] = socket.sent;
  const { id, clientId } = request;
  assert.ok(id && clientId);
  assert.deepEqual(request, {
    p6_platform_ws_console: 'p6_platform_ws_console',
    id,
    clientId,
    path,
    origin,
    headers: jsonHeaders,
    body: { floor: 6 },
  });

  socket.receive(responseFor(request, { body: { screenType: 'full' } }));
  assert.deepEqual(await pending, {
    id,
    clientId,
    path,
    statusCode: 200,
    headers: jsonHeaders,
    data: { screenType: 'full' },
  });
});

test('uses custom codes and correlates concurrent responses by client, id and path', async t => {
  const marker = 'my_service';
  const origin = 'https://custom.example.test';
  const { ws, socket } = createWS(t, {
    serverCode: marker,
    clientCode: 'my_console',
    origin,
  });
  socket.open();

  const first = ws.send({
    path,
    headers: { ...jsonHeaders, 'X-Test': 'first' },
  });
  const second = ws.send({ path });
  const [firstRequest, secondRequest] = socket.sent;
  assert.equal(firstRequest.my_console, 'my_console');
  assert.equal(firstRequest.p6_platform_ws_console, undefined);
  assert.equal(firstRequest.origin, origin);
  assert.deepEqual(firstRequest.headers, { ...jsonHeaders, 'X-Test': 'first' });
  assert.equal(firstRequest.clientId, secondRequest.clientId);
  assert.notEqual(firstRequest.id, secondRequest.id);

  const wrongMessages = [
    responseFor(firstRequest),
    responseFor(firstRequest, { [marker]: 'other' }, marker),
    responseFor(firstRequest, { clientId: 'other' }, marker),
    responseFor(firstRequest, { id: 'other' }, marker),
    responseFor(firstRequest, { path: '/other' }, marker),
  ];
  wrongMessages.forEach(message => socket.receive(message));
  socket.receive(responseFor(secondRequest, { body: { order: 2 } }, marker));
  socket.receive(responseFor(firstRequest, { body: { order: 1 } }, marker));
  const responses = await Promise.all([first, second]);
  assert.deepEqual(
    responses.map(response => response.data),
    [{ order: 1 }, { order: 2 }]
  );
});

test('500 rejects with its response and pushes have independent subscriptions', async t => {
  const { ws, socket } = createWS(t);
  socket.open();
  const firstListener = t.mock.fn();
  const secondListener = t.mock.fn();
  const unsubscribe = ws.on(path, firstListener);
  ws.on(path, secondListener);

  const pending = ws.send({ path });
  const [request] = socket.sent;
  const headers = { ContentType: 'text/plain' };
  const push = { statusCode: 200, path, headers, data: 'config changed' };
  const pushMessage = {
    [serverCode]: serverCode,
    channelType: 'sse',
    path,
    headers,
    statusCode: 200,
    body: push.data,
  };
  socket.receive(pushMessage);
  assert.deepEqual(firstListener.mock.calls[0].arguments, [push]);
  assert.deepEqual(secondListener.mock.calls[0].arguments, [push]);

  const body = { message: 'unavailable' };
  socket.receive(responseFor(request, { statusCode: 500, body }));
  await assert.rejects(pending, error => {
    assert.ok(error instanceof WSError);
    assert.equal(error.code, 'SERVER_ERROR');
    assert.deepEqual(error.response, {
      id: request.id,
      clientId: request.clientId,
      path,
      headers: jsonHeaders,
      statusCode: 500,
      data: body,
    });
    return true;
  });
  assert.equal(firstListener.mock.callCount(), 1);
  assert.equal(secondListener.mock.callCount(), 1);

  unsubscribe();
  unsubscribe();
  socket.receive(pushMessage);
  assert.equal(firstListener.mock.callCount(), 1);
  assert.equal(secondListener.mock.callCount(), 2);

  ws.on(path, firstListener);
  unsubscribe();
  socket.receive(pushMessage);
  assert.equal(firstListener.mock.callCount(), 2);
  assert.equal(secondListener.mock.callCount(), 3);

  ws.remove(path, secondListener);
  socket.receive(pushMessage);
  assert.equal(firstListener.mock.callCount(), 3);
  assert.equal(secondListener.mock.callCount(), 3);
});

test('expires queued and sent requests and ignores late responses', async t => {
  const { ws, socket } = createWS(t);
  await assert.rejects(ws.send({ path, timeOut: 0.01 }), { code: 'TIMEOUT' });
  socket.open();
  assert.deepEqual(socket.sent, []);

  await assert.rejects(ws.send({ path, timeOut: 0.01 }), { code: 'TIMEOUT' });
  const [expired] = socket.sent;
  const pending = ws.send({ path });
  const [, current] = socket.sent;
  socket.receive(responseFor(expired, { body: { value: 'old' } }));
  socket.receive(responseFor(current, { body: { value: 'new' } }));
  assert.deepEqual((await pending).data, { value: 'new' });
});

test('closing rejects pending work and reports native close details', async t => {
  const onClose = t.mock.fn();
  const onDestroy = t.mock.fn();
  const { ws, socket } = createWS(t, { onClose, onDestroy });
  socket.open();
  const first = ws.send({ path });
  const second = ws.send({ path });
  const details = { code: 1011, reason: 'server error', wasClean: false };
  socket.finishClose(details);

  await Promise.all([
    assert.rejects(first, { code: 'CONNECTION_CLOSED' }),
    assert.rejects(second, { code: 'CONNECTION_CLOSED' }),
    assert.rejects(ws.send({ path }), { code: 'CONNECTION_CLOSED' }),
  ]);
  assert.equal(onClose.mock.callCount(), 1);
  assert.partialDeepStrictEqual(onClose.mock.calls[0].arguments[0], details);
  assert.equal(onDestroy.mock.callCount(), 0);
});

test('destroy clears queued requests and closes the connection once', async t => {
  const init = t.mock.fn();
  const onDestroy = t.mock.fn();
  const { ws, socket } = createWS(t, { init, onDestroy });
  const pending = ws.send({ path });
  ws.destroy();
  ws.destroy();

  await assert.rejects(pending, { code: 'DESTROYED' });
  await assert.rejects(ws.send({ path }), { code: 'DESTROYED' });
  assert.equal(init.mock.callCount(), 0);
  assert.equal(onDestroy.mock.callCount(), 1);
  assert.equal(socket.closeCalls, 1);
  assert.deepEqual(socket.sent, []);
});

test('encoding and native send failures reject immediately', async t => {
  const { ws, socket } = createWS(t);
  socket.open();
  const circular = {};
  circular.self = circular;
  await assert.rejects(ws.send({ path, data: circular }), {
    code: 'SEND_FAILED',
  });

  socket.sendError = new Error('native send failed');
  await assert.rejects(ws.send({ path }), { code: 'SEND_FAILED' });
});

/**
 * 验证会丢失 body 的数据在发送前被拒绝。
 * @param {import('node:test').TestContext} t 当前测试上下文。
 * @returns {Promise<void>} 请求结果和报文断言完成。
 */
async function rejectsOmittedBody(t) {
  /** 已打开的连接 ws 和用于检查报文的传输替身 socket。 */
  const { ws, socket } = createWS(t);
  socket.open();

  /** 业务对象的自定义序列化结果会让 JSON 忽略整个 body。 */
  const data = {
    /** @returns {undefined} 模拟无法生成 JSON 属性值的载荷。 */
    toJSON: () => undefined,
  };

  await assert.rejects(ws.send({ path, data, timeOut: 0.02 }), {
    code: 'SEND_FAILED',
  });
  assert.deepEqual(socket.sent, []);
}

test(
  'rejects a request before sending when its body would be omitted',
  rejectsOmittedBody
);

/**
 * 验证序列化期间主动销毁能结束当前请求。
 * @param {import('node:test').TestContext} t 当前测试上下文。
 * @returns {Promise<void>} 销毁结果和报文断言完成。
 */
async function rejectsAfterDestroy(t) {
  /** 已打开的连接 ws 和用于检查报文的传输替身 socket。 */
  const { ws, socket } = createWS(t);
  socket.open();

  /** 序列化期间同步销毁连接的业务对象。 */
  const data = {
    /**
     * 在请求编码期间触发主动销毁。
     * @returns {object} 原本可发送的 JSON 对象。
     */
    toJSON() {
      ws.destroy();
      return {};
    },
  };

  await assert.rejects(ws.send({ path, data }), { code: 'DESTROYED' });
  assert.deepEqual(socket.sent, []);
}

test(
  'reports destruction while a request is being encoded',
  rejectsAfterDestroy
);
