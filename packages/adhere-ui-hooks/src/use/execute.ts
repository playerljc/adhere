/**
 * @file 执行一轮请求，按固定间隔或指数退避重试。
 * 所有尝试共用一个 Promise，取消时停止等待中的重试。
 */
import type { UseOptions } from './types'; // 复用请求选项中的重试配置

export function abortError() { // 统一创建请求取消错误
  const error = new Error('Request cancelled'); // 记录本次请求被取消的原因
  error.name = 'AbortError'; // 供调度器和重试逻辑识别取消
  return error; // 交给调用方拒绝当前请求
} // 取消错误按次创建，不共享实例

/** 只取消等待中的重试。已经交给业务函数的请求仍可返回自己的结果。 */
function wait(ms: number, signal: AbortSignal) { // 等待下一次尝试，期间响应取消信号
  return new Promise<void>((resolve, reject) => { // 用 Promise 表示可中断的等待
    function cancel() { // 处理等待期间收到的取消信号
      clearTimeout(timer); // 阻止定时器到期后继续尝试
      reject(abortError()); // 通知执行循环停止重试
    } // 取消只影响本次等待

    let timer: ReturnType<typeof setTimeout>; // 保留当前这段等待，以便主动取消
    const deadline = Date.now() + ms; // 使用统一截止时间，避免分段等待累计延迟
    function schedule(remaining: number) { // 仅对超出单次定时器范围的等待进行拆分
      const limit = 2_147_483_647; // 单个定时器可接受的最大毫秒数
      timer = setTimeout(() => { // 保留零间隔的异步重试语义
        if (remaining > limit && Date.now() < deadline) return schedule(deadline - Date.now()); // 继续剩余的等待
        signal.removeEventListener('abort', cancel); // 正常到期后解绑取消回调
        resolve(); // 允许执行循环继续
      }, Math.min(remaining, limit)); // 过大的间隔不能溢出为立即重试
    } // 同一时刻只保留一个定时器
    schedule(ms); // 开始第一段等待
    signal.addEventListener('abort', cancel, { once: true }); // 本次等待只处理一次取消信号
  }); // 返回定时器到期或取消的结果
} // 等待期间不调用业务函数

/** 整轮尝试对应同一个 Promise。未指定间隔时从 2 秒开始指数退避。 */
export async function execute<T>( // 用服务返回值类型约束整轮请求的结果
  service: () => Promise<T>, // 每次尝试都调用同一个服务函数
  { retryCount = 0, retryInterval }: Pick<UseOptions, 'retryCount' | 'retryInterval'>, // 默认不重试，允许指定重试次数和间隔
  signal: AbortSignal, // 接收当前请求的取消信号
): Promise<T> { // 返回成功结果或最终错误
  for (let retries = 0; ; retries += 1) { // 首次执行时已重试次数为零
    if (signal.aborted) throw abortError(); // 请求启动前检查是否已经取消

    try { // 捕获同步抛错和异步拒绝
      return await service(); // 任意一次成功就返回业务结果
    } catch (error) { // 判断本次失败是否还能重试
      if ( // 任一条件成立就停止重试
        (error as Error)?.name === 'AbortError' || // 服务主动取消时不重试
        signal.aborted || // 本轮请求已被外部取消
        (retryCount !== -1 && retries >= retryCount) // 除无限重试外，检查已用次数是否达到上限
      ) { // 将本次失败视为最终结果
        throw error; // 向调用方保留原始错误
      } // 未达到停止条件才安排下一次尝试
      await wait(retryInterval ?? Math.min(2000 * 2 ** retries, 30000), signal); // 优先使用固定间隔，否则倍增至最多三十秒
    } // 等待成功后才能再次调用服务
  } // 后续尝试继续使用本轮配置
} // 所有尝试共用执行函数返回的 Promise
