/**
 * @file 在 React 中实际挂载 Hooks.use，检查首次请求、取消、共享缓存和自动刷新之间的配合。
 * 本文件独立运行，在引入 ahooks 前准备浏览器事件环境，让布局副作用正常执行。
 */
import assert from 'node:assert/strict'; // 用严格断言检查状态、调用参数和取消原因
import { registerHooks } from 'node:module'; // 仅在导入源码期间为 Node 补上本地模块的扩展名
import { after, afterEach, before, it, type TestContext } from 'node:test'; // 每个用例单独挂载组件并负责清理
import { act, createElement, startTransition, useEffect, useLayoutEffect, useRef, useState } from 'react'; // 驱动组件挂载、状态更新和并发渲染
import { createRoot } from 'react-dom/client'; // 用客户端根节点挂载不输出页面元素的测试组件

import { clearCache, getStore } from '../cache.ts'; // 检查缓存内容并在测试间清除共享记录
import type { Use, UseResult } from '../types.ts'; // 保持实际 Hook 的参数和结果推断

let useRequest: Use; // 在浏览器环境准备好后加载源码，不依赖构建目录
const win = Object.assign(new EventTarget(), { HTMLIFrameElement: class {} }); // React 在提交阶段会检查焦点是否位于内嵌窗口
const doc = Object.assign(new EventTarget(), { defaultView: win, createElement: () => ({ style: {} }) }); // 空组件仅需要事件目标和环境检测接口

before(async () => { // 先建立最小的窗口对象，再让 ahooks 判断是否启用布局副作用
  Object.assign(win, { document: doc }); // 允许通过窗口找到同一个文档
  Object.assign(globalThis, { window: win, document: doc, IS_REACT_ACT_ENVIRONMENT: true }); // 启用 React 的异步测试检查
  const hooks = registerHooks({ // Node 直接执行 TypeScript 时要求相对路径包含扩展名
    resolve(specifier, context, next) { // 只处理源码入口的本地导入，不改第三方依赖
      const local = context.parentURL?.endsWith('/src/use/index.ts') && specifier.startsWith('./'); // 识别入口中的相对路径
      return next(local && !specifier.endsWith('.ts') ? specifier + '.ts' : specifier, context); // 交给 Node 原有的模块解析器
    }, // 测试文件自身已经使用完整的扩展名
  }); // 解析规则只在本次加载期间生效
  try { // 即使加载失败也要恢复模块解析器
    useRequest = (await import('../index.ts')).default; // 与包入口使用同一份实现
  } finally { // 结束源码加载
    hooks.deregister(); // 不影响测试中的其他模块
  } // 此后直接复用加载好的 Hook
}); // 准备工作只运行一次

