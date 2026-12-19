/**
 * @file 定义 Hooks.use 的调用签名、可用配置、返回值以及手动操作类型。
 */
import type { useRequest } from 'ahooks'; // 从 ahooks 公开接口提取配置类型，不引入其运行时代码

/**
 * use hook 的操作类型
 */
export type UseType = 'reset' | 'reload'; // 保留旧接口中的两种操作标记，后台刷新不新增标记

/** 支持显式控制首次请求，未指定 manual 时沿用 defaultArgs 的旧规则。 */
export type UseOptions<T = any, Args extends any[] = any[]> = Pick< // 按结果类型 T 和调用参数元组 Args 选取支持的配置
  NonNullable<Parameters<typeof useRequest<T, Args>>[1]>, // 取 useRequest 的第二个参数类型，去掉可选参数带来的空值
  | 'manual' // 为真时等待手动请求，为假时自动加载，省略时由第二个参数决定
  | 'cacheKey' // 指定多个实例共享数据时使用的字符串键
  | 'cacheTime' // 内置缓存的保留时长，默认五分钟，负一表示不自动回收
  | 'staleTime' // 挂载和后台刷新可直接复用缓存的时长，默认立即过期
  | 'getCache' // 按参数数组读取业务保存的记录，需与 setCache 配套使用
  | 'setCache' // 接收成功值、参数和写入时间，供业务自行存储
  | 'retryCount' // 首次失败后最多重试多少次，负一表示持续重试
  | 'retryInterval' // 指定固定的重试间隔，省略时按指数退避
  | 'debounceWait' // 连续手动调用停止后需要等待的毫秒数
  | 'debounceLeading' // 防抖时是否立即执行第一次调用
  | 'debounceTrailing' // 防抖等待结束后是否执行最后一次调用
  | 'debounceMaxWait' // 连续调用时限制防抖的最长等待时间
  | 'throttleWait' // 两次节流执行之间的时间窗口
  | 'throttleLeading' // 节流窗口开启时是否立即执行
  | 'throttleTrailing' // 节流窗口结束时是否执行末次等待中的调用
  | 'refreshOnWindowFocus' // 窗口聚焦或页面恢复可见时是否自动刷新
  | 'focusTimespan' // 限制连续两次聚焦刷新的最小时间间隔
  | 'pollingInterval' // 从本轮请求和重试结束到下次轮询检查的时间
  | 'pollingWhenHidden' // 页面隐藏时是否继续轮询
  | 'pollingErrorRetryCount' // 连续失败后允许继续轮询的轮数，负一表示不限制
>; // 仅公开本 Hook 支持的请求配置

/**
 * use hook 返回的数据结构
 * @template T - Promise 返回的数据类型
 */
export type UseResult<T = any> = { // 将状态和操作方法绑定到同一业务结果类型
  /** 数据结果 */
  data: T | null; // 成功时为业务数据，失败时按旧接口约定可能保存错误对象
  /** 是否正在加载 */
  isPending: boolean; // 首次加载和手动调用在重试期间保持加载状态
  /** 是否验证失败 */
  isValidate: boolean; // 挂载或手动请求最终失败时置为真，展示数据前应先检查
  /** 操作类型 */
  type: UseType; // 让调用方区分清空重置和保留内容的刷新
  /** 重置函数 */
  reset: (...args: any[]) => Promise<T>; // 沿用宽松的入参约定，清空当前显示并返回整轮请求结果
  /** 重新加载函数 */
  reload: (...args: any[]) => Promise<T>; // 重新请求时保留当前显示，同样等待所有重试结束
  /** 取消当前实例的排队和进行中请求，暂停自动刷新，保留当前显示。 */
  cancel: () => void; // 未完成的手动调用以 AbortError 拒绝，下次 reset 或 reload 可恢复刷新
  /** 更新当前数据和同键缓存。更新函数接收最近的成功数据。 */
  mutate: (next: T | ((prev: T | null) => T)) => void; // 可直接提交成功值，也可根据上次成功值计算新值
}; // 对外提供状态、手动请求、取消和本地更新能力

/**
 * use hook 类型定义
 * @template T - Promise 返回的数据类型
 * @template Args - Promise 函数的参数类型
 */
export type Use = <T = any, Args extends any[] = any[]>( // 由服务函数推断成功结果与参数类型
  p: (...args: Args) => Promise<T>, // 服务函数按原顺序接收参数并异步返回结果
  defaultArgs?: Args, // 指定自动请求参数，显式开启自动请求但未传参数时使用空数组
  options?: UseOptions<T, Args>, // 可按需启用缓存、重试、调度和自动刷新
) => UseResult<T>; // 调用方可以从服务返回值推断数据和操作方法的类型
