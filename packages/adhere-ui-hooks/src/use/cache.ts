/**
 * @file 按 cacheKey 管理缓存、过期时间和订阅，合并同键的自动请求。
 * 通过版本号防止旧响应覆盖新请求或 mutate 写入的数据。
 */
import type { UseOptions } from './types'; // 引入与服务结果和参数匹配的配置类型

type Cached<T, Args extends any[]> = { data: T; params: Args; time: number }; // 每条缓存保存成功值、当次参数和写入时间
type Listener<T> = (data: T) => void; // 用订阅回调标识一个实例，便于单独跳过它取消的那一轮结果
type Flight<T> = { // 描述可供一个或多个组件共同等待的请求
  promise: Promise<T>; // 所有使用者等待同一个最终结果
  controller: AbortController; // 用于取消重试等待，并阻止已放弃的结果写入
  consumers: number; // 记录仍在等待这轮结果的调用数量
  unlimited: boolean; // 标识是否需要在请求被取代时停止无限重试
  skipped?: WeakSet<Listener<T>>; // 某实例取消后，其他实例仍可完成共享请求并接收数据
}; // 这些字段随本轮请求一起保留

// 同一 cacheKey 对应相同的结果和参数类型，不同键允许使用不同的泛型。
const stores = new Map<string, RequestStore<any, any>>(); // 按字符串键保存共享存储，无键的实例不进入此表

/** 有键时跨实例共享，无键时每个 Hook 只持有自己的请求。 */
export function getStore<T, Args extends any[]>(key?: string): RequestStore<T, Args> { // 根据调用方的结果和参数类型取得请求存储
  if (!key) return new RequestStore(); // 未提供有效键时，每次创建独立存储
  const existing = stores.get(key); // 查找其他组件已经建立的同键存储
  if (existing) return existing; // 复用缓存值、订阅列表和进行中的请求
  const store = new RequestStore<T, Args>(key); // 首次使用该键时创建对应存储
  stores.set(key, store); // 注册新存储，供后续同键实例查找
  return store; // 返回刚注册的存储
} // 所有实例均通过这一入口获得存储

export function clearCache(key?: string | string[]) { // 允许清空全部内置缓存，或指定一个或多个键
  if (key === undefined) { // 仅在省略键时执行全量清理
    stores.forEach((store) => store.clear()); // 逐个释放缓存记录和对应的过期计时器
  } else { // 指定键时保留其他资源的缓存
    (Array.isArray(key) ? key : [key]).forEach((k) => stores.get(k)?.clear()); // 将单键统一成数组，忽略从未注册过的键
  } // 空数组不会影响任何已有记录
} // 清理不广播空值，已挂载页面仍保留原数据

class RequestStore<T, Args extends any[]> { // 管理一个资源的缓存、订阅、请求共享和写入顺序
  private readonly key?: string; // 只在跨实例共享时需要资源键
  private readonly listeners = new Set<Listener<T>>(); // 去重保存接收成功数据的订阅回调
  private cached?: Cached<T, Args>; // 保存内置缓存的最近一次成功记录
  private expiresAt = Infinity; // 正数保留时长按写入时刻计算截止时间，避免后台计时器延迟时继续读取旧值
  private timer?: ReturnType<typeof setTimeout>; // 持有当前记录的过期计时器，覆盖时可以撤销
  private flight?: Flight<T>; // 指向可供后续自动请求复用的那一轮调用
  private version = 0; // 每次创建新请求或手动写入时推进版本

  constructor(key?: string) { // 创建共享或实例私有的请求存储
    this.key = key; // 在存储生命周期内固定资源键
  } // 数据和计时器等到第一次写入时再建立

  private disposeIfEmpty() { // 在记录过期或组件解绑后检查能否回收存储
    if (this.key && !this.listeners.size && !this.cached && stores.get(this.key) === this) { // 确认已无订阅和数据，并防止误删后来注册的同键存储
      stores.delete(this.key); // 移除全局映射，释放对空存储的引用
    } // 有订阅或有效缓存时继续保留映射
  } // 私有存储由持有它的组件自行释放