afterEach(() => clearCache()); // 清除内置缓存和过期定时器
after(() => { // 还原本测试进程的临时全局对象
  for (const key of ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT']) Reflect.deleteProperty(globalThis, key); // 避免残留模拟环境
}); // 结束挂载测试

async function mount<T>(t: TestContext, useValue: () => T) { // 让每个用例自行决定要挂载一个或多个实例
  const container = Object.assign(new EventTarget(), { nodeType: 1, tagName: 'DIV', ownerDocument: doc }); // 只作为根容器，不创建可见元素
  const root = createRoot(container as unknown as Element); // 每个用例使用独立的 React 根
  let value: T; // 保存最近一次渲染返回的 Hook 结果
  function Probe() { // 仅运行 Hook，避免测试依赖页面结构
    value = useValue(); // 每次组件状态变化都会更新测试可读的结果
    return null; // 无需模拟其他 DOM 操作
  } // 测试期间保持组件身份稳定
  const render = async () => act(async () => root.render(createElement(Probe))); // 修改外部配置后重新渲染同一个组件
  t.after(async () => { // 断言失败时也要清理组件
    await act(async () => root.unmount()); // 解绑缓存、自动刷新和等待中的调度器
  }); // 清理由测试框架统一执行
  await render(); // 等待首轮渲染和挂载副作用完成
  return { render, read: () => value }; // 通过函数读取最新值，避免沿用旧渲染快照
} // 挂载助手不直接调用任何被测操作

it('keeps legacy startup and supports both explicit manual modes', async (t) => { // 对比原有规则和显式开关
  const calls: string[][] = []; // 记录服务收到的所有实参
  const load = async (...args: string[]) => { // 允许有参和无参调用共用一个服务
    calls.push(args); // 数组为空表示真正发起了无参请求
    return args.join(); // 以参数内容区分返回值
  }; // 每个实例都使用独立的存储
  const { read } = await mount(t, () => ({ // 在同一次挂载中对照不同配置
    legacy: useRequest(load), // 省略默认参数时沿用旧的等待模式
    auto: useRequest(load, ['默认']), // 老用法仍自动执行
    empty: useRequest(load, undefined, { manual: false }), // 显式自动模式允许省略默认参数
    manual: useRequest(load, ['忽略'], { manual: true }), // 显式手动模式优先于默认参数
  })); // 等待所有自动请求完成
  assert.deepEqual(calls, [['默认'], []]); // 只有两种自动模式调用服务
  assert.equal(read().legacy.isPending, true); // 未显式设置时保留原来的初始值
  assert.equal(read().manual.isPending, false); // 手动模式等待提交时不显示加载
  assert.equal(read().empty.data, ''); // 无参请求成功写入空字符串
  const cancel = read().manual.cancel; // 保存方法引用用于检查稳定性
  await act(async () => { await read().manual.reset('提交'); }); // 手动执行时使用本次参数
  assert.equal(read().manual.data, '提交'); // 不带入被忽略的默认值
  assert.equal(read().manual.cancel, cancel); // 后续渲染保留同一取消函数
}); // 确认新增配置不破坏旧调用

it('starts once when manual changes to false and does not cancel on further changes', async (t) => { // 检查切换首次执行开关
  let manual = true; // 初始需要等待操作
  let arg = 1; // 模拟用户调整查询条件
  const calls: number[] = []; // 统计实际提交的参数
  const pending = Promise.withResolvers<number>(); // 让首次自动请求停留在加载中
  const { read, render } = await mount(t, () => useRequest((id: number) => { // 使用最近一次渲染的默认参数
    calls.push(id); // 记录自动提交次数
    return pending.promise; // 测试可在响应之前切换配置
  }, [arg], { manual })); // 不更换组件或缓存键
  manual = false; // 允许首次请求
  arg = 2; // 使用新的参数
  await render(); // 运行挂载判断
  assert.equal(read().isPending, true); // 从空闲进入加载状态
  manual = true; // 修改开关不应中断已发出的服务
  await render(); // 提交手动配置
  await act(async () => pending.resolve(2)); // 完成本轮并刷新状态
  manual = false; // 再次开启自动模式
  await render(); // 已有执行记录，无需重复提交
  assert.deepEqual(calls, [2]); // 仅使用首次放行时的参数
  assert.equal(read().data, 2); // 切回手动模式期间仍接收成功值
}); // manual 只控制首次启动

it('cancels concurrent calls immediately and ignores late success and failure', async (t) => { // 在底层响应前结束所有手动调用
  const first = Promise.withResolvers<string>(); // 留下一个稍后失败的请求
  const second = Promise.withResolvers<string>(); // 留下一个稍后成功的请求
  const options = { cacheKey: 'concurrent', cacheTime: -1, manual: true }; // 保留缓存供迟到响应之后核对
  const store = getStore<string, [number]>(options.cacheKey); // 与 Hook 共享相同的记录
  store.mutate('原值', [0], options); // 手动模式挂载时也能显示已有数据
  const { read } = await mount(t, () => useRequest((id: number) => { // 按参数精确控制返回时间
    if (id === 1) return first.promise; // 最早一轮
    if (id === 2) return second.promise; // 最近一轮
    return Promise.resolve('新值'); // 取消后的新请求
  }, [3], options)); // 即使有默认参数也等用户提交
  assert.equal(read().data, '原值'); // 读取内置缓存不会发起服务请求
  let results: Promise<PromiseSettledResult<string>[]>; // 同时观察两个调用是否及时结束
  await act(async () => { results = Promise.allSettled([read().reload(1), read().reload(2)]); }); // 两个请求均已启动
  assert.equal(read().isPending, true); // 活动请求期间正常显示加载
  await act(async () => { read().cancel(); read().cancel(); }); // 重复取消不会重复释放或清空数据
  for (const result of await results!) { // 这里尚未交付任何模拟响应
    assert.equal(result.status, 'rejected'); // 每个 Promise 均须拒绝
    assert.equal(result.reason.name, 'AbortError'); // 不把主动取消当作普通服务错误
  } // 共享的加载态也应结束
  assert.equal(read().isPending, false); // 取消后可立即再次操作
  assert.equal(read().data, '原值'); // 保留 reload 之前的可见内容
  await act(async () => { first.reject(new Error('旧失败')); second.resolve('旧值'); }); // 模拟取消后仍返回的业务请求
  assert.equal(read().isValidate, false); // 旧错误不能进入失败态
  assert.equal(store.read(options)?.data, '原值'); // 最后一个被取消的请求也不能写缓存
  await act(async () => { await read().reset(3); }); // 重新提交应能正常执行
  assert.equal(read().data, '新值'); // 新一轮不受之前取消的影响
}); // 逻辑取消无需等待底层服务返回

it('cancels only one subscriber to a shared request and accepts later writes', async (t) => { // 验证同键实例的取消边界
  const pending = Promise.withResolvers<string>(); // 两个实例共享同一份待返回的数据
  const options = { cacheKey: 'shared', cacheTime: -1 }; // 允许检查共享结果是否写入内置缓存
  let calls = 0; // 记录底层服务的实际调用次数
  const load = () => { // 两个实例使用同一个服务
    calls += 1; // 合并成功时只执行一次
    return pending.promise; // 等第一个实例取消后再交付
  }; // 保持服务引用不变
  const { read } = await mount(t, () => [useRequest(load, [], options), useRequest(load, [], options)]); // 并行挂载两个同键实例
  assert.equal(calls, 1); // 两个自动请求只占用一个底层服务
  await act(async () => read()[0].cancel()); // 第一个实例放弃等待
  assert.equal(read()[0].isPending, false); // 已取消方结束加载
  assert.equal(read()[1].isPending, true); // 另一方继续等待
  await act(async () => pending.resolve('共享值')); // 服务正常完成并写入公共缓存
  assert.equal(read()[0].data, null); // 取消方不接受刚才放弃的响应
  assert.equal(read()[1].data, '共享值'); // 未取消的实例正常更新
  assert.equal(getStore(options.cacheKey).read({})?.data, '共享值'); // 其他使用者仍可命中结果
  await act(async () => read()[1].mutate('下一次更新')); // 之后主动写入另一份数据
  assert.equal(read()[0].data, '下一次更新'); // 取消一次请求不会永久取消缓存订阅
}); // 取消只针对当前实例参与的那一轮

it('clears both scheduled and running calls and resets the throttle window', async (t) => { // 同时检查两个调度阶段
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 手动推进防抖和节流定时器
  const calls: string[] = []; // 只记录真正执行的业务调用
  const service = async (name: string) => { // 服务始终成功，唯一的拒绝来自取消
    calls.push(name); // 统计进入业务函数的顺序
    return name; // 用参数标识本次返回值
  }; // 两个实例共享相同函数但调度互相独立
  const { read } = await mount(t, () => ({ // 同时覆盖防抖排队和节流窗口
    debounce: useRequest(service, undefined, { manual: true, debounceWait: 30 }), // 首次调用进入防抖等待
    throttle: useRequest(service, undefined, { manual: true, throttleWait: 50 }), // 首次调度立即执行
  })); // 显式手动模式下尚未调用服务
  await act(async () => { // 同一事件中同时取消排队和刚刚启动的请求
    const delayed = read().debounce.reset('防抖'); // 等待防抖计时
    const first = read().throttle.reload('首次'); // 已经调用服务，还没有提交响应
    const trailing = read().throttle.reload('末次'); // 等待节流窗口结束
    read().debounce.cancel(); // 撤销防抖等待
    read().throttle.cancel(); // 取消进行中的调用并清空末次等待
    for (const call of [delayed, first, trailing]) await assert.rejects(call, { name: 'AbortError' }); // 各调用均有明确的取消结果
    assert.equal(await read().throttle.reload('恢复'), '恢复'); // 不推进时钟也能立即重新触发首次执行
    t.mock.timers.tick(100); // 超过所有旧的等待时间
  }); // 刷新最终状态
  assert.deepEqual(calls, ['首次', '恢复']); // 已撤销的等待项没有进入服务
  assert.equal(read().throttle.data, '恢复'); // 刚取消的请求不能覆盖新一轮
  assert.equal(read().debounce.isPending, false); // 未执行的重置不会留下加载状态
}); // 确认 cancel 同时重置调度窗口和进行中调用

it('stops retry waits and pauses polling and focus until a new submission', async (t) => { // 验证取消覆盖完整的后台刷新流程
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 精确控制重试间隔和轮询周期
  const calls: number[] = []; // 确认后续轮询沿用恢复时提交的参数
  const { read } = await mount(t, () => useRequest(async (id: number) => { // 让服务在首次提交时持续失败
    calls.push(id); // 记录每次尝试，包括自动刷新
    if (id === 1) throw new Error('等待下一次重试'); // 等待取消时尚未耗尽重试次数
    return id; // 第二次手动提交后恢复成功
  }, [1], { manual: true, retryCount: -1, retryInterval: 10, pollingInterval: 100, refreshOnWindowFocus: true })); // 先等待用户提交
  const focus = () => win.dispatchEvent(new Event('focus')); // 模拟焦点回到窗口
  let pending: Promise<number>; // 保存重试中的调用
  await act(async () => { pending = read().reload(1); }); // 等待第一次失败并进入重试间隔
  await act(async () => { t.mock.timers.tick(10); }); // 已进入第二次尝试
  assert.deepEqual(calls, [1, 1]); // 确认重试已经实际运行
  await act(async () => read().cancel()); // 中断下一次等待
  await assert.rejects(pending!, { name: 'AbortError' }); // 无限重试也必须立即结束
  await act(async () => { t.mock.timers.tick(1000); focus(); }); // 多次轮询间隔和聚焦事件都不应再唤醒
  assert.equal(read().isValidate, false); // 取消不是一次请求失败
  assert.deepEqual(calls, [1, 1]); // 没有遗留重试或自动请求
  await act(async () => { await read().reset(2); }); // 用新的参数重新开始
  await act(async () => { focus(); }); // 提交完成后重新允许聚焦刷新
  await act(async () => { t.mock.timers.tick(100); }); // 再经过一个完整轮询间隔
  assert.deepEqual(calls, [1, 1, 2, 2, 2]); // 两次后台刷新均沿用新参数
  await act(async () => read().cancel()); // 空闲时也可以主动停止刷新
  await act(async () => { t.mock.timers.tick(6000); focus(); }); // 超过聚焦限频和轮询间隔
  assert.equal(calls.length, 5); // 已经安排的下一轮也被撤销
  assert.equal(read().data, 2); // 保留停止前的最新成功值
}); // 反复停止和重新开始不会残留定时器

it('honors cancellation before mount and inside a synchronous service call', async (t) => { // 检查请求句柄尚未就绪时的取消
  const calls: number[] = []; // 记录真正调用服务的参数
  let early: Promise<number>; // 保留在存储绑定之前发起的调用
  const { read } = await mount(t, function useEarlyCancel() { // 通过副作用顺序模拟子组件先提交的场景
    const instance = useRef<UseResult<number> | null>(null); // 让首次布局副作用读取当前渲染的请求方法
    useLayoutEffect(() => { // 先于请求 Hook 的布局副作用运行
      early = instance.current!.reload(1); // 本次调用会等待存储绑定
      instance.current!.cancel(); // 同时取消提前提交和即将触发的自动加载
    }, []); // 只在首次挂载时执行
    const request = useRequest(async (id: number): Promise<number> => { // 声明返回类型以便在服务内部访问实例
      calls.push(id); // 已经进入服务时仍可主动取消
      if (id === 2) request.cancel(); // 此时存储尚未把本轮句柄返回给 Hook
      return id; // 同步取消后即使服务成功也不能提交结果
    }, [0]); // 默认参数原本会触发自动请求
    instance.current = request; // 提交布局副作用前已经取得 Hook 返回值
    return request; // 暴露当前请求实例用于继续操作
  }); // 等待挂载和微任务执行完毕
  await assert.rejects(early!, { name: 'AbortError' }); // 尚未进入服务的调用也要明确拒绝
  assert.deepEqual(calls, []); // 取消后既不补发默认请求，也不执行旧的排队调用
  assert.equal(read().isPending, false); // 存储初始化不能恢复加载状态
  await act(async () => { await assert.rejects(read().reload(2), { name: 'AbortError' }); }); // 服务内部取消同样生效
  assert.equal(read().data, null); // 不接收刚取消的成功值
  await act(async () => { await read().reset(3); }); // 后续请求正常恢复
  assert.deepEqual(calls, [2, 3]); // 首次自动加载没有被误触发
  assert.equal(read().data, 3); // 只有最后一次成功结果生效
}); // 覆盖极早取消和同步重入两个边界

it('keeps the committed request and cache key together while rendering a suspended transition', async (t) => { // 并发渲染不能让旧页面使用下一页的服务
  const suspended = Promise.withResolvers<void>(); // 让切换资源的过渡一直停留在渲染阶段
  let attempted = false; // 确认 React 已开始渲染新资源
  const { read } = await mount(t, function usePage() { // 组件仍能操作已经提交的旧页面
    const [key, change] = useState('old'); // 用两个资源键区分当前页和待切换页
    const query = useRequest(async () => key, undefined, { cacheKey: key, manual: true, cacheTime: -1 }); // 服务闭包和写入的缓存必须属于同一页面
    if (key === 'next') { // 下一页依赖尚未就绪
      attempted = true; // 标记这次渲染确实经过了请求 Hook
      throw suspended.promise; // 保留已经提交的旧页面
    } // 只有原页面可以提交
    return { query, change }; // 像用户点击按钮一样操作当前显示的结果
  }); // 首次挂载不发请求
  await act(async () => { startTransition(() => read().change('next')); }); // 开始可被打断的页面切换
  assert.ok(attempted); // 先确认确实有一次未提交的渲染
  await act(async () => { await read().query.reload(); }); // 切换等待期间点击原页面上的刷新
  assert.equal(getStore('old').read({})?.data, 'old'); // 禁止把新资源的返回值写入旧键
  assert.equal(read().query.data, 'old'); // 仍显示旧资源的结果
}); // 卸载时放弃未完成的过渡

it('prioritizes a layout submission over the default mount request', async (t) => { // 子组件可以在父组件订阅前提交查询
  const calls: number[] = []; // 检查是否多发了一次默认请求
  const { read } = await mount(t, function useEarlySubmit() { // 提前注册布局副作用来模拟子组件
    const instance = useRef<UseResult<number> | null>(null); // 保存本次渲染的操作方法
    useLayoutEffect(() => { // 存储尚未绑定时手动提交
      void instance.current!.reload(2); // 手动参数应优先于挂载参数
    }, []); // 每次挂载只提交一次
    const request = useRequest(async (id: number) => { // 模拟立即完成的请求
      calls.push(id); // 按顺序记录实际进入服务的参数
      return id; // 用结果验证最终显示
    }, [1]); // 没有手动提交时才应执行默认查询
    instance.current = request; // 让布局副作用拿到本轮方法
    return request; // 暴露渲染结果
  }); // 等待挂载完成
  assert.deepEqual(calls, [2]); // 不发送多余的默认请求
  assert.equal(read().data, 2); // 只显示用户明确提交的结果
}); // 布局中已提交的查询也应阻止重复加载

it('never exposes the previous key to effects on the first render of a new resource', async (t) => { // 检查切键当次提交，避免最终结果掩盖旧值
  let key = 'A'; // 首个用户拥有已经加载的资料
  const snapshots: [string, ...unknown[]][] = []; // 模拟只在用户切换时读取一次请求结果的业务代码
  const { read, render } = await mount(t, function useProfile() { // 同一个组件先后查看三个用户
    const id = key; // 保留本次渲染的用户标识
    const query = useRequest(async (user: string) => user, [id], { cacheKey: id, manual: id === 'C' }); // 第三个用户等待手动提交
    useEffect(() => { // 即使布局阶段马上修正状态，业务副作用仍持有本次渲染的快照
      if (snapshots.at(-1)?.[0] === id) return; // 同一用户后续加载完成时不覆盖最初的快照
      snapshots.push([id, query.data, query.isPending, query.isValidate, query.type]); // 同时检查数据、加载、错误和操作类型
    }, [id, query]); // 在每次提交后确认本次用户是否发生变化
    return query; // 暴露稳定后的页面结果
  }); // 首个用户已经完成自动请求
  assert.equal(read().data, 'A'); // 保证下一次切换时确实有旧值
  key = 'B'; // 切换到另一位自动加载的用户
  await render(); // 等待切键和加载完成
  assert.equal(read().data, 'B'); // 新用户仍能得到自己的结果
  await act(async () => { await read().reload('B'); }); // 把上一次操作改成刷新
  key = 'C'; // 手动模式切换后应空闲，不能沿用刷新结果
  await render(); // 等待最后一次提交
  assert.deepEqual(snapshots, [ // 逐次检查业务副作用实际读到的值
    ['A', null, true, false, 'reset'], // 挂载自动请求
    ['B', null, true, false, 'reset'], // 不能把上一用户当成新用户的成功数据
    ['C', null, false, false, 'reset'], // 手动模式也不能保留上一用户的操作类型
  ]); // 切键时先隔离旧状态，再接收新键的缓存或请求结果
}); // 仅检查最终状态无法捕获这类问题

it('receives an unfinished shared request after leaving and returning to a cancelled key', async (t) => { // 取消的订阅不能屏蔽切回同键后的新订阅
  let key = 'first'; // 初始两个组件都订阅同一资源
  const pending = Promise.withResolvers<string>(); // 第二个组件会一直保留这轮请求
  let count = 0; // 验证切回来以后仍能合并在途请求
  const load = () => { // 控制共享服务的返回时机
    count += 1; // 只允许首次请求实际执行
    return pending.promise; // 直到重新订阅才完成
  }; // 同键组件都使用这个服务
  const { read, render } = await mount(t, function usePanels() { // 一个面板切换资源，另一个保留原订阅
    const panel = useRequest(key === 'first' ? load : async () => 'other', [], { cacheKey: key }); // 测试面板切键后再次加入请求
    useRequest(load, [], { cacheKey: 'first' }); // 对照面板一直持有共享请求
    return panel; // 观察重新加入的面板
  }); // 此时尚无缓存结果
  await act(async () => read().cancel()); // 放弃第一份订阅的等待
  key = 'second'; // 打开其他资源
  await render(); // 离开原有共享请求
  key = 'first'; // 在共享服务完成前切回
  await render(); // 新订阅加入仍在进行的请求
  await act(async () => pending.resolve('received')); // 两个当前订阅都应收到成功值
  assert.equal(count, 1); // 没有多发同键请求
  assert.equal(read().data, 'received'); // 不沿用首次取消时的过滤标记
  assert.equal(read().isPending, false); // 重新加入的实例同步结束加载
}); // 每次资源订阅的取消状态独立

it('preserves the order of layout calls made before and after the subscription', async (t) => { // 两个布局副作用的查询不能逆序
  const calls: number[] = []; // 记录调用服务的顺序
  const { read } = await mount(t, function useLayoutQueries() { // 先注册子组件一侧的布局调用
    const instance = useRef<UseResult<number> | null>(null); // 共享本次提交的请求入口
    useLayoutEffect(() => { void instance.current!.reload(1); }, []); // 缓存尚未绑定时先提交第一项
    const request = useRequest(async (id: number) => { // 中间注册 Hook 自身的订阅
      calls.push(id); // 读取真实参数
      return id; // 让最后一次调用决定状态
    }, undefined, { manual: true }); // 不额外执行挂载请求
    instance.current = request; // 布局阶段前完成绑定
    useLayoutEffect(() => { void instance.current!.reload(2); }, []); // 存储建立后紧接着提交第二项
    return request; // 检查最终数据
  }); // 等待两轮执行完毕
  assert.deepEqual(calls, [1, 2]); // 不允许第一项延后到第二项之后
  assert.equal(read().data, 2); // 页面应当是最新提交的值
}); // 覆盖布局期从未绑定切换到已绑定的瞬间

it('keeps an error identifiable when a later reload is cancelled', async (t) => { // 旧接口可能把任意拒绝值放进 data
  const failure = { code: 500 }; // 故意使用无法通过 instanceof Error 识别的错误
  const pending = Promise.withResolvers<number>(); // 第二次提交保持等待
  const { read } = await mount(t, () => useRequest(async (id: number) => { // 首次失败，之后允许主动取消
    if (id === 1) throw failure; // 让页面展示失败信息
    return pending.promise; // 在服务返回前取消
  }, [1])); // 先执行自动请求
  assert.equal(read().isValidate, true); // 已经进入失败态
  let call: Promise<number>; // 获取手动调用的拒绝结果
  await act(async () => { call = read().reload(2); }); // 重新加载时沿用旧内容
  assert.equal(read().isValidate, false); // 重试过程中保持原接口的失败标记规则
  await act(async () => read().cancel()); // 取消后仍显示旧的错误对象
  await assert.rejects(call!, { name: 'AbortError' }); // 本次等待正常结束
  assert.equal(read().data, failure); // 不能篡改此前的拒绝原因
  assert.equal(read().isValidate, true); // 不能把保留的错误伪装成成功值
  await act(async () => pending.resolve(2)); // 迟到的成功值不能清除失败
  assert.equal(read().isValidate, true); // 原有错误保留到下次成功
}); // 取消只终止当前轮次

it('keeps a mutation made during a custom cache read ahead of the returned snapshot', async (t) => { // 自定义读取也可能触发同步更新
  let manual = true; // 完成绑定后再允许首次自动加载
  let saved = 'old'; // 业务缓存一开始保存旧值
  const { read, render } = await mount(t, () => useRequest(async () => 'network', undefined, { // 不应额外发请求覆盖本次修改
    cacheKey: 'external-read', // 单独使用一份自定义缓存
    manual, // 切换模式触发读取
    staleTime: -1, // 旧快照本来可以直接命中
    getCache(params) { // 模拟读缓存时外部存储同步通知有更新
      const snapshot = { data: saved, params, time: Date.now() }; // 先取出旧记录
      read().mutate('new'); // 在返回之前写入更新的数据
      return snapshot; // 迟到的读取结果不能取代新值
    }, // 完成自定义读取
    setCache(record) { saved = record.data; }, // 业务存储接受新值
  })); // 首次手动挂载时不读取外部缓存
  manual = false; // 放行自动查询
  await render(); // 等待首次读取及其引发的同步更新完成
  assert.equal(saved, 'new'); // 确认自定义存储已经更新
  assert.equal(read().data, saved); // 页面与存储应保持一致
  assert.equal(read().isPending, false); // 修改成功后无需继续等待
}); // 同时保护界面与下一次函数式更新使用的数据

it('does not overwrite a newer mutation made while writing a custom cache', async (t) => { // 自定义写入可能触发其他同步更新
  let saved: string | undefined; // 记录业务层最终保存的数据
  const { read } = await mount(t, () => useRequest(async () => 'older', undefined, { // 手动发起旧请求
    cacheKey: 'external', // 启用自定义存储
    manual: true, // 先让组件完成订阅
    getCache: () => undefined, // 本例只关注写入顺序
    setCache(record) { // 模拟外部缓存通知组件立刻提交新值
      saved = record.data; // 按实际发生的顺序写入
      if (saved === 'older') read().mutate('newer'); // 新数据应当取代被打断的旧发布
    }, // 写入完成后旧响应不应再次广播
  })); // 返回当前订阅者
  await act(async () => { assert.equal(await read().reload(), 'older'); }); // 旧调用方仍能得到原始服务结果
  assert.equal(saved, 'newer'); // 缓存已经被更新
  assert.equal(read().data, 'newer'); // 页面必须和缓存保持一致
}); // 验证写入回调里的同步重入

it('keeps an early mutation in its own key across a synchronous layout change', async (t) => { // 防止初始化期间修改的内容串到下一资源
  const { read } = await mount(t, function useSwitchOnMount() { // 在同一次提交内先更新再切键
    const [key, setKey] = useState('profile-a'); // 第一次提交时的资料键
    const instance = useRef<UseResult<string> | null>(null); // 让前置布局副作用获得请求入口
    useLayoutEffect(() => { instance.current!.mutate('A'); }, []); // 订阅建立前提交本地更新
    const query = useRequest(async () => key, undefined, { manual: true, cacheKey: key, cacheTime: -1 }); // 切换后新键保持空闲
    instance.current = query; // 布局副作用执行前绑定本轮返回值
    useLayoutEffect(() => { setKey('profile-b'); }, []); // 立即切到另一份资料
    return query; // 读取第二个键的界面
  }); // 等待两次布局提交都完成
  assert.equal(getStore('profile-a').read({})?.data, 'A'); // 早期修改只写入最初的键
  assert.equal(getStore('profile-b').read({}), undefined); // 新键没有收到旧修改
  assert.equal(read().data, null); // 新页面不能展示上一份资料
}); // 限制布局前的本地写入范围

it('skips publication when the custom cache callback cancels its own request', async (t) => { // 自定义写入期间也可能退出当前请求
  const { read } = await mount(t, () => useRequest(async () => 'ignored', undefined, { // 在服务成功后进入自定义写入
    manual: true, // 等实例完成绑定后再提交
    cacheKey: 'cancel-on-write', // 使用独立的自定义缓存键
    getCache: () => undefined, // 不使用已有数据
    setCache: () => read().cancel(), // 业务写入回调中同步放弃本次结果
  })); // 确保取消操作来自当前实例
  await act(async () => { await assert.rejects(read().reload(), { name: 'AbortError' }); }); // 保留约定的取消结果
  assert.equal(read().isPending, false); // 不残留加载标记
  assert.equal(read().data, null); // 已取消的结果不能再广播给当前组件
}); // 取消后不提交旧的服务结果
