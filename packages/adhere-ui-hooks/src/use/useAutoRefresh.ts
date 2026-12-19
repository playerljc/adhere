/**
 * @file 管理轮询和窗口聚焦触发的静默刷新。根据页面可见性、网络状态
 * 和连续失败次数决定何时刷新，并在配置变化或卸载时清理定时器和监听器。
 */
import { useEffect, useInsertionEffect, useMemo, useRef } from 'react'; // 按缓存键保留控制器，只在提交时更新刷新回调

import type { UseOptions } from './types'; // 沿用公共请求选项类型

type RefreshOptions = Pick< // 限定自动刷新可读取的配置
  UseOptions, // 从请求配置中选取相关字段
  | 'pollingInterval' // 相邻轮询之间的等待时长
  | 'pollingWhenHidden' // 页面隐藏时是否继续轮询
  | 'pollingErrorRetryCount' // 连续轮询失败后的重试次数上限
  | 'refreshOnWindowFocus' // 窗口重新聚焦时是否刷新
  | 'focusTimespan' // 两次聚焦刷新之间的最短间隔
>; // 轮询与聚焦共用这组配置

const visible = () => typeof document === 'undefined' || document.visibilityState !== 'hidden'; // 判断页面是否可见，兼容无文档环境
const online = () => typeof navigator === 'undefined' || navigator.onLine !== false; // 只在浏览器明确离线时暂停刷新