  subscribe(listener: Listener<T>) { // 注册组件接收新数据的回调
    this.listeners.add(listener); // 将回调加入当前资源的通知列表
    return () => { // 返回与本次订阅对应的解绑函数
      this.listeners.delete(listener); // 只移除当前组件的回调
      this.disposeIfEmpty(); // 最后一个订阅者离开后尝试回收空存储
    }; // 在组件清理阶段调用这段逻辑
  } // 建立订阅本身不会发起请求

  private scheduleExpiry() { // 长期缓存分段计时，避免超出单次 setTimeout 的上限后立即过期
    const remaining = this.expiresAt - Date.now(); // 每次按真实时间校准剩余时长
    if (remaining <= 0) return this.clear(); // 到达截止时刻才释放缓存
    this.timer = setTimeout(() => this.scheduleExpiry(), Math.min(remaining, 2_147_483_647)); // 每段不超过有符号 32 位整数上限
  } // 覆盖写入时只需撤销当前这一段定时器

  clear() { // 清除当前资源的内置记录
    clearTimeout(this.timer); // 防止旧计时器稍后又清除新写入的数据
    this.expiresAt = Infinity; // 下次写入前不再检查旧记录的截止时间
    this.cached = undefined; // 下次读取不再命中这条记录
    this.disposeIfEmpty(); // 若也没有订阅者，则从共享表移除
  } // 保留组件订阅以及由业务管理的外部缓存

  read(options: UseOptions<T, Args>, args?: Args) { // 按配置读取记录，将新鲜度判断交给请求入口
    if (!this.key) return; // 无键时不从缓存恢复数据
    if (options.getCache && options.setCache) { // 自定义读写函数成对提供时才切换存储方式
      return args && options.getCache(args); // 有参数时调用业务读取函数，空参数数组也有效
    } // 未知参数时不猜测自定义存储的查询条件
    if (Date.now() >= this.expiresAt) this.clear(); // 即使浏览器尚未执行积压的回调，也不能复用已过期的记录
    return this.cached; // 返回内置记录，尚未写入或已清理时为空
  } // 读取不会延长缓存的保留时间

  private publish(data: T, params: Args, options: UseOptions<T, Args>, flight?: Flight<T>) { // 先写入存储，再通知未取消本次请求的组件
    const version = this.version; // 自定义写入或订阅者可能在回调中同步触发更新
    if (this.key) { // 只有带键的存储需要保留可复用的记录
      const { cacheTime = 300000, getCache, setCache } = options; // 内置记录默认保留五分钟，同时取出自定义读写方法
      const record = { data, params, time: Date.now() }; // 使用实际写入时刻计算后续缓存新鲜度
      if (getCache && setCache) { // 判断是否由业务接管存储
        setCache(record); // 交给自定义写入函数，由业务决定过期和删除方式
      } else { // 未提供配套读写函数时使用内置存储
        clearTimeout(this.timer); // 取消上一条记录的过期任务
        this.cached = record; // 用此次成功结果覆盖内置记录
        this.expiresAt = cacheTime > 0 ? record.time + cacheTime : Infinity; // 正数时长使用绝对截止时间，负一关闭回收
        if (cacheTime === 0) this.timer = setTimeout(() => this.clear(), 0); // 零仍保持异步回收语义
        else if (Number.isFinite(this.expiresAt)) this.scheduleExpiry(); // 仅有限正数需要按截止时间计时
      } // 两种存储方式写入后走同一条通知路径
    } // 无键实例跳过持久保留步骤，仍要更新自身状态
    this.listeners.forEach((listener) => { // 手动写入和下一轮请求仍然通知所有同键订阅者
      if (this.version !== version || flight?.controller.signal.aborted) return; // 回调中被新写入取代或取消的结果不得继续广播
      if (!flight?.skipped?.has(listener)) listener(data); // 每次通知时读取最新取消记录，只过滤主动退出的实例
    }); // 其他实例仍然同步收到数据
  } // 请求成功和手动更新共用这一发布流程

