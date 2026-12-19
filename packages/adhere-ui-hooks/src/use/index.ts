/**
 * @file Hooks.use 的入口。管理组件的请求状态和最近一次参数，
 * 协调挂载请求、手动操作、实例级取消、缓存读写与自动刷新。
 */
import { useIsomorphicLayoutEffect } from 'ahooks'; // 在浏览器布局阶段建立订阅，服务端跳过布局副作用
import { useCallback, useEffect, useInsertionEffect, useMemo, useRef, useState } from 'react'; // 将渲染中的配置与已提交的事件处理函数分开

import { getStore } from './cache'; // 按缓存键获取当前实例使用的请求存储
import { abortError, execute } from './execute'; // 复用取消错误和带重试的请求执行逻辑
import { createScheduler } from './schedule'; // 为手动操作创建防抖和节流队列
import type { Use, UseOptions, UseResult, UseType } from './types'; // 仅引入编译时需要的公开类型
import useAutoRefresh from './useAutoRefresh'; // 接入轮询、聚焦和页面恢复可见时的刷新逻辑

const INITIAL = { data: null, isPending: true, isValidate: false, type: 'reset' } as const; // 保留原有加载状态，用于自动请求和手动请求真正开始时
const IDLE = { ...INITIAL, isPending: false }; // 显式手动模式在首次提交之前处于空闲状态
type State<T> = Pick<UseResult<T>, 'data' | 'isPending' | 'isValidate' | 'type'>; // 只把会影响渲染的四个字段放入组件状态
type Source = UseType | 'mount' | 'auto'; // 区分手动操作、挂载请求和后台刷新
type Release = (cancelled?: boolean) => void; // 主动取消需要拒绝本实例的等待，正常完成和卸载只需释放占用

function useCommittedFn<A extends any[], R>(fn: (...args: A) => R) { // 保持方法引用稳定，避免尚未提交的页面提前替换当前服务
  const latest = useRef(fn); // 首次挂载时直接使用本次实现
  useInsertionEffect(() => { // 仅在提交时更新引用，确保子组件的布局副作用也能读到新配置
    latest.current = fn; // 此处只同步引用，不发请求或触发渲染
  }); // 被中断的并发渲染不会改变已显示页面的操作
  return useCallback((...args: A) => latest.current(...args), []); // 已排队的任务也会使用最后一次提交的实现
} // 手动方法和自动请求共用同一提交时机

/**
 * 管理异步请求。manual 优先决定是否自动加载，省略时沿用 defaultArgs 的挂载规则。
 * reset / reload 始终使用本次参数请求，轮询和重新聚焦沿用上一次的参数。
 * @see ./README.md
 */