/** 一轮请求包含它的全部重试。只有本轮结束或命中新鲜缓存后才开始下一次计时。 */
export function createAutoRefresh(refresh: () => void, canRefresh: () => boolean) { // 接收静默刷新函数和刷新前的检查函数
  let idle = false; // 首次请求完成前不主动刷新
  let failures = 0; // 记录连续失败的请求轮次
  let interval = 0; // 保存当前轮询间隔，区分主动调速与其他配置更新
  let nextPoll: number | undefined; // 保留已安排的轮询到期时间，重建事件订阅时继续等待剩余时长
  let lastFocus = -Infinity; // 聚焦限频属于当前资源，调整轮询时不能清空
  let lastPoll = -Infinity; // 记录最近一次轮询时刻，合并同一时刻的聚焦事件
  let reschedule: (() => void) | undefined; // 让当前订阅响应请求开始、完成与取消

  function subscribe({ // 根据最新配置建立定时器和事件订阅
    pollingInterval = 0, // 默认不开启轮询
    pollingWhenHidden = true, // 默认允许后台继续轮询
    pollingErrorRetryCount = -1, // 默认不因连续失败而停止轮询
    refreshOnWindowFocus = false, // 默认不监听窗口聚焦
    focusTimespan = 5000, // 默认五秒内只响应一次聚焦刷新
  }: RefreshOptions) { // 每次订阅单独保存本次配置
    const polling = pollingInterval > 0; // 只有正数间隔才启用轮询
    if (interval !== pollingInterval) nextPoll = undefined; // 主动调整间隔时才从头等待
    interval = pollingInterval; // 后续请求完成时使用已提交的轮询状态
    if (!polling) failures = 0; // 关闭轮询后重置连续失败计数
    if (!refreshOnWindowFocus) lastFocus = -Infinity; // 关闭聚焦刷新后不保留旧的限频记录
    if (!polling && !refreshOnWindowFocus) return; // 两个功能都关闭时无需订阅

    let timer: ReturnType<typeof setTimeout> | undefined; // 保存唯一一个待执行的轮询定时器

    function schedule() { // 按当前请求状态重新安排轮询
      clearTimeout(timer); // 避免旧定时器重复触发请求
      if (!polling || !idle || (pollingErrorRetryCount !== -1 && failures > pollingErrorRetryCount)) { // 轮询关闭、请求未结束或已超过失败上限
        nextPoll = undefined; // 下次恢复轮询时重新等待一个完整间隔
        return; // 暂停计时
      } // 正在等待的轮询若仍有效，则沿用其到期时间
      const now = Date.now(); // 一次读取时钟，避免重复订阅时意外推迟轮询
      nextPoll ??= now + pollingInterval; // 只有新一轮才需要确定到期时间
      const remaining = Math.max(0, nextPoll - now); // 订阅更新只等待剩余时间，已到期则立即安排检查
      const limit = 2_147_483_647; // 超过有符号 32 位整数上限会使部分环境的定时器几乎立即触发
      timer = remaining > limit ? setTimeout(schedule, limit) : setTimeout(poll, remaining); // 超长等待分段校准，到期后才发起轮询
    } // 每次只安排下一次检查

    function poll() { // 轮询到期后判断能否发送请求
      if (!online() || (!pollingWhenHidden && !visible())) { // 离线或配置要求隐藏时暂停
        return; // 保留到期时间，等待可见或联网事件唤醒
      } // 不可用期间不重复启动定时器
      nextPoll = undefined; // 已到期的检查不再复用，若让行手动请求也要等待新的完整周期
      // 让尚在防抖或节流队列中的手动请求先执行。
      if (!canRefresh()) { // 检查当前是否应优先处理手动操作
        schedule(); // 本次跳过并保留下一轮检查
        return; // 不与手动调用争抢执行机会
      } // 只有获准刷新才能记录轮询时间
      lastPoll = Date.now(); // 用于合并同一时刻的聚焦事件
      refresh(); // 交由请求入口检查缓存并静默更新
    } // 下一轮计时由请求完成时触发

    function onAvailable(event: Event) { // 统一响应联网、重新聚焦和可见性变化
      if (!idle || !online()) return; // 请求未结束或仍离线时不刷新
      const now = Date.now(); // 取当前时间用于限制聚焦频率
      if (nextPoll !== undefined && now >= nextPoll && (pollingWhenHidden || visible())) { // 重建监听后也能识别已经到期的轮询
        if (refreshOnWindowFocus) lastFocus = now; // 避免紧接着的聚焦事件再次刷新
        poll(); // 复用正常轮询的执行条件
        return; // 同一个事件只补发一次
      } // 无需补发时才检查聚焦策略
      if (!refreshOnWindowFocus || event.type === 'online' || !visible()) return; // 页面可见且启用聚焦刷新时才处理非联网事件
      // 恢复可见与聚焦可能连续触发，也可能正好碰上轮询。
      if (now === lastPoll || now - lastFocus < focusTimespan) return; // 过滤同刻轮询和间隔过短的聚焦事件
      if (!canRefresh()) return; // 手动操作优先时跳过聚焦刷新
      lastFocus = now; // 记下本次聚焦刷新时间
      refresh(); // 沿用上次请求参数静默刷新
    } // 事件处理完成后由请求入口更新状态

    reschedule = schedule; // 让请求开始和结束时都能调整本次计时
    schedule(); // 订阅时若已空闲就启动轮询

    // 捕获 document 上不冒泡的可见性事件。
    const capture = { capture: true }; // 注册和解绑都使用捕获阶段
    if (typeof window !== 'undefined') { // 服务器渲染时跳过浏览器事件
      if (polling) window.addEventListener('online', onAvailable); // 网络恢复时检查是否有错过的轮询
      if (refreshOnWindowFocus) window.addEventListener('focus', onAvailable); // 按配置监听窗口重新聚焦
      window.addEventListener('visibilitychange', onAvailable, capture); // 页面显隐变化时重新检查刷新条件
    } // 无浏览器窗口时无需绑定监听器
    return () => { // 配置变化或组件卸载时执行清理
      reschedule = undefined; // 断开请求状态与旧订阅的关联
      clearTimeout(timer); // 取消即将触发的轮询
      if (typeof window !== 'undefined') { // 只在有窗口的环境中移除事件
        window.removeEventListener('online', onAvailable); // 解除网络恢复监听
        window.removeEventListener('focus', onAvailable); // 解除窗口聚焦监听
        window.removeEventListener('visibilitychange', onAvailable, capture); // 使用相同的捕获设置移除可见性监听
      } // 旧订阅不再响应浏览器事件
    }; // 由 React 在清理副作用时调用
  } // 每次订阅独立管理计时与监听

  return { // 提供订阅和请求状态通知接口
    subscribe, // 允许 Hook 在配置变化时重新订阅
    cancel() { // 取消后保持订阅，下一次手动请求完成时再启用自动刷新
      idle = false; // 阻止聚焦、联网和可见性变化重新唤醒已取消的轮询
      failures = 0; // 下次手动启动时重新计算失败次数
      lastFocus = lastPoll = -Infinity; // 恢复时不受上一批聚焦或轮询时间的限制
      reschedule?.(); // 清除定时器和待补发的轮询时间
    }, // 没有订阅时也能安全调用
    start() { // 标记新一轮请求开始
      idle = false; // 阻止请求期间再次自动刷新
      reschedule?.(); // 撤销等待中的轮询定时器
    }, // 整轮重试期间都保持忙碌状态
    finish(result: 'success' | 'error' | 'cached') { // 区分请求成功、最终失败和直接命中缓存
      idle = true; // 恢复自动刷新的可执行状态
      if (result === 'success') failures = 0; // 请求成功后清零连续失败次数
      if (result === 'error' && interval > 0) failures += 1; // 轮询停用期间返回的失败不消耗下次启动的次数
      reschedule?.(); // 根据更新后的计数安排下一轮
    }, // 命中缓存也会继续计时，失败次数保持不变
  }; // 订阅和状态通知共用同一份轮询状态
} // 不同控制器相互独立

