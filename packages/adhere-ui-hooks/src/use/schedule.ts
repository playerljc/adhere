/**
 * @file 调度 reset 和 reload 调用，依次应用防抖和节流。
 * 被替换或跳过的调用以 AbortError 结束，已执行的调用各自返回结果。
 */
import debounce from 'lodash/debounce.js'; // 复用 lodash 的防抖计时逻辑

import type { UseOptions } from './types'; // 从公共请求配置中提取调度选项

type ScheduleOptions = Pick< // 限定调度器可读取的配置范围
  UseOptions, // 沿用请求选项的原始类型
  | 'debounceWait' // 防抖等待时间
  | 'debounceLeading' // 是否在防抖开始时立即执行
  | 'debounceTrailing' // 是否在防抖结束时执行最后一次调用
  | 'debounceMaxWait' // 连续触发防抖时的最长等待时间
  | 'throttleWait' // 节流窗口长度
  | 'throttleLeading' // 是否在节流窗口开始时执行
  | 'throttleTrailing' // 是否在节流窗口结束时补执行
>; // 只包含防抖和节流相关的七个选项

type Call = { // 描述等待调度的一次调用
  start: () => void; // 启动实际的异步任务
  abort: () => void; // 拒绝尚未执行的调用
}; // 调度阶段无需知道业务结果类型

/** 每个阶段只持有一个尚未执行的调用。交给下个阶段后就不能再取消它。 */
function createStage( // 构造一个防抖或节流阶段
  next: (call: Call) => void, // 指定获准执行的调用交给谁处理
  wait = 0, // 默认不等待，直接向后传递
  leading = false, // 默认不在窗口开始时执行
  trailing = true, // 默认在窗口结束时执行最后一次调用
  maxWait?: number, // 可选的最大等待毫秒数
) { // 为当前阶段创建独立的等待状态
  let queued: Call | undefined; // 只保存最后一个待处理的调用

  function dispatch() { // 计时器到期或首次立即执行时转交调用
    const call = queued; // 取出本次要转交的调用
    queued = undefined; // 先释放位置，避免重入时误取消
    if (call) next(call); // 有待处理的调用才进入下一步
  } // 已移交的调用由下个阶段负责

  // lodash 通过属性是否存在判断是否启用 maxWait，不能传入显式的 undefined。
  const trigger = // 按等待时间决定是否需要计时器
    wait > 0 && // 只有正的等待时间才启用本阶段
    debounce(dispatch, wait, { // 由防抖函数控制转交时机
      leading, // 传递首次执行开关
      trailing, // 传递末次执行开关
      ...(maxWait === undefined ? {} : { maxWait }), // 仅在指定上限时添加最大等待时间
    }); // 当前阶段复用同一个计时函数

  return { // 提供入队、查询和取消操作
    push(call: Call) { // 接收一次新的待处理调用
      if (!trigger) return next(call); // 未设置等待时间时直接转交
      if (!leading && !trailing) return call.abort(); // 两个执行时机均关闭时立即取消

      queued?.abort(); // 拒绝被新调用替代的旧调用
      queued = call; // 保留最新调用供计时函数取用
      trigger(); // 按配置立即执行或重新计时
      // 关闭尾部执行时，未在本次同步触发的调用不会再有执行机会。
      if (!trailing && queued === call) { // 确认本次调用未被转交且不能延后执行
        queued = undefined; // 释放不会执行的调用
        call.abort(); // 拒绝本次调用，避免一直等待
      } // 被节流跳过的调用不再留在队列中
    }, // 已入队的调用由计时器继续管理
    pending: () => !!queued, // 只检查未开始的调用
    cancel() { // 清理本阶段的调度状态
      if (trigger) trigger.cancel(); // 重置计时器和触发时间记录
      queued?.abort(); // 通知仍在等待的调用被取消
      queued = undefined; // 解除对被取消调用的引用
    }, // 清理后本阶段可以再次接收调用
  }; // 每个阶段拥有独立的操作接口
} // 计时状态只在当前阶段内共享

/** 先防抖再节流。节流等价于 maxWait 与 wait 相同的防抖。 */
export function createScheduler(options: ScheduleOptions = {}) { // 为同一个 Hook 实例创建手动请求调度器
  const throttle = createStage( // 先构造靠近任务执行端的节流阶段
    (call) => call.start(), // 通过节流检查后正式启动业务任务
    options.throttleWait, // 使用节流间隔作为等待时间
    options.throttleLeading ?? true, // 节流默认首次立即执行
    options.throttleTrailing, // 沿用节流末次执行配置
    options.throttleWait, // 将最大等待时间限制为一个节流间隔
  ); // 节流阶段直接连接业务任务
  const delay = createStage( // 构造接收手动调用的防抖阶段
    throttle.push, // 防抖放行后再进入节流阶段
    options.debounceWait, // 应用防抖等待时间
    options.debounceLeading, // 应用防抖首次执行配置
    options.debounceTrailing, // 应用防抖末次执行配置
    options.debounceMaxWait, // 限制连续输入时的延迟
  ); // 两个阶段各自维护等待中的调用

  return { // 向 Hook 提供统一的调度入口
    run<T>(task: () => Promise<T>): Promise<T> { // 为每次调用单独返回保持结果类型的 Promise
      let call: Call; // 暂存提交给防抖阶段的操作
      const promise = new Promise<T>((resolve, reject) => { // 统一处理业务完成和排队取消
        function fail(error: unknown) { // 同步抛错和异步失败都从这里返回
          // 点击事件可能忽略返回值。取消时避免未捕获拒绝，调用方仍能 await 原 Promise。
          if ((error as Error)?.name === 'AbortError') promise.catch(() => {}); // 为取消错误挂接内部处理器
          reject(error); // 将原始错误传给调用方
        } // 失败处理不改变其他调用的状态
        call = { // 绑定本次调用的执行和取消操作
          start() { // 两个阶段都放行后才执行
            try { // 防止业务函数在返回 Promise 前抛错
              task().then(resolve, fail); // 把业务结果转交给本次调用的 Promise
            } catch (error) { // 捕获任务启动时的同步异常
              fail(error); // 按相同规则处理同步错误
            } // 同步失败也能结束等待
          }, // 已启动的任务独立返回结果
          abort() { // 处理等待阶段被跳过的调用
            const error = new Error('Request canceled before execution'); // 区分执行前取消与服务请求失败
            error.name = 'AbortError'; // 标明这是可识别的取消错误
            fail(error); // 拒绝被替换或被跳过的调用
          }, // 取消路径不会启动业务函数
        }; // 两个操作只影响当前调用
      }); // 完成 Promise 初始化后才能同步调度
      delay.push(call!); // 将已初始化的调用交给防抖阶段
      return promise; // 返回该调用自己的最终结果
    }, // 每次手动调用都独立排队
    pending: () => delay.pending() || throttle.pending(), // 任一阶段有等待项时让自动刷新避让
    cancel() { // 统一清理两个阶段
      delay.cancel(); // 取消防抖队列中尚未转交的调用
      throttle.cancel(); // 取消已转交但仍在等待节流的调用
    }, // 已经执行的业务任务不受影响
  }; // 对外隐藏两个阶段的独立队列
} // 各实例之间不共享调度状态
