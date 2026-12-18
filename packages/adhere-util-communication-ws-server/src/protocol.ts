/** @fileoverview 定义 P6 业务数据结构，校验客户端请求并编码应答和推送。 */
import { WSServerError } from './error.js';

/** 业务处理器返回的应答内容。服务端自动补齐请求关联字段。 */
export interface WSReply {
  /** 映射到报文的 body，必须可序列化为 JSON。无业务数据时传 null。 */
  data: unknown;
  /** 附加响应头，所有值均为字符串。可覆盖默认的 ContentType。 */
  headers?: Record<string, string>;
  /** 默认为 200。应答返回 500 时，原客户端以 SERVER_ERROR 拒绝对应请求。 */
  statusCode?: 200 | 500;
}

/** 主动推送内容。使用 WebSocket 内的 sse 通道，无需关联请求。 */
export interface WSPush extends WSReply {
  /** 客户端订阅的完整业务路径，按原字符串精确匹配。 */
  path: string;
}

/** 通过协议校验后传给路由处理器的请求。业务层仍需校验数据和权限。 */
export interface WSRequest {
  /** 请求超时、连接关闭或服务销毁时中止。业务可将此信号传给支持取消的异步操作。 */
  signal: AbortSignal;
  /** 服务端为当前连接生成的标识，可直接用于 push 和 close。 */
  connectionId: string;
  /** 客户端随请求声明的标识，仅用于协议关联，不能作为身份凭证。 */
  clientId: string;
  /** 本次请求的标识，客户端据此区分同一路径上的并发请求。 */
  id: string;
  /** 请求的业务路径，与 HTTP 升级路径独立。 */
  path: string;
  /** 报文中声明的来源，可能为空，不能替代握手请求的 Origin 校验。 */
  origin: string;
  /** P6 请求头，与 HTTP 握手请求头分开传递。 */
  headers: Record<string, string>;
  /** JSON 解码后的 body，允许为 null，不对字符串做二次解析。 */
  data: unknown;
}

/** 通信标识会作为动态属性名写入报文，须避开这些固定字段。 */
const reserved = new Set([
  'body',
  'channelType',
  'clientId',
  'headers',
  'id',
  'origin',
  'path',
  'statusCode',
]);

/**
 * 判断标识或路径是否包含非空白字符，保留原值用于精确匹配。
 * @param {unknown} value 待检查的值。
 * @returns {boolean} 值是非空白字符串时返回 true。
 */
export function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * 检查动态通信标识是否可用作 P6 报文属性名。
 * @param {string} code 客户端或服务端通信标识。
 * @returns {void}
 * @throws {TypeError} 标识为空白、类型错误或与固定字段重名。
 */
export function validateCode(code: string): void {
  if (!nonempty(code) || reserved.has(code)) throw new TypeError('Invalid P6 code');
}

/**
 * 检查 JSON 对象的基本结构，不检查其内部字段。
 * @param {unknown} value 待检查的值。
 * @returns {boolean} 值为非空且非数组的对象时返回 true。
 */
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 校验协议头，允许空对象。
 * @param {unknown} value 待检查的 headers 字段。
 * @returns {boolean} 值为对象且所有可枚举自有字符串键的值均为字符串时返回 true。
 */
function validHeaders(value: unknown): value is Record<string, string> {
  return record(value) && Object.values(value).every((v) => typeof v === 'string');
}

/**
 * 解析单条文本消息。连接标识只取自服务端，忽略报文中的同名字段。
 * @param {string} text 客户端发送的完整 JSON 文本。
 * @param {string} code 预期的客户端标识，字段名和值必须同时匹配。
 * @param {string} connectionId 接收消息的连接标识。
 * @returns {Omit<WSRequest, 'signal'>} 尚未绑定取消信号的业务请求，已将 body 映射为 data。
 * @throws {SyntaxError} 文本不是合法的 JSON。
 * @throws {TypeError} 客户端标识不匹配，或必填字段缺失、类型不合法。
 */
export function decode(
  text: string,
  code: string,
  connectionId: string,
): Omit<WSRequest, 'signal'> {
  const frame: unknown = JSON.parse(text);
  if (!record(frame) || !Object.hasOwn(frame, code) || frame[code] !== code) {
    throw new TypeError('Invalid P6 client code');
  }
  const { id, clientId, path, origin, headers, body } = frame;
  if (
    !nonempty(id) ||
    !nonempty(clientId) ||
    !nonempty(path) ||
    typeof origin !== 'string' ||
    !validHeaders(headers) ||
    !Object.hasOwn(frame, 'body')
  ) {
    throw new TypeError('Invalid P6 request');
  }
  return { connectionId, id, clientId, path, origin, headers, data: body };
}

/**
 * 编码一条服务端消息。提供请求标识时生成 response，否则生成 sse 推送。
 * @param {string} code 服务端标识，同时作为字段名和字段值。
 * @param {string} path 应答原路径或推送目标路径。
 * @param {WSReply} reply 业务数据、可选响应头和状态码。
 * @param {{ id: string, clientId: string }} [ids] 应答时原样回填的请求标识和客户端标识。
 * @returns {string} 可直接发送的 JSON 文本。
 * @throws {WSServerError} 路径、响应头或状态码无效，或数据无法编码为 JSON。
 */
export function encode(
  code: string,
  path: string,
  reply: WSReply,
  ids?: Pick<WSRequest, 'id' | 'clientId'>,
): string {
  try {
    const { data, headers = {}, statusCode = 200 } = reply;
    if (!nonempty(path) || !validHeaders(headers) || (statusCode !== 200 && statusCode !== 500)) {
      throw new TypeError('Invalid P6 reply');
    }
    const frame = {
      [code]: code,
      channelType: ids ? 'response' : 'sse',
      ...ids,
      path,
      headers: { ContentType: 'application/json', ...headers },
      statusCode,
      body: data,
    };
    // replacer 接收 toJSON 的返回值。只检查外层 body，嵌套对象仍按 JSON 规则省略可选字段。
    return JSON.stringify(frame, function (key, value) {
      if (
        this === frame &&
        key === 'body' &&
        (value === undefined || typeof value === 'symbol' || typeof value === 'function')
      ) {
        throw new TypeError('P6 body must be JSON serializable');
      }
      return value;
    });
  } catch (cause) {
    throw WSServerError.from('INVALID_RESPONSE', cause);
  }
}
