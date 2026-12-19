/**
 * @file 由 TypeScript 检查 Hooks.use 的泛型推断、配置和返回值，
 * 同时验证旧调用兼容性以及 manual、cancel、mutate 和 clearCache 的参数限制。
 */
import type { UseOptions, UseResult } from '../../index'; // 通过公开入口检查配置和返回类型是否正确导出
import Hooks from '../../index'; // 用与业务组件相同的默认导入验证调用方式

type User = { id: number; name: string }; // 用包含数字编号和字符串姓名的数据检验类型推断
declare function fetchUser(id: number): Promise<User>; // 声明只接受数字编号的服务，无需真正发送请求
declare function expectType<T>(value: T): void; // 让编译器检查实参是否符合指定类型

// Required 同时检查所有公开配置项，避免漏掉某个选项或引入未约定的选项。
const options: Required<UseOptions<User, [number]>> = { // 要求全部可选字段都出现，避免某个配置项被意外移除
  manual: true, // 允许保留默认参数并通过手动操作启动首次请求
  cacheKey: 'user:1', // 验证缓存键接受字符串
  cacheTime: 300000, // 以毫秒指定内置缓存保留时长
  staleTime: 10000, // 验证缓存新鲜期可以用数字配置
  getCache([id]) { // 在读取回调中解构服务的第一个参数
    expectType<number>(id); // 确认参数推断为数字类型
    return undefined; // 用未命中的返回值检查空记录是否允许
  }, // 完成自定义读取函数的类型检查
  setCache({ data, params, time }) { // 从写入回调中取出完整缓存记录
    expectType<User>(data); // 确认缓存值与服务成功结果一致
    expectType<[number]>(params); // 确认缓存参数保留单个数字的元组类型
    expectType<number>(time); // 确认写入时间是数字时间戳
  }, // 完成自定义写入函数的类型检查
  retryCount: 2, // 验证重试次数使用数值
  retryInterval: 1000, // 为重试间隔传入一秒的毫秒数
  debounceWait: 300, // 验证防抖等待时间使用数值
  debounceLeading: false, // 验证防抖首次立即执行开关接受布尔值
  debounceTrailing: true, // 验证防抖末次执行开关接受布尔值
  debounceMaxWait: 1500, // 指定持续输入时允许的最长等待时间
  throttleWait: 1000, // 为节流窗口传入毫秒数
  throttleLeading: true, // 验证节流开始时允许立即执行
  throttleTrailing: false, // 验证可以关闭节流窗口末尾的执行
  refreshOnWindowFocus: true, // 确认允许按窗口聚焦事件开启刷新
  focusTimespan: 5000, // 使用五秒作为连续聚焦刷新的最小间隔
  pollingInterval: 30000, // 验证轮询周期可用毫秒数指定
  pollingWhenHidden: false, // 验证允许关闭页面隐藏时的轮询
  pollingErrorRetryCount: 1, // 验证连续失败后的轮询次数接受数字
}; // 这组配置用于下方的三参数调用检查

export function useTypeChecks() { // 只由编译器分析函数体，测试期间不会执行 Hook
  const manual = Hooks.use(fetchUser); // 验证原有的单参数手动模式
  const initial = Hooks.use(fetchUser, [1]); // 验证传入默认参数的旧用法
  expectType<UseResult<User>>(manual); // 确认手动模式也能推断出用户结果类型
  expectType<User | null>(initial.data); // 确认数据在尚未获取时可以为空
  expectType<boolean>(initial.isPending); // 确认加载标记为布尔值
  expectType<boolean>(initial.isValidate); // 确认失败标记为布尔值
  expectType<'reset' | 'reload'>(initial.type); // 限制操作类型只能取两个原有值
  expectType<Promise<User>>(initial.reset()); // 保留 reset 的无参调用方式和结果类型
  expectType<Promise<User>>(manual.reload(2)); // 检查带参数的 reload 返回用户数据的 Promise
  expectType<void>(initial.cancel()); // 原有的两参调用也应提供无参数、无返回值的取消方法

  const deferred = Hooks.use(fetchUser, [1], { manual: true }); // 允许指定默认参数的同时关闭自动启动
  expectType<Promise<User>>(deferred.reload(2)); // 显式开启手动模式不改变业务结果类型
  const automatic = Hooks.use(() => fetchUser(1), undefined, { manual: false }); // 允许无参服务省略参数数组并显式开启自动启动
  expectType<User | null>(automatic.data); // 无参自动请求也应保留服务返回值的类型

  const request = Hooks.use(fetchUser, [1], options); // 验证开启所有配置后仍能推断服务类型
  expectType<void>(request.mutate({ id: 1, name: '李四' })); // 直接写入用户对象时不返回请求结果
  request.mutate((prev) => { // 检查函数式更新的回调参数和返回值
    expectType<User | null>(prev); // 尚无成功记录时，回调可能接收到空值
    return { id: prev?.id ?? 1, name: '王五' }; // 按用户类型构造新值，为空记录提供默认编号
  }); // 更新函数必须满足服务结果类型
  Hooks.use(fetchUser, undefined, { debounceWait: 100 }); // 显式省略默认参数后仍可传入局部配置
  Hooks.clearCache(); // 验证无参数清理所有内置缓存的签名
  Hooks.clearCache('user:1'); // 验证单个字符串键的调用方式
  Hooks.clearCache(['user:1', 'user:2']); // 验证批量清理接受字符串数组

  // @ts-expect-error 原有调用仍根据服务函数推断数据类型
  initial.mutate({ id: '1', name: '李四' }); // 故意传入字符串编号，确认类型错误被捕获
  // @ts-expect-error 更新函数必须返回用户资料
  request.mutate(() => false); // 故意返回布尔值，确认更新函数不能替换数据类型
  // @ts-expect-error 手动模式只允许布尔值
  Hooks.use(fetchUser, [1], { manual: 'false' }); // 防止把字符串当作自动启动开关
  // @ts-expect-error 取消仅作用于当前实例，无需传入缓存键
  request.cancel('user:1'); // 确认取消方法拒绝额外参数
  // @ts-expect-error 只接受字符串缓存键
  Hooks.clearCache([1]); // 确认批量缓存键不能含数字
} // 错误示例若意外通过编译，前面的预期错误指令会报错