  private invalidate() { // 撤销旧请求写入当前存储的资格
    // 有限次数的重试仍需返回最终结果。失效的无限重试不能一直占用计时器。
    if (this.flight?.unlimited) this.flight.controller.abort(); // 如果旧请求允许无限重试，停止后续的重试等待
    this.flight = undefined; // 后续自动刷新不得再复用已失效的请求
    this.version += 1; // 让所有持有旧版本号的回调识别出数据已更新
  } // 已发出的业务请求仍可向原调用者返回结果

  mutate(data: T, params: Args, options: UseOptions<T, Args>) { // 接收 Hook 已经计算好的手动更新值
    this.invalidate(); // 先使旧请求失效，避免稍后的响应覆盖修改
    this.publish(data, params, options); // 更新缓存并立即通知当前订阅者
  } // 手动写入不会启动新的网络请求

  request( // 创建一次请求或加入可复用的同键请求
    params: Args, // 本次请求的参数，成功后随结果一起缓存
    options: UseOptions<T, Args>, // 本轮使用的缓存和重试配置
    force: boolean, // 手动调用传入真值，要求独立发送请求
    run: (signal: AbortSignal) => Promise<T>, // 仅在需要真正发起请求时执行，接收本轮信号
  ) { // 返回调用方等待结果和释放占用所需的句柄
    // 一次自动请求可由多个组件共同等待。手动操作始终发起自己的请求。
    let flight = this.flight; // 先检查是否已有可以合并的请求
    let version = this.version; // 记录其对应的写入版本，用于后续有效性检查
    if (force || !flight) { // 强制请求或没有可复用请求时开启新一轮
      this.invalidate(); // 禁止先前轮次再写入结果
      version = this.version; // 保存新版本，异步回调只和这个版本比较
      const controller = new AbortController(); // 每一轮独立控制重试等待的取消
      const promise = run(controller.signal) // 将取消信号交给服务执行和重试逻辑
        .then((data) => { // 等待整轮执行成功后再处理缓存
          if (this.version === version && !controller.signal.aborted) { // 只有最新且仍有人需要的请求可以提交数据
            this.publish(data, params, options, flight); // 用原请求判断自定义写入期间是否发生取消
          } // 已过时的成功值跳过写入和广播
          return data; // 即使结果过时也保留原调用者的返回值
        }) // 成功处理完成，失败则沿 Promise 链继续传递
        .finally(() => { // 无论成功还是失败，结束后都应解除复用关系
          if (this.version === version) this.flight = undefined; // 仅清除本轮登记，防止误删后来发起的请求
        }); // 清理本身不改变服务的返回值或错误
      flight = { controller, promise, consumers: 0, unlimited: options.retryCount === -1 }; // 汇总新一轮的状态，随后再为本次调用计数
      // 业务函数可能在返回 Promise 之前同步调用 mutate 或启动下一次请求。
      if (this.version === version) this.flight = flight; // 检查服务同步执行期间是否已被其他写入取代
      else if (flight.unlimited) controller.abort(); // 已失效的无限重试应立即停止等待
    } // 已有可复用请求时无需再次调用服务

    flight.consumers += 1; // 为当前调用者登记一份占用
    return { // 向调用者提供结果、版本检查和释放操作
      promise: flight.promise, // 同一轮的调用者共享最终的 Promise
      current: () => this.version === version, // 延迟到提交状态时再判断版本是否仍然有效
      release: (cancelled?: Listener<T>) => { // 主动取消时额外传入该实例的订阅回调
        flight.consumers -= 1; // 扣除当前调用者，保留其他组件的等待资格
        if (!flight.consumers) { // 只有最后一个调用者离开时才取消本轮
          if (this.flight === flight) this.flight = undefined; // 按对象身份清理，避免影响已经接替它的新请求
          flight.controller.abort(); // 取消剩余重试并阻止迟到的成功值写入
        } else if (cancelled) { // 仍有调用者时保留请求，只屏蔽当前实例的本轮通知
          (flight.skipped ??= new WeakSet()).add(cancelled); // 使用弱引用，避免共享请求延长已卸载实例的生命周期
        } // 正常结束或卸载无需单独过滤通知
      }, // 每个调用者持有独立的释放函数
    }; // 上述句柄只关联取得它时的请求和版本
  } // 后续调用仍可按当前存储状态决定是否合并
} // 每个存储单独维护这些状态，避免不同键相互影响