const useAdhereRequest: Use = <T = any, Args extends any[] = any[]>( // 用 T 表示成功结果，用 Args 保留服务函数的参数顺序和类型
  p: (...args: Args) => Promise<T>, // 业务方提供的异步函数，重试时仍使用同一组参数
  defaultArgs?: Args, // 指定自动加载时的参数，无参请求可传空数组
  options: UseOptions<T, Args> = {}, // 第三个参数可选，兼容原有的一参和两参调用
): UseResult<T> => { // 返回当前状态及可供组件调用的操作方法
  const { cacheKey, staleTime = 0, manual } = options; // 只有显式配置 manual 才覆盖原有的首次请求规则
  const getInitialArgs = useCommittedFn(() => defaultArgs); // 读取已提交的默认参数，避免数组引用变化触发重复请求
  const initialState = manual ? IDLE : INITIAL; // 旧调用省略第二、第三个参数时仍保留原来的初始加载标记
  const [boundKey, setBoundKey] = useState(cacheKey); // 与请求状态一同提交，标明这份数据所属的资源
  const [storedState, setState] = useState<State<T>>(initialState); // 保存已经绑定的资源状态
  const state = boundKey === cacheKey ? storedState : initialState; // 新键首次渲染就隔离旧值，避免业务副作用读到其他资源的数据
  // data 在失败时兼容旧 API 存放错误，不能用作 mutate 的输入。
  const lastData = useRef<{ data: T } | null>(null); // 用独立快照区分每次成功写入，即使前后数据相同也能识别更新
  const requestId = useRef(0); // 用递增编号区分同一组件先后发出的请求
  const scope = useMemo(() => ({ // React 会为切换中的新键保留独立状态，旧页面的请求仍由旧键管理
    key: cacheKey, // 订阅与服务配置使用同一次提交的资源键
    store: null as ReturnType<typeof getStore<T, Args>> | null, // 布局副作用中建立绑定，卸载时断开
    waiting: new Set<() => void>(), // 子组件可能先于本组件建立订阅，按提交顺序暂存其操作
    params: undefined as Args | undefined, // 当前资源最近一次实际执行的参数，空数组也表示已提交
    cancelled: false, // 取消仅影响当前资源
    active: new Set<Release>(), // 保存本资源的所有进行中调用
    accept(data: T) { // 每次切换资源都建立独立的订阅身份，切回同一键时可以重新接收共享结果
      lastData.current = { data }; // 连续两次 mutate 可以读到前一次的写入
      setState((prev) => ({ ...prev, data, isPending: false, isValidate: false })); // 接收成功数据并关闭加载和错误标记
    }, // 发布数据不触发额外请求
  }), [cacheKey]); // 普通渲染保留当前作用域，切换缓存键才重新创建

  const scheduler = useMemo( // 在普通重渲染之间保留尚未执行的调用和计时器
    () => createScheduler({ // 只跟踪会改变调度行为的字段，避免内联 options 造成反复取消
      debounceWait: options.debounceWait, // 防抖延时
      debounceLeading: options.debounceLeading, // 防抖首次触发
      debounceTrailing: options.debounceTrailing, // 防抖末次触发
      debounceMaxWait: options.debounceMaxWait, // 最长等待
      throttleWait: options.throttleWait, // 节流窗口长度
      throttleLeading: options.throttleLeading, // 节流首次触发
      throttleTrailing: options.throttleTrailing, // 节流末次触发
    }), // 仅在配置实际变化时创建新队列
    [ // 只有下列影响调度的配置发生变化时才重建队列
      options.debounceWait, // 防抖等待时长
      options.debounceLeading, // 防抖窗口开始时是否立即执行
      options.debounceTrailing, // 防抖窗口结束时是否执行最后一次调用
      options.debounceMaxWait, // 限制连续输入时最长的等待时间
      options.throttleWait, // 节流窗口的时长
      options.throttleLeading, // 节流窗口开始时是否执行
      options.throttleTrailing, // 节流窗口结束时是否补执行末次调用
    ], // 其余请求选项的变化不打断排队中的操作
  ); // 后续手动调用共用这个调度器
  useIsomorphicLayoutEffect(() => () => scheduler.cancel(), [scheduler, cacheKey]); // 切键、调整调度配置或卸载时清空旧窗口和队列

  const refresh = useAutoRefresh( // 为当前组件建立自动刷新控制器
    options, // 传入轮询间隔、聚焦频率和可见性等设置
    () => run('auto', scope.params!).catch(() => {}), // 使用上一组参数静默刷新，在内部处理后台请求的拒绝
    () => !scope.cancelled && !!scope.params && !scheduler.pending(), // 取消后、首次请求前或手动操作排队时跳过自动刷新
    cacheKey, // 按缓存键隔离计时和连续失败记录
  ); // 请求开始和结束时通过控制器暂停或恢复计时

  function releaseAll(cancelled: boolean) { // 主动取消、切换缓存键和卸载都要结束当前批次
    requestId.current += 1; // 旧请求的失败处理和刷新恢复逻辑不再生效
    const active = scope.active; // 取出当前批次，避免清理期间影响新请求
    scope.active = new Set(); // 隔离仍在等待存储绑定或业务函数同步返回的旧调用
    active.forEach((release) => release(cancelled)); // 主动取消时还要通知每个调用者停止等待
    active.clear(); // 防止旧调用在 finally 中重复释放
  } // 只有最后一位使用者离开时，存储才会停止共享请求的重试

  function onBind(task: () => void) { // 将早于布局订阅的操作放到存储就绪时执行
    scope.waiting.add(task); // 保留调用顺序，防止较晚的父组件操作先发出
    Promise.resolve().then(() => { // 已卸载的实例不会再绑定，必须结束其等待
      if (scope.waiting.delete(task)) task(); // 正常绑定时已清空队列，微任务只负责处理未绑定的情况
    }); // 回调按原资源检查存储，不能访问其他缓存键
  } // 已绑定时无需创建微任务

  const run = useCommittedFn(async (source: Source, args: Args): Promise<T> => { // 所有请求都使用已提交页面的服务和配置
    // 子组件的布局副作用可能先于本组件订阅缓存。
    const active = scope.active; // 固定当前批次，取消后立即重新请求也不会让旧调用恢复
    const current = scope.store; // 固定本轮使用的存储，避免切换键后读到另一份数据
    if (!current) { // 子组件布局期间的调用在绑定时立即按顺序执行
      return new Promise<T>((resolve, reject) => { // 保留原调用者的等待和拒绝结果
        onBind(() => { // 此时要么已经绑定，要么组件已卸载
          if (!scope.store || active !== scope.active) reject(abortError()); // 解绑或取消后不能补发旧操作
          else resolve(run(source, args)); // 继续使用相同参数，跳过重复的防抖和节流检查
        }); // 必须在挂载自动请求判断之前处理
      }); // 异步结果仍由同一请求入口返回
    } // 正常操作直接进入请求流程

    requestId.current += 1; // 仅为真正执行的请求推进编号
    const id = requestId.current; // 保存本轮编号，异步返回时判断是否已被取代
    const force = source === 'reset' || source === 'reload'; // 操作来源决定是否强制请求，与首次加载的 manual 开关无关
    let outcome: 'cached' | 'success' | 'error' = 'cached'; // 缓存命中或结果已过时时，不计入成功或失败轮次
    let request: ReturnType<typeof current.request> | undefined; // 命中新鲜缓存时无需创建请求句柄
    let release: Release | undefined; // 每次等待有独立的释放函数，取消一个实例不会中断其他实例

    refresh.start(); // 暂停下一轮计时，直到本次请求及其重试全部结束
    scope.params = args; // 记录实际执行的参数，阻止重复挂载请求并供后续自动刷新使用
    try { // 让缓存读取和服务调用共用错误处理与资源清理
      if (force) { // 确定执行手动操作后才改变界面状态
        scope.cancelled = false; // 手动请求真正开始后恢复该资源的自动刷新
        setState((prev) => ({ // 从上一帧状态获取可能需要保留的数据
          ...INITIAL, // 清除错误标记并进入加载状态
          type: source, // 告诉界面本次操作是重置还是重新加载
          data: source === 'reload' ? prev.data : null, // reload 保留当前数据，reset 清空当前显示
          isValidate: source === 'reload' && prev.isValidate, // 保留当前数据的错误来源，等待期间只对外隐藏该标记
        })); // 一次提交手动请求的状态变化
      } else { // 挂载和自动刷新先检查缓存
        const beforeRead = lastData.current; // 记住读取前的成功快照，用于判断读取期间是否有新写入
        const cached = current.read(options, args); // 使用本次参数读取内置缓存或业务提供的缓存
        if (id !== requestId.current) throw abortError(); // 自定义读取函数可能同步取消本轮请求或发起下一轮
        if (lastData.current && lastData.current !== beforeRead) return lastData.current.data; // 优先采用读取期间由同键 mutate 发布的值
        if (cached) { // 只有存在缓存记录时才判断新鲜度
          const fresh = // 按写入时间计算当前数据是否仍可直接复用
            staleTime === -1 || (staleTime > 0 && Date.now() - cached.time <= staleTime); // 负一表示始终新鲜，正值表示有效毫秒数，零表示立即过期
          if (fresh) { // 新鲜数据可以直接满足本次读取
            scope.accept(cached.data); // 将缓存值同步到组件和最近成功结果
            return cached.data; // 跳过网络请求，仍会执行 finally 恢复轮询
          } // 未直接返回的缓存需要重新验证
          if (source === 'mount') { // 首次挂载时允许先展示已有的过期数据
            lastData.current = { data: cached.data }; // 在新结果到来之前，更新函数可以基于旧值修改
            setState((prev) => ({ ...prev, data: cached.data, isPending: true })); // 保留旧值并标记正在获取最新数据
          } // 后台刷新保持原有显示状态
        } else if (source === 'mount') { // 从手动切换至自动模式时可能仍处于空闲状态
          setState((prev) => (prev.isPending ? prev : { ...prev, isPending: true })); // 首次请求开始后显示加载，后台刷新仍然静默
        } // 未命中缓存时继续请求
      } // 手动调用和需要重新验证的读取在此汇合

      const handle = current.request(args, options, force, (signal) => // 手动操作创建新请求，自动读取可复用同键进行中的请求
        execute(() => p(...args), options, signal), // 每次尝试都沿用本轮参数，取消信号用于停止等待中的重试
      ); // 取得本轮的结果、有效性检查和释放方法
      request = handle; // 缓存未命中时，错误和清理路径都需检查这次请求的版本
      const data = await new Promise<T>((resolve, reject) => { // 单独结束当前实例的等待，无需业务服务支持物理中断
        handle.promise.then(resolve, reject); // 即使本实例提前取消，也接住底层服务随后返回的成功或失败
        release = (cancelled) => { // 正常结束、卸载或主动取消时只释放本实例的一份占用
          handle.release(cancelled ? scope.accept : undefined); // 有其他实例共用请求时只屏蔽这次订阅的迟到通知
          if (cancelled) reject(abortError()); // 主动取消时立即结束调用方的 Promise
        }; // 其他实例保留自己的等待和重试资格
        if (active === scope.active) active.add(release); // 登记本轮释放函数，供取消和卸载使用
        else release(true); // 服务函数内部同步调用了 cancel，返回句柄后立即释放
      }); // 成功值仍由订阅统一更新，避免手动更新被旧结果覆盖
      if (request.current()) outcome = 'success'; // 只有写入版本仍有效时才重置连续失败次数
      return data; // 即使数据已被更新，也向原调用者返回本次结果
    } catch (error) { // 接收缓存读取异常或最终请求错误
      if (id === requestId.current && (!request || request.current())) { // 同时检查组件请求编号和共享存储版本，避免旧错误覆盖新状态
        outcome = 'error'; // 整轮失败只记一次，供轮询判断是否继续
        if (source !== 'auto') { // 挂载和手动请求的失败需要展示给用户
          setState((prev) => ({ ...prev, data: error as T, isPending: false, isValidate: true })); // 沿用旧接口，将最终错误放入 data 并标记失败
        } // 静默刷新失败时保留原有数据
      } // 已被取代的请求不再影响当前界面
      throw error; // 将拒绝原因保留给等待本轮结果的调用者
    } finally { // 无论命中缓存、成功或失败都执行清理
      if (release && active.delete(release)) release(); // 取消或卸载已释放的调用不再重复扣减占用
      if (id === requestId.current) { // 仅让当前组件最后一轮请求决定下次刷新时间
        // 同键的较新请求可能已取代本轮，旧结果只返回给原调用方。
        if (request && !request.current() && source !== 'auto') { // 处理同键其他实例已发起更新而本实例仍在加载的情况
          setState((prev) => (prev.isPending ? { ...prev, isPending: false } : prev)); // 只结束旧的加载提示，保留已收到的新数据和错误标记
        } // 后台请求没有开启加载提示，无需关闭
        refresh.finish(outcome); // 根据最终结果更新失败次数并安排下一次检查
      } // 较早的请求结束时不重排最新一轮的计时器
    } // 本轮使用的资源和刷新状态已处理完毕
  }); // 所有来源都通过同一个请求入口执行

  useIsomorphicLayoutEffect(() => { // 在浏览器绘制前订阅当前缓存键，避免短暂显示上一键的数据
    const current = getStore<T, Args>(scope.key); // 有键时共享存储，无键时使用当前实例自己的存储
    scope.store = current; // 让手动操作和后台刷新访问这一份存储
    const unsubscribe = current.subscribe(scope.accept); // 同步接收同键请求结果和其他组件的手动更新
    setBoundKey(scope.key); // 新资源绑定完成，与下面的状态更新一起生效
    setState(scope.cancelled ? IDLE : initialState); // 切换键时遵循手动配置，子组件提前取消后也保持空闲
    lastData.current = null; // 新键的更新函数不能读取上个资源的成功值
    // 手动模式可以展示已有的内置缓存，但不能据此启动轮询或聚焦请求。
    const cached = current.read(options); // 未提供请求参数时只尝试读取现有内置记录
    if (cached) scope.accept(cached.data); // 有记录即可显示，无需等待首次网络请求
    scope.waiting.forEach((task) => task()); // 在后续布局副作用提交其他查询之前执行已登记的操作
    scope.waiting.clear(); // 已处理的任务不再由微任务执行
    return () => { // 更换缓存键或组件卸载时解绑旧存储
      scope.store = null; // 阻止新的调用继续访问旧存储
      scope.params = undefined; // 解除绑定后不再沿用上一次的查询条件
      releaseAll(false); // 保持原有卸载语义，已经发出的服务仍可向调用者返回结果
      unsubscribe(); // 停止接收旧缓存键的更新通知
    }; // 本组件清理完毕，其他订阅者仍可使用共享数据
  }, [scope]); // 只在挂载或缓存键变化时重新建立订阅

  useEffect(() => { // 订阅建立后再判断是否需要首次请求
    if (scope.cancelled || scope.params || scheduler.pending()) return; // 用户已提交、排队或取消时不再补发首次请求
    if (manual) { // 允许首次提交前从旧的等待模式切换至显式手动模式
      setState((prev) => (prev.isPending ? { ...prev, isPending: false } : prev)); // 等待手动触发时不显示加载状态
      return; // 传入默认参数也不会自动请求
    } // 仅自动模式继续判断首次请求参数
    const args = getInitialArgs() ?? (manual === false ? ([] as unknown as Args) : undefined); // 显式自动模式允许省略参数，旧调用仍等待手动提交
    if (args) run('mount', args).catch(() => {}); // 挂载和切换资源时按配置自动加载，失败由状态展示
  }, [scope, scheduler, getInitialArgs, run, manual]); // 首次提交前可切换为自动模式，默认参数数组重建不会重复加载

  const reset = useCommittedFn((...args: Args) => scheduler.run(() => run('reset', args))); // 重置经调度后执行，真正发出时才清空显示
  const reload = useCommittedFn((...args: Args) => scheduler.run(() => run('reload', args))); // 重新加载也经过调度，等待期间保留原数据
  const cancel = useCommittedFn(() => { // 仅取消当前实例，不清理缓存或其他组件的等待
    scope.cancelled = true; // 即使在首次挂载副作用前调用也能阻止自动加载
    scheduler.cancel(); // 同时清除防抖和节流中的调用及时间窗口
    refresh.cancel(); // 撤销已安排的轮询，暂停聚焦刷新，直到下一次请求完成
    releaseAll(true); // 立即拒绝正在等待的手动调用，不影响其他实例
    setState((prev) => (prev.isPending ? { ...prev, isPending: false } : prev)); // 只关闭加载标记，保留当前显示和操作类型
  }); // 重复调用不会重复释放同一请求
  const mutate = useCommittedFn((next: T | ((prev: T | null) => T)) => { // 支持直接传入新值或传入基于最近成功值的更新函数
    function apply() { // 将计算和写入放在一起，延迟执行时也能读到最新值
      if (!scope.store) return; // 存储已解绑时忽略写入
      const previous = lastData.current ? lastData.current.data : null; // 尚无成功记录时传入空值，否则保留实际数据
      const data = // 计算最终需要发布的数据
        typeof next === 'function' ? (next as (prev: T | null) => T)(previous) : next; // 函数接收最近成功值，普通值直接使用
      scope.store.mutate(data, scope.params ?? ([] as unknown as Args), options); // 同步更新当前实例与同键订阅者，尚无请求参数时记录空数组
    } // 手动更新只写数据，不调用服务函数
    if (scope.store) apply(); // 已绑定存储时立即发布新值
    else onBind(apply); // 首次布局尚未完成时，等当前资源绑定后按顺序写入
  }); // 保持更新方法引用稳定，便于传给子组件

  return { ...state, isValidate: !state.isPending && state.isValidate, reset, reload, cancel, mutate }; // 加载中隐藏旧失败，取消后恢复当前数据对应的标记
}; // 完成 Hooks.use 的定义

export { clearCache } from './cache'; // 公开清理内置缓存的工具，供 Hooks.clearCache 使用
export type { Use, UseOptions, UseResult, UseType } from './types'; // 集中导出请求接口及相关类型
export default useAdhereRequest; // 保持默认导出，包入口将其挂到 Hooks.use
