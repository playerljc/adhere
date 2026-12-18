import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import test from 'node:test';
import { WebSocket } from 'ws';

import WS from '@baifendian/adhere-util-communication-ws';
import WSServer, {
  WSServer as NamedServer,
  WSServerError,
} from '@baifendian/adhere-util-communication-ws-server';

globalThis.WebSocket ??= WebSocket;
const host = '127.0.0.1';

function deferred() {
  let resolve, reject;
  const promise = new Promise((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

async function setup(t, options = {}) {
  const server = new WSServer({ port: 0, host, ...options });
  const clients = [];
  t.after(async () => {
    for (const client of clients) client.destroy();
    await server.destroy();
  });
  await server.ready;
  const serviceUrl = 'ws://' + host + ':' + server.address().port + (options.path ?? '/');
  function connect(extra = {}) {
    const { serverCode, clientCode } = options;
    const client = new WS({ serviceUrl, serverCode, clientCode, timeOut: 2, ...extra });
    clients.push(client);
    return client;
  }
  return { server, connect, serviceUrl };
}

function check(name, fn) {
  test(name, { timeout: 6000 }, fn);
}

check('custom codes, concurrent responses and client metadata', async (t) => {
  const { server, connect } = await setup(t, { serverCode: 'service', clientCode: 'web' });
  const gate = deferred();
  server.route('/echo', async (req) => {
    const { data, headers, origin } = req;
    if (data.first) await gate.promise;
    req.id = 'mutated';
    return { data, headers: { ...headers, origin } };
  });
  const client = connect({ origin: 'example' });
  const first = client.send({ path: '/echo', data: { first: true } });
  const second = await client.send({ path: '/echo', headers: { test: 'ok' } });
  gate.resolve();
  const reply = await first;
  assert.equal(reply.data.first, true);
  assert.notEqual(reply.id, second.id);
  assert.equal(reply.clientId, second.clientId);
  assert.equal(second.headers.test, 'ok');
  assert.equal(second.headers.origin, 'example');
  assert.equal(server.getClients()[0].clientId, second.clientId);
});

check('push before first request, broadcast, snapshots and reconnect', async (t) => {
  const opened = [],
    closed = [],
    welcome = deferred(),
    again = deferred();
  const { server, connect } = await setup(t, {
    onConnect(client) {
      opened.push(client);
      server.push(client.connectionId, { path: '/news', data: 'hello' });
    },
    onClose(client, code, reason) {
      closed.push({ client, code, reason });
    },
  });
  server.route('/sync', () => ({ data: null }));
  const seenA = [],
    seenB = [];
  const clientClosed = deferred();
  const a = connect({ reconnectInterval: 0.02, onClose: clientClosed.resolve });
  a.on('/news', ({ data }) => {
    seenA.push(data);
    if (data === 'hello') (opened.length === 1 ? welcome : again).resolve();
  });
  await welcome.promise;
  const [initial] = server.getClients();
  assert.equal(initial.clientId, undefined);
  const id = initial.connectionId;
  initial.connectionId = 'wrong';
  const b = connect();
  b.on('/news', ({ data }) => seenB.push(data));
  const sync = () => Promise.all([a.send({ path: '/sync' }), b.send({ path: '/sync' })]);
  await sync();
  const before = server.getClients()[0];
  assert.equal(server.push(id, { path: '/news', data: 1 }), true);
  assert.equal(server.broadcast({ path: '/news', data: 2 }), 2);
  await sync();
  assert.deepEqual(seenA, ['hello', 1, 2]);
  assert.deepEqual(seenB, ['hello', 2]);
  assert.equal(server.close(id, 4001, 'retry'), true);
  await again.promise;
  await sync();
  assert.equal((await clientClosed.promise).reason, 'retry');
  assert.deepEqual(closed[0].client, before);
  assert.equal(closed[0].code, 4001);
  assert.equal(server.close(id), false);
  assert.equal(server.push(id, { path: '/news', data: 'stale' }), false);
  assert.equal(server.getClients().length, 2);
  assert.ok(
    server.getClients().every((c) => c.connectionId !== id && c.clientId !== before.clientId),
  );
});

check('automatic and custom heartbeat routes', async (t) => {
  const { server, connect } = await setup(t, { heartbeat: { path: '/auto' } });
  assert.throws(() => server.route('/auto', () => ({ data: 1 })), /Duplicate/);
  assert.equal(server.remove('/auto'), false);
  let beats = 0;
  const received = deferred();
  server.route('/custom', () => {
    if (++beats === 2) received.resolve();
    return { data: null };
  });
  const client = connect({ heartbeat: { path: '/custom', interval: 0.02, timeOut: 1 } });
  assert.deepEqual((await client.send({ path: '/auto' })).data, { pong: true });
  await received.promise;
});

check('removed, failed and malformed replies produce controlled errors', async (t) => {
  const errors = [];
  const { server, connect } = await setup(t, { onError: (e) => errors.push(e) });
  server.route('/removed', () => ({ data: 1 }));
  assert.equal(server.remove('/removed'), true);
  server.route('/fail', async () => {
    throw new Error('private detail');
  });
  server.route('/bad', () => ({ data: 1n }));
  server.route('/empty', () => ({ data: { toJSON: () => undefined } }));
  server.route('/business', () => ({ statusCode: 500, data: 'declined' }));
  const client = connect();
  for (const path of ['/removed', '/fail', '/bad', '/empty', '/business']) {
    await assert.rejects(client.send({ path }), (e) => {
      assert.equal(e.code, 'SERVER_ERROR');
      assert.equal(e.response.statusCode, 500);
      if (path === '/business') assert.equal(e.response.data, 'declined');
      assert.doesNotMatch(JSON.stringify(e.response.data), /private detail/);
      return true;
    });
  }
  assert.deepEqual(
    errors.map((error) => error.code),
    ['ROUTE_NOT_FOUND', 'HANDLER_FAILED', 'INVALID_RESPONSE', 'INVALID_RESPONSE'],
  );
  assert.equal(errors[1].cause.message, 'private detail');
});

check('invalid frames are isolated from later requests', async (t) => {
  const errors = [];
  const { server, serviceUrl } = await setup(t, { onError: (e) => errors.push(e) });
  let calls = 0;
  server.route('/ping', () => ({ data: ++calls }));
  const socket = new WebSocket(serviceUrl);
  await once(socket, 'open');
  const frame = {
    p6_platform_ws_console: 'p6_platform_ws_console',
    path: '/ping',
    headers: {},
    origin: '',
    id: '1',
    clientId: 'a',
    body: {},
  };
  socket.send('{');
  socket.send(Buffer.from(JSON.stringify(frame)));
  socket.send(JSON.stringify({ ...frame, headers: { bad: 1 } }));
  socket.send(JSON.stringify({ ...frame, p6_platform_ws_console: 'wrong' }));
  socket.send(JSON.stringify(frame));
  const [raw] = await once(socket, 'message');
  assert.equal(JSON.parse(raw).body, 1);
  assert.equal(calls, 1);
  assert.equal(errors.length, 4);
  assert.ok(
    errors.every((error) => error instanceof WSServerError && error.code === 'INVALID_REQUEST'),
  );
  socket.close();
});

check('mount, unmount and preserve HTTP service', async (t) => {
  const http = createServer((_req, res) => res.end('alive'));
  http.listen(0, host);
  await once(http, 'listening');
  const server = new WSServer({ server: http, path: '/ws' });
  const url = 'http://' + host + ':' + http.address().port;
  const client = new WS({ serviceUrl: url.replace('http', 'ws') + '/ws?x=1' });
  t.after(async () => {
    client.destroy();
    await server.destroy();
    http.close();
  });
  server.route('/ping', () => ({ data: 1 }));
  assert.equal((await client.send({ path: '/ping' })).data, 1);
  await server.destroy();
  assert.equal(http.listenerCount('upgrade'), 0);
  assert.equal(server.getClients().length, 0);
  assert.equal(await (await fetch(url)).text(), 'alive');
});

check('CJS, ESM, startup errors and port release', async (t) => {
  assert.equal(NamedServer, WSServer);
  const { WSServer: CJS } = createRequire(import.meta.url)(
    '@baifendian/adhere-util-communication-ws-server',
  );
  assert.throws(() => new CJS({}), /port or server/);
  assert.throws(() => new CJS({ port: 0, serverCode: 'path' }), /Invalid/);
  const { server } = await setup(t);
  const port = server.address().port;
  const conflict = new CJS({ port, host });
  await assert.rejects(conflict.ready, { code: 'EADDRINUSE' });
  await conflict.destroy();
  assert.equal(server.destroy(), server.destroy());
  await server.destroy();
  const next = new CJS({ port, host });
  await next.ready;
  await next.destroy();
  await new CJS({ port: 0, host }).destroy();
});

check(
  'invalid close preserves the connection and pending work cannot reply after shutdown',
  async (t) => {
    const errors = [];
    const { server, connect } = await setup(t, { onError: (error) => errors.push(error) });
    const entered = deferred();
    const release = deferred();
    server.route('/wait', async ({ connectionId }) => {
      entered.resolve(connectionId);
      await release.promise;
      return { data: 'late' };
    });
    const client = connect();
    const rejected = assert.rejects(client.send({ path: '/wait' }), { code: 'CONNECTION_CLOSED' });
    const id = await entered.promise;
    assert.throws(() => server.close(id, 1006), RangeError);
    assert.throws(() => server.close(id, 1000, '长'.repeat(42)), RangeError);
    assert.equal(server.getClients().length, 1);
    await server.destroy();
    release.resolve();
    await rejected;
    assert.equal(server.getClients().length, 0);
    assert.deepEqual(errors, []);
  },
);

check(
  'shared HTTP dispatcher rejects unknown paths and detaches only the requested route',
  async (t) => {
    const http = createServer();
    http.listen(0, host);
    await once(http, 'listening');
    const url = 'ws://' + host + ':' + http.address().port;
    const { WSServer: CJS } = createRequire(import.meta.url)(
      '@baifendian/adhere-util-communication-ws-server',
    );
    const a = new WSServer({ server: http, path: '/a' });
    const b = new CJS({ server: http, path: '/b' });
    const denied = new WebSocket(url + '/missing');
    const client = new WS({ serviceUrl: url + '/b?x=1', timeOut: 1 });
    t.after(async () => {
      client.destroy();
      denied.terminate();
      await Promise.all([a.destroy(), b.destroy()]);
      if (http.listening) http.close();
    });
    assert.equal(http.listenerCount('upgrade'), 1);
    assert.throws(() => new WSServer({ server: http, path: '/a' }), /Duplicate/);
    await once(denied, 'error');
    b.route('/echo', () => ({ data: 'b' }));
    await a.destroy();
    assert.equal((await client.send({ path: '/echo' })).data, 'b');
    await b.destroy();
    assert.equal(http.listenerCount('upgrade'), 0);
    const closed = once(http, 'close');
    http.close();
    await closed;
  },
);

check('external upgrade listener retains ownership of unrelated paths', async (t) => {
  const http = createServer();
  const other = deferred();
  http.on('upgrade', (req, socket) => {
    if (req.url === '/other')
      setImmediate(() => {
        other.resolve(!socket.destroyed);
        socket.destroy();
      });
  });
  const api = new WSServer({ server: http, path: '/p6' });
  http.listen(0, host);
  await once(http, 'listening');
  const client = new WebSocket('ws://' + host + ':' + http.address().port + '/other');
  client.on('error', () => {});
  t.after(async () => {
    client.terminate();
    await api.destroy();
    http.close();
  });
  assert.equal(await other.promise, true);
  await api.destroy();
  assert.equal(http.listenerCount('upgrade'), 1);
});

check(
  'sync and async failures in lifecycle and error callbacks do not interrupt replies',
  async (t) => {
    const seen = [];
    const { server, connect } = await setup(t, {
      onConnect() {
        throw Error('connect');
      },
      async onClose() {
        throw Error('close');
      },
      onError(error) {
        seen.push(error.message);
        if (seen.length % 2) throw Error('sync log');
        return Promise.reject(Error('async log'));
      },
    });
    server.route('/fail', () => {
      throw Error('route');
    });
    const client = connect();
    for (let i = 0; i < 2; i++)
      await assert.rejects(client.send({ path: '/fail' }), { code: 'SERVER_ERROR' });
    await server.destroy();
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepEqual(seen, ['connect', 'route', 'route', 'close']);
  },
);

check('payload and timeout limits reject overflow before binding', async (t) => {
  for (const maxPayload of [0, -1, 1.5, 2 ** 31, 2 ** 32, NaN, Infinity]) {
    assert.throws(() => new WSServer({ port: 0, maxPayload }), /Invalid maxPayload/);
  }
  for (const opt of [
    { maxBufferedAmount: 0 },
    { requestTimeoutMs: 0 },
    { shutdownTimeoutMs: 2 ** 31 },
    { overflowPolicy: 'invalid' },
  ]) {
    assert.throws(() => new WSServer({ port: 0, ...opt }), /Invalid/);
  }
  await setup(t, { maxPayload: 2 ** 31 - 1 });
  const { serviceUrl } = await setup(t, { maxPayload: 1 });
  const socket = new WebSocket(serviceUrl);
  await once(socket, 'open');
  socket.send('12');
  assert.equal((await once(socket, 'close'))[0], 1009);
});

check('request timeout aborts handler and leaves the connection usable', async (t) => {
  const errors = [];
  const { server, connect } = await setup(t, {
    requestTimeoutMs: 40,
    onError: (e) => errors.push(e.message),
  });
  const late = deferred();
  let signal;
  server.route('/slow', (req) => {
    signal = req.signal;
    return late.promise;
  });
  server.route('/fast', () => ({ data: 'ok' }));
  const client = connect();
  await assert.rejects(client.send({ path: '/slow' }), { code: 'SERVER_ERROR' });
  assert.equal(signal.aborted, true);
  late.reject(Error('late rejection'));
  assert.equal((await client.send({ path: '/fast' })).data, 'ok');
  assert.deepEqual(errors, ['Request timed out']);
});

check('disconnect cancels pending work before its timeout', async (t) => {
  const { server, connect } = await setup(t, { requestTimeoutMs: 30000 });
  const started = deferred(),
    cancelled = deferred();
  server.route('/wait', ({ signal }) => {
    signal.addEventListener('abort', cancelled.resolve, { once: true });
    started.resolve();
    return new Promise(() => {});
  });
  const client = connect();
  const rejected = assert.rejects(client.send({ path: '/wait' }), { code: 'DESTROYED' });
  await started.promise;
  client.destroy();
  await Promise.all([cancelled.promise, rejected]);
});

check('drop policy skips oversized pushes but preserves the next message', async (t) => {
  const errors = [];
  const { server, serviceUrl } = await setup(t, {
    maxBufferedAmount: 256,
    overflowPolicy: 'drop',
    onError: (e) => errors.push(e),
  });
  const socket = new WebSocket(serviceUrl);
  await once(socket, 'open');
  const [{ connectionId }] = server.getClients();
  const big = { path: '/news', data: '中'.repeat(100) };
  assert.equal(server.push(connectionId, big), false);
  assert.equal(server.broadcast(big), 0);
  assert.equal(errors.length, 2);
  assert.equal(server.broadcast({ path: '/news', data: 1 }), 1);
  const [raw] = await once(socket, 'message');
  assert.equal(JSON.parse(raw).body, 1);
  socket.close();
});

check('default overflow policy closes the connection with code 1013', async (t) => {
  const { server, serviceUrl } = await setup(t, { maxBufferedAmount: 64 });
  const socket = new WebSocket(serviceUrl);
  await once(socket, 'open');
  assert.equal(server.broadcast({ path: '/news', data: 'x'.repeat(128) }), 0);
  assert.equal((await once(socket, 'close'))[0], 1013);
});

check('shutdown sends a going-away frame and aborts active requests', async (t) => {
  const { server, connect } = await setup(t);
  const entered = deferred(),
    closed = deferred();
  server.route('/wait', ({ signal }) => {
    entered.resolve(signal);
    return new Promise(() => {});
  });
  const client = connect({ onClose: closed.resolve });
  const rejected = assert.rejects(client.send({ path: '/wait' }), { code: 'CONNECTION_CLOSED' });
  const signal = await entered.promise;
  await server.destroy();
  await rejected;
  assert.equal(signal.aborted, true);
  assert.equal((await closed.promise).code, 1001);
});

check('shutdown deadline terminates a client not reading the close frame', async (t) => {
  const { server, serviceUrl } = await setup(t, { shutdownTimeoutMs: 50 });
  const socket = new WebSocket(serviceUrl);
  await once(socket, 'open');
  socket.pause();
  try {
    const start = performance.now();
    await server.destroy();
    assert.ok(performance.now() - start >= 40);
    assert.equal(server.getClients().length, 0);
  } finally {
    socket.resume();
    socket.terminate();
  }
});

check('queued bytes limit one connection without blocking other recipients', async (t) => {
  let slow;
  const { server, serviceUrl } = await setup(t, {
    maxBufferedAmount: 1024,
    overflowPolicy: 'drop',
    onConnect(client, request) {
      slow ??= request.socket;
    },
  });
  const a = new WebSocket(serviceUrl);
  await once(a, 'open');
  const b = new WebSocket(serviceUrl);
  await once(b, 'open');
  // 暂停底层写入以稳定模拟积压，不依赖操作系统的发送缓冲区大小。
  slow.cork();
  try {
    const message = { path: '/notice', data: 'x'.repeat(512) };
    assert.equal(server.broadcast(message), 2);
    assert.equal(server.broadcast(message), 1);
  } finally {
    slow.uncork();
  }
  const [received] = await once(a, 'message');
  assert.equal(JSON.parse(received).body.length, 512);
  assert.equal(server.broadcast({ path: '/notice', data: 'ok' }), 2);
  a.close();
  b.close();
});

check('drop policy never silently discards a response', async (t) => {
  const { server, connect } = await setup(t, { maxBufferedAmount: 256, overflowPolicy: 'drop' });
  server.route('/large', () => ({ data: 'x'.repeat(512) }));
  const closed = deferred();
  const client = connect({ onClose: closed.resolve });
  await assert.rejects(client.send({ path: '/large' }), { code: 'CONNECTION_CLOSED' });
  assert.equal((await closed.promise).code, 1013);
});

check('invalid startup values fail synchronously without creating a listener', async (t) => {
  const http = createServer();
  for (const options of [
    null,
    { server: null },
    { server: false },
    { server: {} },
    { port: null },
    { port: '8080' },
    { port: -1 },
    { port: 65536 },
    { port: 0.5 },
    { port: 0, server: http },
    { server: http, host },
    ...['/ws?mode=test', '/ws#fragment', '/a b', '/a\tb', null, 123].map((path) => ({
      server: http,
      path,
    })),
    { server: http, shutdownTimeoutMs: 30001 },
    { server: http, maxPendingRequests: 0 },
    { server: http, maxPendingRequestsPerConnection: 1.2 },
  ]) {
    assert.throws(
      () => new WSServer(options),
      (error) => error instanceof WSServerError && error.code === 'INVALID_OPTIONS',
    );
  }
  assert.equal(http.listenerCount('upgrade'), 0);
  await setup(t, { shutdownTimeoutMs: 30000 });
});

check('deadline is enforced even when the event loop cannot run the timer', async (t) => {
  const errors = [];
  const { server, connect } = await setup(t, {
    requestTimeoutMs: 15,
    onError: (e) => errors.push(e),
  });
  let activeSignal;
  server.route('/blocked', ({ signal, data }) => {
    activeSignal = signal;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 35);
    if (data.fail) throw new Error('late failure');
    return { data: true };
  });
  const client = connect();
  for (const fail of [true, false]) {
    await assert.rejects(client.send({ path: '/blocked', data: { fail } }), {
      code: 'SERVER_ERROR',
    });
    assert.equal(activeSignal.aborted, true);
    assert.equal(activeSignal.reason.code, 'REQUEST_TIMEOUT');
  }
  assert.deepEqual(
    errors.map((e) => e.code),
    ['REQUEST_TIMEOUT', 'REQUEST_TIMEOUT'],
  );
});

check(
  'per-connection and instance limits are independent and do not block automatic heartbeats',
  async (t) => {
    const errors = [];
    const { server, connect } = await setup(t, {
      maxPendingRequests: 2,
      maxPendingRequestsPerConnection: 1,
      heartbeat: { path: '/ping' },
      onError: (e) => errors.push(e),
    });
    const a = connect(),
      b = connect(),
      c = connect();
    const entered = [deferred(), deferred()];
    const release = deferred();
    let count = 0;
    server.route('/work', () => {
      entered[count++].resolve();
      return release.promise;
    });
    server.route('/fast', () => ({ data: 1 }));
    const first = a.send({ path: '/work' });
    await entered[0].promise;
    await assert.rejects(a.send({ path: '/fast' }), { code: 'SERVER_ERROR' });
    const second = b.send({ path: '/work' });
    await entered[1].promise;
    await assert.rejects(c.send({ path: '/fast' }), { code: 'SERVER_ERROR' });
    assert.equal((await a.send({ path: '/ping' })).data.pong, true);
    assert.deepEqual(
      errors.map((e) => e.code),
      ['REQUEST_LIMIT', 'REQUEST_LIMIT'],
    );
    release.resolve({ data: 42 });
    await Promise.all([first, second]);
    for (const client of [a, b, c]) assert.equal((await client.send({ path: '/fast' })).data, 1);
  },
);

check('ignoring cancellation retains capacity until the original handler settles', async (t) => {
  const errors = [];
  const { server, connect } = await setup(t, {
    requestTimeoutMs: 35,
    maxPendingRequests: 1,
    onError: (e) => errors.push(e.code),
  });
  const release = deferred();
  server.route('/ignore', () => release.promise);
  server.route('/fast', () => ({ data: 1 }));
  const a = connect();
  await assert.rejects(a.send({ path: '/ignore' }), { code: 'SERVER_ERROR' });
  a.destroy();
  const b = connect();
  await assert.rejects(b.send({ path: '/fast' }), { code: 'SERVER_ERROR' });
  assert.deepEqual(errors, ['REQUEST_TIMEOUT', 'REQUEST_LIMIT']);
  release.resolve({ data: 0 });
  assert.equal((await b.send({ path: '/fast' })).data, 1);
});

check('server errors have stable codes in both module formats', async (t) => {
  const { server } = await setup(t);
  server.route('/registered', () => ({ data: 1 }));
  assert.throws(() => server.route('/registered', () => ({ data: 2 })), {
    code: 'ROUTE_DUPLICATE',
  });
  assert.throws(() => server.broadcast({ path: '/test', data: 1n }), { code: 'INVALID_RESPONSE' });
  await server.destroy();
  assert.throws(() => server.route('/later', () => ({ data: 1 })), { code: 'SERVER_DESTROYED' });
  const cjs = createRequire(import.meta.url)('@baifendian/adhere-util-communication-ws-server');
  assert.throws(
    () => new cjs.WSServer({ port: null }),
    (e) => e instanceof cjs.WSServerError && e.code === 'INVALID_OPTIONS',
  );
});