export default function useAutoRefresh( // 把刷新控制器接入组件生命周期
  { // 解构会影响自动刷新订阅的选项
    pollingInterval, // 读取相邻两轮的时间间隔
    pollingWhenHidden, // 读取页面隐藏时的轮询策略
    pollingErrorRetryCount, // 读取轮询连续失败上限
    refreshOnWindowFocus, // 读取窗口聚焦刷新开关
    focusTimespan, // 读取聚焦刷新最短间隔
  }: RefreshOptions, // 只接收与自动刷新有关的配置
  refresh: () => void, // 调用最新的静默刷新逻辑
  canRefresh: () => boolean, // 检查当前是否允许刷新
  cacheKey?: string, // 用缓存键隔离不同资源的轮询状态
) { // 在组件实例内维护稳定的控制器
  const actions = useRef({ refresh, canRefresh, cacheKey }); // 首次提交前尚无事件监听和轮询
  useInsertionEffect(() => { // 被挂起或放弃的渲染不能提前替换当前页面的回调
    actions.current = { refresh, canRefresh, cacheKey }; // 仅更新引用，不触发请求或渲染
  }); // 布局副作用执行前当前资源已完成切换
  const controller = useMemo( // 缓存键不变时复用控制器
    () => // 仅在初始化或切换资源时创建
      createAutoRefresh( // 让控制器通过引用访问最新回调
        () => actions.current.refresh(), // 在触发时读取刷新函数
        () => actions.current.cacheKey === cacheKey && actions.current.canRefresh(), // 切换资源后旧订阅不得触发新页面的请求
      ), // 控制器不直接持有旧渲染中的业务函数
    [cacheKey], // 切换缓存键时重新初始化
  ); // 保留同一资源的请求状态和失败计数

  useEffect( // 在组件挂载后订阅自动刷新
    () => // 将订阅返回的清理函数交给 React
      controller.subscribe({ // 为当前控制器应用最新配置
        pollingInterval, // 传入轮询间隔
        pollingWhenHidden, // 传入页面隐藏策略
        pollingErrorRetryCount, // 传入失败后的重试次数上限
        refreshOnWindowFocus, // 传入聚焦刷新开关
        focusTimespan, // 传入连续聚焦的最短间隔
      }), // 清理时一并停止计时并解绑事件
    [ // 列出需要重建订阅的依赖
      controller, // 更换控制器时切换资源
      pollingInterval, // 间隔变化时重新计时
      pollingWhenHidden, // 隐藏策略变化时重新判断可用性
      pollingErrorRetryCount, // 失败上限变化时重新检查轮询条件
      refreshOnWindowFocus, // 聚焦开关变化时更新监听器
      focusTimespan, // 间隔变化时应用新的聚焦限制
    ], // 仅更新业务回调无需重建订阅
  ); // 组件卸载时清理最后一次订阅
  return controller; // 让调用方通知请求开始和结束
} // 自动刷新状态随组件实例维护
