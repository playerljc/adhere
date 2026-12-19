/**
 * @file Hooks.use 的运行时测试。按缓存与并发、请求重试、防抖与节流、
 * 自动刷新分组，使用模拟时钟验证请求时序和取消行为。
 */
import assert from 'node:assert/strict'; // 用严格断言核对结果、对象引用和错误
import { afterEach, beforeEach, describe, it } from 'node:test'; // 引入测试分组、用例及每例前后的准备与清理函数
import { setImmediate as settle } from 'node:timers/promises'; // 等待下一轮事件循环，让当前的异步回调先执行

import { clearCache, getStore } from '../cache.ts'; // 通过存储入口和清理方法验证缓存行为
import { abortError, execute } from '../execute.ts'; // 引入请求执行器和统一的取消错误
import { createScheduler } from '../schedule.ts'; // 引入调度器以测试防抖与节流
import type { UseOptions } from '../types.ts'; // 用服务的返回值和参数类型约束测试配置
import { createAutoRefresh } from '../useAutoRefresh.ts'; // 引入自动刷新逻辑以测试聚焦和轮询

describe('request cache', () => { // 分组验证缓存共享及并发请求的写入顺序
  const keep = { cacheTime: -1 }; // 关闭自动过期，让各用例自行控制缓存生命周期

  afterEach(() => clearCache()); // 每例结束后清空内置缓存，避免影响后续断言

  it('shares changes by key only and stops notifying after unsubscribe', () => { // 检查同键通知、跨键隔离和取消订阅
    const a = getStore<string, []>('a'); // 取得准备订阅的缓存 a
    const b = getStore<string, []>('b'); // 用另一个键 b 对照通知范围
    const values: string[] = []; // 按发生顺序记录订阅者收到的值
    const unsubscribe = a.subscribe((value) => values.push(value)); // 订阅 a 并保留解绑函数
    getStore<string, []>('a').mutate('first', [], keep); // 从另一处取得同键存储并写入首个值
    b.mutate('other', [], keep); // 更新 b，观察 a 是否会误收通知
    unsubscribe(); // 在再次更新 a 之前取消订阅
    a.mutate('last', [], keep); // 解绑后仍可向 a 写入新值

    assert.deepEqual(values, ['first']); // 订阅者只收到解绑前来自 a 的更新
    assert.equal(a.read({}, [])?.data, 'last'); // 确认解绑不会阻止缓存更新
    assert.equal(b.read({}, [])?.data, 'other'); // 确认 b 独立保留自己的值
    const local = getStore<string, []>(); // 省略缓存键，创建实例私有的存储
    const stop = local.subscribe((value) => values.push(value)); // 将私有实例的通知追加到同一份记录
    getStore<string, []>().mutate('another instance', [], keep); // 向另一个无键实例写入数据
    local.mutate('local only', [], keep); // 更新当前订阅的私有实例
    assert.deepEqual(values, ['first', 'local only']); // 只有本实例的更新追加到了通知记录
    assert.equal(local.read({}, []), undefined); // 无键实例会通知订阅者，但不会保留可读取的缓存
    stop(); // 移除私有实例的订阅
  }); // 确认是否共享通知取决于缓存键和订阅状态

  it('clears one, several or all entries without clearing subscribers', () => { // 检查单键、批量和全量清理对订阅的影响
    const read = (key: string) => getStore<string, []>(key).read({}, [])?.data; // 按键读取缓存值，缺失时返回 undefined
    const values: string[] = []; // 保存清理前后收到的更新
    const stop = getStore<string, []>('a').subscribe((value) => values.push(value)); // 持续订阅 a，观察清理是否会解除订阅
    for (const key of ['a', 'b', 'c']) getStore<string, []>(key).mutate(key, [], keep); // 分别写入三个键，以键名作为各自的初值
    clearCache('a'); // 先只清除 a
    assert.equal(read('a'), undefined); // 确认指定的记录已被移除
    assert.equal(read('b'), 'b'); // 确认未指定的 b 仍可读取
    clearCache(['b', 'c']); // 一次清除 b 和 c
    assert.equal(read('b'), undefined); // 检查批量清理覆盖了第一个键
    assert.equal(read('c'), undefined); // 检查批量清理也覆盖了第二个键
    getStore<string, []>('a').mutate('new', [], keep); // 重新写入 a，验证原订阅依然有效
    getStore<string, []>('d').mutate('another', [], keep); // 增加另一个键以检验全量清理
    clearCache(); // 不传参数，清空所有内置缓存
    assert.equal(read('a'), undefined); // 确认重新写入的 a 已被清除
    assert.equal(read('d'), undefined); // 确认新增的 d 也已被清除
    assert.deepEqual(values, ['a', 'new']); // 订阅者收到两次写入，清理期间没有额外通知
    stop(); // 释放跨越多次清理的订阅
  }); // 确认清理只移除缓存记录，保留现有订阅

  it('expires after five minutes by default and cancels outdated eviction timers', (t) => { // 检查默认过期时间和覆盖写入后的计时
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 同步模拟写入时间与过期计时器
    const store = getStore<string, []>('ttl'); // 为过期测试创建独立存储
    const stop = store.subscribe(() => {}); // 保持订阅，让记录过期后仍可复用同一存储
    store.mutate('initial', [], {}); // 省略保留时长，使用默认配置写入
    t.mock.timers.tick(299999); // 推进到五分钟还差一毫秒的时刻
    assert.equal(store.read({}, [])?.data, 'initial'); // 截止时间前仍能读到初值
    t.mock.timers.tick(1); // 再推进一毫秒，恰好到达过期时刻
    assert.equal(store.read({}, []), undefined); // 确认默认保留时间为五分钟

    store.mutate('old', [], { cacheTime: 10 }); // 写入一条十毫秒后过期的记录
    t.mock.timers.tick(5); // 让旧记录的保留时间过去一半
    store.mutate('new', [], { cacheTime: 10 }); // 覆盖旧值并重新计时十毫秒
    t.mock.timers.tick(5); // 到达旧值原定的过期时刻
    assert.equal(store.read({}, [])?.data, 'new'); // 旧计时器不能提前清除新记录
    clearCache('ttl'); // 主动清理当前记录及其过期计时器
    store.mutate('permanent', [], keep); // 改用无限期保留配置写入
    t.mock.timers.tick(600000); // 将时钟推进十分钟，超过此前所有过期时间
    assert.equal(store.read({}, [])?.data, 'permanent'); // 确认没有遗留计时器删除永久记录
    stop(); // 解除用于保留存储的订阅
  }); // 验证过期时刻由当前记录的配置决定

  it('retains long-lived entries and checks expiry even when a timer is delayed', (t) => { // 验证长缓存与后台计时延迟
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 使用模拟时钟覆盖一个月的保留周期
    const store = getStore<string, []>('monthly'); // 使用独立的测试键
    const month = 30 * 24 * 60 * 60 * 1000; // 三十天超过一次定时器的有符号整数上限
    store.mutate('month', [], { cacheTime: month }); // 写入保留一个月的记录
    t.mock.timers.tick(2_147_483_647); // 走到首段最长计时结束
    assert.equal(store.read({})?.data, 'month'); // 只结束一次计时，不能提前删除数据
    t.mock.timers.tick(month - 2_147_483_647); // 再经过剩余时间
    assert.equal(store.read({}), undefined); // 到期正常清理
    store.mutate('short', [], { cacheTime: 100 }); // 另写一条短期记录
    t.mock.timers.setTime(month + 101); // 只推进日期，不执行积压的定时器，模拟后台挂起
    assert.equal(store.read({}), undefined); // 即使回调尚未触发也不能再返回已过期数据
  }); // 缓存时效按实际写入时间判断

  it('passes params and write time to custom storage and leaves its expiry to the caller', (t) => { // 检查自定义存储收到的记录及其过期策略
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 42 }); // 固定初始时间戳，便于精确核对写入时间
    const store = getStore<string, [number]>('external'); // 指定服务接收一个数字参数并返回字符串
    let saved: { data: string; params: [number]; time: number } | undefined; // 用局部变量模拟外部存储的一条完整记录
    const options: UseOptions<string, [number]> = { // 配置与服务类型一致的自定义缓存读写函数
      cacheTime: 10, // 设置较短的内置保留时间，便于观察外部记录是否受影响
      setCache: (record) => { // 接收存储层生成的完整记录
        saved = record; // 保留记录本身，供后续比对引用
      }, // 写入时由外部存储接管记录
      getCache: ([id]) => (id === saved?.params[0] ? saved : undefined), // 仅在查询编号与已存参数一致时返回记录
    }; // 成对提供读写函数以启用自定义存储
    store.mutate('value', [7], options); // 按编号 7 手动写入数据
    assert.deepEqual(saved, { data: 'value', params: [7], time: 42 }); // 核对数据、调用参数和实际写入时间
    assert.equal(store.read({}, [7]), undefined); // 按默认方式读取时，内置存储中没有副本
    assert.equal(store.read(options, [8]), undefined); // 编号不匹配时外部查询应返回空值
    clearCache(); // 尝试通过全量清理移除记录
    t.mock.timers.tick(100); // 推进时间，越过内置缓存的保留期限
    assert.equal(getStore<string, [number]>('external').read(options, [7]), saved); // 重新取得存储后仍能按原参数读到同一个外部对象
  }); // 确认外部缓存的清理和过期由调用方控制

  it('shares automatic requests until the last consumer releases them', async () => { // 检查自动请求共享及最后一位使用者退出时的行为
    const store = getStore<string, []>('shared'); // 取得两个调用方将要共用的存储
    const pending = Promise.withResolvers<string>(); // 手动控制服务完成的时机
    let signal: AbortSignal; // 保存请求的取消信号以便检查
    const first = store.request([], keep, false, (s) => { // 第一个调用方发起自动请求
      signal = s; // 记录底层服务收到的信号
      return pending.promise; // 暂缓返回结果，让第二个调用方有机会加入
    }); // 第一个调用方持有仍在等待的请求
    const second = getStore<string, []>('shared').request([], keep, false, () => // 第二个调用方按同一键发起自动请求
      assert.fail('duplicate request'), // 如果服务被重复调用，立即判定测试失败
    ); // 第二个调用方应直接加入现有请求
    assert.equal(first.promise, second.promise); // 确认两个调用方等待同一个 Promise
    first.release(); // 模拟第一个调用方提前卸载
    assert.equal(signal!.aborted, false); // 仍有使用者时，底层请求应继续运行
    pending.resolve('shared'); // 让共享请求成功返回
    assert.equal(await second.promise, 'shared'); // 剩余调用方正常取得共享结果
    second.release(); // 第二个调用方在完成后释放请求
    assert.equal(store.read({}, [])?.data, 'shared'); // 请求结束后仍可读取成功写入的结果

    const abandoned = Promise.withResolvers<string>(); // 准备一轮将在完成前失去所有使用者的请求
    const last = store.request([], keep, false, (s) => { // 让唯一的调用方发起新一轮请求
      signal = s; // 保存新一轮的取消信号
      return abandoned.promise; // 让底层服务保持等待，模拟迟到的响应
    }); // 此时只有一个调用方持有请求
    last.release(); // 在响应到达前释放最后一份占用
    assert.equal(signal!.aborted, true); // 最后一位使用者退出后应触发取消
    abandoned.resolve('too late'); // 模拟忽略取消信号的服务稍后返回
    assert.equal(await last.promise, 'too late'); // 原调用方仍可取得服务实际返回的值
    assert.equal(store.read({}, [])?.data, 'shared'); // 已放弃的请求不能覆盖之前的成功记录
  }); // 验证共享请求只在无人等待时才被取消

  it('forces manual requests and preserves each result without stale writes', async () => { // 检查强制请求和旧请求乱序完成时的结果
    const store = getStore<string, [number]>('manual'); // 创建带数字参数的存储，以区分两次调用
    const previous = Promise.withResolvers<string>(); // 控制旧请求在新请求之后完成
    const first = store.request([1], keep, false, () => previous.promise); // 先用参数 1 发起尚未完成的自动请求
    const second = store.request([2], keep, true, async () => 'new'); // 改用参数 2 强制发起独立请求
    assert.equal(await second.promise, 'new'); // 手动请求无需等待旧请求即可得到新值
    second.release(); // 释放已经完成的手动请求
    previous.resolve('old'); // 让旧响应在新值写入后才到达
    assert.equal(await first.promise, 'old'); // 原调用方仍应获得自己请求的结果
    first.release(); // 释放旧请求的占用
    assert.equal(first.current(), false); // 确认旧请求已失去写入资格
    assert.equal(store.read({}, [2])?.data, 'new'); // 缓存保留较新请求的数据
    assert.deepEqual(store.read({}, [2])?.params, [2]); // 缓存参数也应与较新请求一致
  }); // 验证各调用方独立取值，只有最新请求可写入

  it('protects mutate from an older response and starts a new automatic request', async () => { // 检查手动更新能否阻止旧响应写入及再次复用
    const store = getStore<string, []>('mutated'); // 取得手动更新和两轮自动请求共用的存储
    const values: string[] = []; // 记录所有对外发布的值
    const stop = store.subscribe((value) => values.push(value)); // 订阅该键以捕获可能误发的旧响应
    const previous = Promise.withResolvers<string>(); // 暂缓旧响应，留出手动更新的时间
    const first = store.request([], keep, false, () => previous.promise); // 在编辑前发起首轮自动请求
    getStore<string, []>('mutated').mutate('edited', [], keep); // 从另一个同键入口提交编辑值
    assert.equal(first.current(), false); // 手动更新应立即使旧请求失效
    const next = Promise.withResolvers<string>(); // 独立控制编辑后新请求的返回时机
    const second = store.request([], keep, false, () => next.promise); // 再发一次同键自动请求
    assert.notEqual(first.promise, second.promise); // 确认新调用没有复用已失效的请求
    previous.resolve('old'); // 让编辑前的响应先到达
    assert.equal(await first.promise, 'old'); // 旧调用方仍可得到原响应
    first.release(); // 释放旧请求，保留新请求
    assert.equal(store.read({}, [])?.data, 'edited'); // 旧响应不能覆盖编辑值
    assert.deepEqual(values, ['edited']); // 旧响应也不能向订阅者广播
    next.resolve('latest'); // 让编辑后发起的请求成功完成
    assert.equal(await second.promise, 'latest'); // 新调用方应收到最新结果
    second.release(); // 释放编辑后的请求
    assert.deepEqual(values, ['edited', 'latest']); // 订阅者应依次收到编辑值和最新响应
    stop(); // 移除记录更新顺序的订阅
  }); // 验证手动更新能阻止旧响应，又允许后续刷新

  it('keeps the last success on failure and allows subsequent requests', async () => { // 检查请求失败时保留旧值以及之后的恢复能力
    const store = getStore<string, []>('error'); // 为失败和恢复两轮请求共用一个键
    store.mutate('success', [], keep); // 预先写入最近一次成功的数据
    const failed = store.request([], keep, false, async () => { // 发起一轮会失败的自动请求
      throw new Error('network'); // 模拟网络故障
    }); // 让调用方持有失败请求以检查错误
    await assert.rejects(failed.promise, /network/); // 确认网络错误原样传递给调用方
    failed.release(); // 释放失败的请求
    assert.equal(store.read({}, [])?.data, 'success'); // 失败不能清空上一次成功的数据
    const recovered = store.request([], keep, false, async () => 'recovered'); // 模拟网络恢复后再次自动请求
    assert.equal(await recovered.promise, 'recovered'); // 确认后续调用没有复用失败结果
    recovered.release(); // 释放已恢复的请求
    assert.equal(store.read({}, [])?.data, 'recovered'); // 恢复成功后缓存应更新为新值
  }); // 验证失败保留旧数据且不妨碍再次请求

  it('stops obsolete unlimited retry timers after mutate or a forced request', async (t) => { // 检查手动更新和强制请求能否终止过时的无限重试
    t.mock.timers.enable({ apis: ['setTimeout'] }); // 用模拟计时器检查是否还会触发重试
    const store = getStore<string, []>('obsolete'); // 让两种失效操作作用于同一存储
    const options = { ...keep, retryCount: -1, retryInterval: 100 }; // 配置每隔一百毫秒无限重试并保留缓存
    let attempts = 0; // 统计两轮失败请求实际调用服务的总次数
    const run = (signal: AbortSignal) => // 将每轮独立的取消信号传给同一套失败逻辑
      execute<string>( // 通过执行器运行返回字符串的服务
        () => { // 构造持续离线的服务
          attempts += 1; // 每次实际调用都计入总数
          throw new Error('offline'); // 模拟同步失败以进入重试等待
        }, // 每一轮尝试都按同样的方式失败
        options, // 配置无限重试及固定间隔
        signal, // 允许存储在本轮失效时中断等待
      ); // 返回涵盖整轮重试的 Promise

    const first = store.request([], options, false, run); // 先发起一轮会无限重试的自动请求
    store.mutate('local', [], keep); // 在首次重试前写入本地值
    await assert.rejects(first.promise, { name: 'AbortError' }); // 确认手动更新使旧请求以取消错误退出
    first.release(); // 释放已被手动更新取代的请求
    const second = store.request([], options, false, run); // 再发起一轮会无限重试的自动请求
    const latest = store.request([], keep, true, async () => 'server'); // 用一次成功的强制请求取代它
    await assert.rejects(second.promise, { name: 'AbortError' }); // 确认强制请求同样中止旧的重试等待
    second.release(); // 释放第二轮失效的自动请求
    await latest.promise; // 等待强制请求提交服务端数据
    latest.release(); // 释放已成功的强制请求
    t.mock.timers.tick(1000); // 跨过十个重试间隔，检查是否仍有旧任务运行
    assert.equal(attempts, 2); // 每个失败请求都只尝试一次
    assert.equal(store.read({}, [])?.data, 'server'); // 缓存最终保留强制请求的成功结果
  }); // 确认两种操作都会停止过时的无限重试

  it('does not reuse a request invalidated synchronously by the service', async () => { // 检查服务在返回 Promise 前同步更新数据的情况
    const store = getStore<string, []>('sync'); // 为同步更新和后续请求使用同一个键
    const first = store.request([], keep, false, async () => { // 在首轮自动请求的服务函数中触发更新
      store.mutate('edited', [], keep); // 在登记共享请求前使本轮请求失效
      return 'obsolete'; // 返回已被手动更新取代的响应
    }); // 首轮请求返回时已失去复用资格
    const second = store.request([], keep, false, async () => 'latest'); // 紧接着发起另一轮自动请求
    assert.equal(await first.promise, 'obsolete'); // 首轮调用仍能拿到自己的返回值
    assert.equal(await second.promise, 'latest'); // 第二轮应独立执行并拿到最新值
    first.release(); // 释放同步失效的首轮请求
    second.release(); // 释放后续独立请求
    assert.equal(store.read({}, [])?.data, 'latest'); // 确认最终写入的是第二轮响应
  }); // 确认同步失效的请求不会被后续调用复用
}); // 缓存用例覆盖数据保留、订阅通知与并发写入

describe('execute', () => { // 分组验证服务执行、重试间隔和取消行为
  it('does not retry immediately when the interval exceeds the timer limit', async (t) => { // 超长重试间隔不能溢出为立即重试
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 模拟多段定时器
    const limit = 2_147_483_647; // 一次可安全等待的最长毫秒数
    let attempts = 0; // 只统计实际尝试次数
    const pending = execute(async () => { // 第一次失败后按指定间隔再试
      attempts += 1; // 统计服务调用
      if (attempts === 1) throw new Error('retry'); // 进入延时
      return attempts; // 第二次成功结束
    }, { retryCount: 1, retryInterval: limit + 100 }, new AbortController().signal); // 比单次计时器上限多等待一百毫秒
    await settle(); // 等第一次拒绝进入重试等待
    t.mock.timers.tick(limit); // 完成第一段等待
    await settle(); // 让下一段计时器就绪
    assert.equal(attempts, 1); // 实际重试时间尚未到达
    t.mock.timers.tick(100); // 推进最后一百毫秒
    assert.equal(await pending, 2); // 到达指定时刻才进行唯一一次重试
  }); // 超长延时也应遵循原重试次数

  it('rejects a synchronous service error once by default', async () => { // 检查默认配置下同步异常的传递方式
    const service = () => { // 定义一个在返回 Promise 前就会抛错的服务
      throw new Error('sync'); // 模拟同步抛出的业务异常
    }; // 让执行器捕获这次同步失败
    await assert.rejects(execute(service, {}, new AbortController().signal), /sync/); // 不配置重试时，执行器应直接以原错误拒绝请求
  }); // 确认同步异常可由调用方按 Promise 失败处理

  it('waits through synchronous and asynchronous failures for the final result', async (t) => { // 检查连续出现同步和异步错误时能否等到最终成功
    t.mock.timers.enable({ apis: ['setTimeout'] }); // 模拟重试定时器以精确控制尝试时机
    let attempts = 0; // 统计包括首次执行在内的服务调用次数
    const service = () => { // 让同一服务依次表现出两种失败和一次成功
      attempts += 1; // 先计数，再按调用次序决定结果
      if (attempts === 1) throw new Error('sync'); // 首次调用直接抛出同步错误
      if (attempts === 2) return Promise.reject(new Error('async')); // 第一次重试以异步方式报告错误
      return Promise.resolve('ok'); // 第二次重试返回成功结果
    }; // 三次尝试共用同一个计数器
    const request = execute( // 保存调用方从首次执行起就等待的 Promise
      service, // 传入会在第三次调用成功的服务
      { retryCount: 2, retryInterval: 100 }, // 允许重试两次，每次间隔一百毫秒
      new AbortController().signal, // 使用未取消的信号让两次重试都有机会执行
    ); // 后续只需等待这一个 Promise
    for (const count of [1, 2]) { // 依次核对两次重试的触发时刻
      t.mock.timers.tick(99); // 先推进到重试前一毫秒
      await settle(); // 等待已经就绪的回调运行
      assert.equal(attempts, count); // 间隔未满时调用次数应保持不变
      t.mock.timers.tick(1); // 补足一百毫秒的等待时间
      // 先让本次服务调用结束并安排下次重试，再推进模拟时钟。
      await settle(); // 等待本轮尝试处理完返回值或错误
      assert.equal(attempts, count + 1); // 到达重试时刻应恰好多执行一次
    } // 两种失败均按相同的固定间隔重试
    assert.equal(await request, 'ok'); // 最初返回的 Promise 应直接给出最终成功值
  }); // 确认中途失败不会提前结束调用方的等待

  it('backs off to 30 seconds and rejects with the last error after all retries', async (t) => { // 检查默认退避上限以及重试耗尽后抛出的错误
    t.mock.timers.enable({ apis: ['setTimeout'] }); // 模拟长时间的退避等待
    let attempts = 0; // 记录服务实际执行到第几次
    const service = async () => { // 定义一个每次都异步失败的服务
      attempts += 1; // 为本次失败分配序号
      throw new Error('attempt ' + attempts); // 将序号写入错误消息以区分各次失败
    }; // 通过错误序号判断最终抛出的是哪次失败
    const request = execute(service, { retryCount: 6 }, new AbortController().signal); // 仅指定重试六次，沿用默认退避策略
    const failure = assert.rejects(request, /attempt 7/); // 提前监听失败，预期收到第七次尝试的错误
    await settle(); // 等待首次异步失败安排重试
    for (const ms of [2000, 4000, 8000, 16000, 30000, 30000]) { // 逐轮检查间隔从两秒翻倍，到三十秒后保持不变
      const before = attempts; // 记录本轮等待前的调用次数
      t.mock.timers.tick(ms - 1); // 将时钟推进到预期间隔还差一毫秒
      await settle(); // 等待已就绪的异步操作完成
      assert.equal(attempts, before); // 预期时刻之前不得提前重试
      t.mock.timers.tick(1); // 再推进一毫秒到达本轮重试时刻
      await settle(); // 等待服务失败并处理下一步重试安排
      assert.equal(attempts, before + 1); // 每个退避间隔结束时只应增加一次调用
    } // 六轮等待覆盖间隔翻倍和达到上限后的两次重试
    await failure; // 确认重试耗尽后返回最后一次错误
  }); // 验证默认退避最多等待三十秒

  it('never retries AbortError or starts work with an aborted signal', async () => { // 检查服务主动取消和启动前已取消这两种情形
    const controller = new AbortController(); // 两轮调用共用一个可主动取消的信号源
    let attempts = 0; // 记录服务真正启动的次数
    const service = async () => { // 定义一个主动报告取消的服务
      attempts += 1; // 只有进入服务函数时才增加计数
      throw abortError(); // 抛出标准取消错误，区别于可重试的故障
    }; // 用服务自身的取消错误测试提前退出
    const run = () => execute(service, { retryCount: 2, retryInterval: 0 }, controller.signal); // 即使允许立即重试两次，也应尊重取消
    await assert.rejects(run(), { name: 'AbortError' }); // 首次调用应直接向外传递取消错误
    controller.abort(); // 第二次启动前先取消信号
    await assert.rejects(run(), { name: 'AbortError' }); // 信号已经取消时也应返回取消错误
    assert.equal(attempts, 1); // 首次调用没有重试，第二次调用跳过服务
  }); // 验证两条取消路径都不会触发多余调用

  it('stops an unlimited retry loop when unmounted during a delay', async (t) => { // 检查卸载发生在重试等待期间时能否停止无限重试
    t.mock.timers.enable({ apis: ['setTimeout'] }); // 用模拟时钟控制重试与卸载的先后顺序
    const controller = new AbortController(); // 用取消信号模拟组件卸载
    let attempts = 0; // 统计卸载前后的服务执行次数
    const service = async () => { // 构造一直无法连接的异步服务
      attempts += 1; // 记录实际到达服务的每次尝试
      throw new Error('offline'); // 模拟持续离线，让执行器不断安排重试
    }; // 服务不会自行恢复，需通过取消终止重试
    const request = execute(service, { retryCount: -1, retryInterval: 10 }, controller.signal); // 每隔十毫秒重试一次，不限制重试次数
    await settle(); // 等待首次失败进入计时阶段
    t.mock.timers.tick(10); // 触发第一次重试
    await settle(); // 等待第一次重试失败并进入下一轮等待
    controller.abort(); // 在第二次重试触发前模拟卸载
    await assert.rejects(request, { name: 'AbortError' }); // 整轮请求应以取消错误结束
    t.mock.timers.tick(100); // 继续推进十个间隔，检查残留的重试计时器
    await settle(); // 等待可能被触发的回调执行
    assert.equal(attempts, 2); // 服务只执行了首次调用和第一次重试
  }); // 确认卸载可以终止等待中的无限重试

  it('keeps the actual completion of a request in flight at unmount', async (t) => { // 检查卸载时已发出的请求能否保留实际结果
    t.mock.timers.enable({ apis: ['setTimeout'] }); // 模拟两个服务的响应延迟
    const controller = new AbortController(); // 用同一信号同时通知两轮请求卸载
    const options = { retryCount: 2 }; // 允许失败时重试，以检验取消后是否还会重试
    const ok = execute( // 启动一轮稍后成功的请求
      () => new Promise((resolve) => setTimeout(() => resolve(42), 50)), // 让服务在五十毫秒后返回数字 42
      options, // 使用同一份重试配置作为对照
      controller.signal, // 将本轮请求关联到卸载信号
    ); // 保存成功分支的 Promise，等卸载后检查
    const failed = execute( // 同时启动一轮稍后失败的请求
      () => new Promise((_, reject) => setTimeout(() => reject(new Error('network')), 50)), // 让服务在五十毫秒后报告网络错误
      options, // 为失败请求提供可用的重试次数
      controller.signal, // 使用与成功分支相同的卸载信号
    ); // 保存失败分支的 Promise，等卸载后核对错误
    controller.abort(); // 在两个服务都已启动但尚未完成时模拟卸载
    t.mock.timers.tick(50); // 推进到两项服务实际返回的时刻
    assert.equal(await ok, 42); // 成功请求仍应返回服务给出的数字
    await assert.rejects(failed, /network/); // 失败请求应保留网络错误且不再重试
  }); // 确认卸载不会改写在途请求的实际结果
}); // 执行器用例覆盖重试过程和不同取消时机

describe('createScheduler', () => { // 覆盖防抖、节流和取消时各次调用的结果
  const aborted = { name: 'AbortError' }; // 取消统一按错误名 AbortError 断言

  it('starts requests synchronously by default and preserves their independent results', async () => { // 验证默认立即执行且各自返回结果
    const scheduler = createScheduler(); // 不配置防抖或节流
    const calls: number[] = []; // 按实际执行顺序记录任务编号
    const first = scheduler.run(async () => calls.push(1)); // 提交任务 1，返回追加后的数组长度
    const second = scheduler.run(async () => calls.push(2)); // 紧接着提交任务 2，不等待前一个结果
    assert.deepEqual(calls, [1, 2]); // 等待 Promise 之前两个任务就应已执行
    assert.equal(scheduler.pending(), false); // 已经启动的任务不算排队等待
    scheduler.cancel(); // 尝试取消尚未启动的任务
    assert.deepEqual(await Promise.all([first, second]), [1, 2]); // 两个已启动的任务分别得到 1 和 2
  }); // 取消队列不影响已经执行的任务

  it('rejects replaced debounce calls and runs all finally handlers', async (t) => { // 验证防抖被替换的调用也能执行 finally
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 同步模拟系统时间和防抖定时器
    const scheduler = createScheduler({ debounceWait: 300 }); // 将防抖等待时间设为 300 毫秒
    const calls: string[] = []; // 只记录实际发出的搜索词
    let settled = 0; // 统计已执行 finally 的调用次数
    const request = (query: string) => // 模拟每次输入关键词时发起搜索
      scheduler // 将本次输入交给同一调度器
        .run(async () => { // 只有通过防抖的任务才会执行
          calls.push(query); // 记录实际用于查询的关键词
          return query; // 用搜索词模拟接口返回值
        }) // 将执行结果传给后续的 Promise 处理器
        .finally(() => { // 成功和取消都应进入清理逻辑
          settled += 1; // 每个调用完成时累计一次
        }); // 返回可观察清理结果的 Promise

    const a = assert.rejects(request('a'), aborted); // 首次输入 a，预期被下一次输入取消
    t.mock.timers.tick(100); // 距上次输入只过了 100 毫秒
    const ab = assert.rejects(request('ab'), aborted); // 改为 ab，预期也会被替换
    t.mock.timers.tick(100); // 继续在防抖等待期内输入
    const abc = request('abc'); // 保留最后输入的 abc 及其 Promise
    await Promise.all([a, ab]); // 不等最终请求发出就应收到两次取消
    assert.equal(scheduler.pending(), true); // 最后一次搜索仍在队列中
    t.mock.timers.tick(299); // 推进到最后一次输入后的第 299 毫秒
    assert.deepEqual(calls, []); // 等待时间未满，接口应尚未调用
    t.mock.timers.tick(1); // 再过 1 毫秒触发尾部执行
    assert.equal(await abc, 'abc'); // 最终调用应得到 abc 的查询结果
    assert.equal(settled, 3); // 两次取消和一次成功都执行了 finally
    assert.equal(scheduler.pending(), false); // 请求发出后不再有排队任务
    assert.deepEqual(calls, ['abc']); // 实际只查询了最后输入的 abc
  }); // 三次调用都已完成，只有一次发出请求

  it('enforces debounceMaxWait under sustained input', async (t) => { // 验证持续输入时防抖有最长等待时间
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 用同一时钟控制防抖延时和最长等待时间
    const scheduler = createScheduler({ debounceWait: 100, debounceMaxWait: 250 }); // 常规等待 100 毫秒，累计最多等 250 毫秒
    const calls: number[] = []; // 记录最终执行的输入编号
    const request = (i: number) => scheduler.run(async () => calls.push(i)); // 以数组长度作为本次执行的返回值
    for (let i = 0; i < 3; i++) { // 连续提交编号 0、1、2 的输入
      // 未消费的取消也不应产生 unhandledRejection。
      request(i); // 故意忽略即将被替换的 Promise
      t.mock.timers.tick(80); // 每隔 80 毫秒输入，持续重置常规等待时间
    } // 此时距首次输入共 240 毫秒
    const last = request(3); // 在到达最长等待时间前提交编号 3
    t.mock.timers.tick(9); // 前进至第 249 毫秒
    assert.deepEqual(calls, []); // 尚未触及上限，应继续等待
    t.mock.timers.tick(1); // 到达第 250 毫秒，触发强制执行
    assert.equal(await last, 1); // 数组长度为 1，表示只执行了一次
    assert.deepEqual(calls, [3]); // 达到上限时执行的是最新输入 3
  }); // 持续输入不会让任务无限延期

  it('runs the first and last throttle calls and aborts just the replaced one', async (t) => { // 验证默认节流保留首尾调用并取消中间调用
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 模拟时间以精确控制节流窗口
    const scheduler = createScheduler({ throttleWait: 200 }); // 节流窗口设为 200 毫秒
    const calls: number[] = []; // 保存实际执行的任务编号
    const request = (i: number) => scheduler.run(async () => calls.push(i)); // 返回任务执行后数组的长度
    const first = request(1); // 首次调用立即执行
    t.mock.timers.tick(50); // 推进到窗口内第 50 毫秒
    const ignored = request(2); // 第二次调用暂时等待窗口结束
    t.mock.timers.tick(50); // 再过 50 毫秒，仍在同一窗口内
    const last = request(3); // 第三次调用替换等待中的第二次
    assert.deepEqual(calls, [1]); // 窗口尚未结束，只有首次调用已执行
    await assert.rejects(ignored, aborted); // 被替换的第二次调用应收到取消错误
    t.mock.timers.tick(100); // 到达窗口末尾，执行最后一个任务
    assert.deepEqual(await Promise.all([first, last]), [1, 2]); // 首尾任务分别返回执行后的数组长度
    assert.deepEqual(calls, [1, 3]); // 核对执行顺序，确保未执行任务 2
  }); // 窗口内只有被替换的调用被取消

  it('rejects leading-only suppression immediately without disturbing an active request', async (t) => { // 验证仅首次执行时立即取消重复调用且不干扰在途请求
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 用模拟时钟区分节流窗口和请求耗时
    for (const options of [ // 对两种仅在开始时执行的配置复用断言
      { throttleWait: 100, throttleTrailing: false }, // 节流时关闭窗口末尾的补发
      { debounceWait: 100, debounceLeading: true, debounceTrailing: false }, // 防抖时开启首次执行并关闭末尾执行
    ]) { // 分别验证两种配置的取消行为
      const scheduler = createScheduler(options); // 每轮使用独立的调度状态
      const first = scheduler.run( // 启动一个跨越整个等待窗口的请求
        () => new Promise((resolve) => setTimeout(() => resolve(1), 200)), // 模拟 200 毫秒后返回 1 的慢请求
      ); // 保留慢请求的 Promise，稍后检查其结果
      await assert.rejects( // 在推进时钟前就应收到取消错误
        scheduler.run(async () => assert.fail('suppressed')), // 重复调用若被实际执行，立即判定测试失败
        aborted, // 只接受预期的 AbortError
      ); // 验证取消无需等待窗口结束
      assert.equal(scheduler.pending(), false); // 禁用末尾执行后不应保留待发任务
      t.mock.timers.tick(100); // 前进 100 毫秒，首个慢请求仍未完成
      assert.equal(await scheduler.run(async () => 2), 2); // 新窗口已能独立执行并返回 2
      t.mock.timers.tick(100); // 再过 100 毫秒，慢请求到达返回时间
      assert.equal(await first, 1); // 首次调用仍得到自己的结果 1
    } // 两种配置都必须通过同一组断言
  }); // 忽略重复调用不会取消已启动的请求

  it('applies debounce before throttle and cleans up both stages on cancellation', async (t) => { // 验证先防抖再节流，取消时清理两个阶段
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 共用模拟时钟观察两个阶段的衔接
    const scheduler = createScheduler({ // 配置串联的防抖与节流
      debounceWait: 50, // 首先等待输入稳定 50 毫秒
      throttleWait: 100, // 通过防抖后再进入 100 毫秒节流窗口
      throttleLeading: false, // 禁用节流首次执行，使任务等到窗口结束
    }); // 两阶段都有机会保留待执行任务
    const calls: number[] = []; // 用实际执行记录检测是否有漏取消的任务
    const request = (i: number) => scheduler.run(async () => calls.push(i)); // 为每次提交附加唯一编号
    const first = request(1); // 将第一个任务放入防抖队列
    t.mock.timers.tick(50); // 防抖结束，第一个任务转入节流等待
    const second = request(2); // 第二个任务开始独立的防抖等待
    t.mock.timers.tick(49); // 在第二个任务通过防抖前停下
    scheduler.cancel(); // 同时取消防抖和节流中的任务
    await assert.rejects(first, aborted); // 节流阶段的任务应收到取消错误
    await assert.rejects(second, aborted); // 防抖阶段的任务也应收到取消错误
    assert.equal(scheduler.pending(), false); // 确认两个阶段均已清空
    t.mock.timers.tick(500); // 大幅推进时间，覆盖原有定时器的触发时刻
    assert.deepEqual(calls, []); // 已取消的任务不应在稍后执行

    const third = request(3); // 取消后复用同一调度器
    t.mock.timers.tick(40); // 在防抖结束前再等 40 毫秒
    const fourth = request(4); // 第四个任务替换第三个任务
    await assert.rejects(third, aborted); // 第三个任务在防抖阶段即被取消
    t.mock.timers.tick(50); // 第四个任务通过防抖并进入节流
    t.mock.timers.tick(99); // 推进到节流窗口结束前 1 毫秒
    assert.deepEqual(calls, []); // 两段等待未全部完成，不应提前执行
    t.mock.timers.tick(1); // 到达节流窗口末尾
    assert.equal(await fourth, 1); // 第四个任务是唯一实际执行的任务
    assert.deepEqual(calls, [4]); // 核对取消后没有旧任务混入执行记录
  }); // 调度器清空后可按原有顺序重新调度

  it('settles calls even with both edges disabled and forwards synchronous errors', async (t) => { // 验证禁用首尾执行和任务同步抛错时的 Promise 结果
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 控制延迟执行的准确时刻
    const muted = createScheduler({ // 构造不允许任何调用执行的节流配置
      throttleWait: 10, // 开启 10 毫秒节流窗口
      throttleLeading: false, // 禁止窗口开始时执行
      throttleTrailing: false, // 禁止窗口结束时补发
    }); // 该配置没有可用的执行时机
    await assert.rejects( // 确认被禁用的调用能够及时拒绝
      muted.run(async () => assert.fail('disabled')), // 若实际运行任务，说明禁用设置失效
      aborted, // 预期收到取消错误
    ); // 不必推进时间也能完成取消断言
    assert.equal(muted.pending(), false); // 不应留下永远等不到执行的任务

    const scheduler = createScheduler({ debounceWait: 10 }); // 使用 10 毫秒防抖测试延迟抛错
    const request = scheduler.run(() => { // 保存调度器返回的 Promise
      throw new Error('server error'); // 模拟任务尚未返回 Promise 就抛出异常
    }); // 异常将在防抖结束后由调度器捕获
    t.mock.timers.tick(10); // 到达执行时刻，触发同步异常
    await assert.rejects(request, /server error/); // 调用方应从 Promise 收到原始服务错误
  }); // 业务异常必须与调度取消区分
}); // 调度测试覆盖默认执行、合并、取消与异常

describe('automatic refresh', () => { // 验证轮询与聚焦刷新如何配合请求状态和浏览器事件
  let events: EventTarget; // 用事件目标模拟窗口的监听与派发
  const page = { visibilityState: 'visible' }; // 默认页面处于可见状态
  const network = { onLine: true }; // 默认网络已连接
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator'); // 保存原有的浏览器信息属性，便于用例结束后还原
  const emit = (event: string) => events.dispatchEvent(new Event(event)); // 通过模拟窗口派发指定类型的事件

  beforeEach(() => { // 为每个用例准备独立的浏览器环境
    events = new EventTarget(); // 新建事件目标，避免复用上个用例的监听器
    page.visibilityState = 'visible'; // 将页面恢复为可见
    network.onLine = true; // 将网络恢复为在线
    Object.assign(globalThis, { window: events, document: page }); // 让刷新逻辑能订阅窗口事件并读取可见性
    Object.defineProperty(globalThis, 'navigator', { value: network, configurable: true }); // 用可还原的属性模拟浏览器联网状态
  }); // 每个用例从相同的页面与网络状态开始

  afterEach(() => { // 每次用例完成后清理全局模拟对象
    Reflect.deleteProperty(globalThis, 'window'); // 移除模拟窗口
    Reflect.deleteProperty(globalThis, 'document'); // 移除模拟文档
    if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator); // 若运行环境原有 navigator，则恢复其属性定义
    else Reflect.deleteProperty(globalThis, 'navigator'); // 若原本没有该属性，则直接移除
  }); // 避免模拟浏览器环境影响其他测试

  it('continues after cache hits and pauses throughout a retry round', (t) => { // 验证命中缓存后继续轮询，重试期间暂停自动刷新
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 让轮询和缓存时间判断使用同一个模拟时钟
    const calls: number[] = []; // 记录每次实际触发刷新的时间
    const controller = createAutoRefresh( // 创建可模拟缓存命中和长时间重试的控制器
      () => { // 每次刷新时模拟一轮请求
        controller.start(); // 标记本轮已开始，暂停新的刷新
        calls.push(Date.now()); // 记录本轮请求的开始时刻
        if (Date.now() < 25000) controller.finish('cached'); // 前两轮直接命中缓存，第三轮保持请求中
      }, // 留待测试主动通知第三轮重试完成
      () => true, // 模拟没有手动调用排队的情形
    ); // 刷新时机仅由请求状态和订阅配置决定
    const stop = controller.subscribe({ pollingInterval: 10000, refreshOnWindowFocus: true }); // 开启每 10 秒一次的轮询及窗口聚焦刷新
    emit('focus'); // 首次请求尚未完成时触发聚焦
    assert.equal(calls.length, 0); // 首次请求完成前不应自动刷新
    controller.finish('success'); // 模拟首次请求成功，启动轮询计时
    for (let i = 0; i < 3; i++) t.mock.timers.tick(10000); // 分三次到达第 10、20、30 秒的轮询时刻
    emit('focus'); // 在第三轮重试期间再次触发聚焦
    t.mock.timers.tick(15000); // 让重试持续超过一个轮询间隔
    assert.deepEqual(calls, [10000, 20000, 30000]); // 两次缓存命中后继续轮询，重试中未重复发起请求
    controller.finish('success'); // 第 45 秒通知控制器重试成功
    t.mock.timers.tick(10000); // 从重试完成时再等一个轮询间隔
    assert.equal(calls.at(-1), 55000); // 下一次刷新应出现在第 55 秒
    stop?.(); // 取消本用例的轮询定时器和事件订阅
  }); // 确认下一轮从本轮全部重试结束后开始计时

  it('resumes once after hiding or losing connectivity and throttles focus events', (t) => { // 验证恢复可见或联网时只补发一次，并限制聚焦频率
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 用模拟时钟检查聚焦间隔的边界
    let calls = 0; // 统计轮询和事件触发的刷新总次数
    const controller = createAutoRefresh( // 创建每次刷新都立即成功的控制器
      () => { // 用同步回调模拟一次完整的刷新
        calls += 1; // 每实际触发一次就累加一次
        controller.start(); // 通知控制器开始请求
        controller.finish('success'); // 模拟请求立即成功并重排下一次轮询
      }, // 确保后续事件不会因请求未结束而被忽略
      () => true, // 允许自动刷新，无手动请求干扰
    ); // 用刷新次数判断是否发生重复请求
    const stop = controller.subscribe({ // 同时配置轮询和聚焦监听
      pollingInterval: 100, // 每 100 毫秒轮询一次
      pollingWhenHidden: false, // 页面隐藏时暂停轮询
      refreshOnWindowFocus: true, // 允许窗口聚焦触发刷新
      focusTimespan: 50, // 两次聚焦刷新至少间隔 50 毫秒
    }); // 保存清理函数，稍后验证取消订阅的效果
    controller.finish('success'); // 首次成功后开始轮询
    page.visibilityState = 'hidden'; // 模拟页面切入后台
    t.mock.timers.tick(100); // 隐藏期间到达首次轮询时刻
    emit('focus'); // 页面仍隐藏时模拟聚焦事件
    assert.equal(calls, 0); // 隐藏期间轮询与聚焦都不应发出请求
    page.visibilityState = 'visible'; // 模拟页面回到前台
    emit('visibilitychange'); // 通知可见性变化，补发错过的轮询
    emit('focus'); // 同一时刻又触发聚焦，不能重复刷新
    t.mock.timers.tick(49); // 推进到聚焦间隔结束前 1 毫秒
    emit('focus'); // 再次触发过于频繁的聚焦事件
    assert.equal(calls, 1); // 只应执行恢复可见时的那一次刷新
    t.mock.timers.tick(1); // 刚好达到 50 毫秒的最短间隔
    emit('focus'); // 在允许再次刷新的边界触发聚焦
    assert.equal(calls, 2); // 此次聚焦应成功发起第二次刷新
    network.onLine = false; // 模拟网络断开
    t.mock.timers.tick(100); // 让下一轮轮询在离线时到期
    emit('focus'); // 在离线期间再次模拟聚焦
    assert.equal(calls, 2); // 离线时两种触发方式都不能增加请求次数
    network.onLine = true; // 恢复联网状态
    emit('online'); // 通知控制器补发离线时错过的轮询
    assert.equal(calls, 3); // 联网恢复后只应新增一次刷新
    stop?.(); // 主动停止轮询并移除事件监听
    t.mock.timers.tick(100); // 经过一个完整的轮询间隔
    emit('focus'); // 在取消订阅后再次触发聚焦
    assert.equal(calls, 3); // 停止订阅后定时器和事件都不再触发刷新
  }); // 确认恢复时能合并重复事件，停用时能彻底清理

  it('yields to pending manual calls and stops after the allowed failed rounds', (t) => { // 验证手动请求优先，连续失败超过上限时暂停轮询
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 用模拟时钟逐次触发轮询检查
    let calls = 0; // 只统计实际执行的自动刷新
    let pending = true; // 初始有手动请求排队等待
    const controller = createAutoRefresh( // 创建可控制刷新条件和失败结果的控制器
      () => { // 模拟每轮自动请求最终都失败
        calls += 1; // 记录一次实际发出的自动请求
        controller.start(); // 通知控制器本轮请求开始
        controller.finish('error'); // 按一轮最终失败累计计数
      }, // 让连续失败次数随每轮刷新递增
      () => !pending, // 只有手动请求不再排队时才允许自动刷新
    ); // 通过排队标记动态控制轮询是否让行
    const stop = controller.subscribe({ pollingInterval: 10, pollingErrorRetryCount: 1 }); // 每 10 毫秒检查一次，失败后最多再轮询一次
    controller.finish('success'); // 首次请求成功，启动下一轮计时
    t.mock.timers.tick(10); // 到达首个轮询时刻，手动调用仍在排队
    assert.equal(calls, 0); // 轮询应让手动请求先执行
    pending = false; // 模拟手动调用已离开队列
    for (let i = 0; i < 4; i++) t.mock.timers.tick(10); // 经过四次轮询间隔，足以观察超限后是否停发
    assert.equal(calls, 2); // 只允许首次失败和随后的一次重试
    controller.start(); // 模拟停止轮询后手动发起新请求
    controller.finish('success'); // 手动请求成功，清零连续失败次数
    t.mock.timers.tick(10); // 等待一个完整的轮询间隔
    assert.equal(calls, 3); // 自动刷新应恢复并发出第三次请求
    stop?.(); // 清理恢复轮询后重新安排的定时器
  }); // 验证暂停后可通过成功请求重新启用轮询

  it('keeps the focus cooldown when the polling interval changes', (t) => { // 改变轮询速度不能提前放行聚焦刷新
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 让轮询和聚焦共用可控时钟
    const calls: number[] = []; // 记录真正放行的聚焦时刻
    const controller = createAutoRefresh(() => { // 模拟立即完成的静默刷新
      controller.start(); // 聚焦时中止当前的轮询计时
      calls.push(Date.now()); // 保存本次实际发起请求的时间
      controller.finish('success'); // 让下一次事件可以检查聚焦间隔
    }, () => true); // 始终允许自动请求
    const options = { refreshOnWindowFocus: true, focusTimespan: 5000 }; // 两次聚焦至少间隔五秒
    const stop = controller.subscribe({ ...options, pollingInterval: 10000 }); // 开启较慢的轮询
    controller.finish('success'); // 完成首次查询
    emit('focus'); // 第一次聚焦立即刷新
    t.mock.timers.tick(100); // 百毫秒后调整轮询间隔
    stop?.(); // React 重新订阅前会先清理旧订阅
    const cleanup = controller.subscribe({ ...options, pollingInterval: 6000 }); // 仅改变轮询间隔
    emit('focus'); // 原来的五秒聚焦限频仍应生效
    assert.deepEqual(calls, [0]); // 更改轮询间隔没有额外触发聚焦
    t.mock.timers.tick(4900); // 刚好到达上次聚焦后的第五秒
    emit('focus'); // 达到间隔才允许再次请求
    assert.deepEqual(calls, [0, 5000]); // 聚焦计时起点保持不变
    cleanup?.(); // 清理仍在等待的轮询
  }); // 验证两种刷新方式各自的计时边界

  it('preserves the next poll when only focus or visibility options change', (t) => { // 频繁修改其他配置时仍按原定时间轮询
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 用模拟时间消除真实计时误差
    const calls: number[] = []; // 记录每轮实际请求的时间
    const controller = createAutoRefresh(() => { // 模拟轮询立即完成
      controller.start(); // 开启本轮请求
      calls.push(Date.now()); // 保留实际发起的时间点
      controller.finish('success'); // 从本轮完成时重新计时
    }, () => true); // 没有手动请求等待
    const options = { pollingInterval: 100, refreshOnWindowFocus: true }; // 固定每百毫秒一次轮询
    let stop = controller.subscribe(options); // 建立第一次订阅
    controller.finish('success'); // 初次请求完成后开始计时
    for (let i = 1; i <= 10; i++) { // 在两个轮询间隔内反复修改无关配置
      t.mock.timers.tick(20); // 每二十毫秒改变一次配置
      stop?.(); // 模拟 React 清理上一次的监听器
      stop = controller.subscribe({ ...options, pollingWhenHidden: i % 2 === 0, focusTimespan: i * 100 }); // 只改页面隐藏策略和聚焦限频
    } // 总共经过两百毫秒
    assert.deepEqual(calls, [100, 200]); // 到期时间不能随着订阅重建不断推迟
    stop?.(); // 清理下一次轮询
    const background = { pollingInterval: 100, pollingWhenHidden: false }; // 关闭聚焦刷新，单独观察轮询的恢复
    stop = controller.subscribe(background); // 隐藏期间等待恢复再请求
    page.visibilityState = 'hidden'; // 进入后台
    t.mock.timers.tick(100); // 轮询到期时页面仍隐藏
    stop?.(); // 到期后重新绑定事件
    stop = controller.subscribe({ ...background, focusTimespan: 200 }); // 更新其他配置不能丢失错过的轮询
    page.visibilityState = 'visible'; // 页面恢复可见
    emit('visibilitychange'); // 已到期的轮询应立即补发一次
    t.mock.timers.tick(1); // 原先的到期计时不能再次触发请求
    assert.deepEqual(calls, [100, 200, 300]); // 只有恢复可见时的一次补发
    stop?.(); // 清理恢复后的轮询
  }); // 验证正常轮询不会因其他配置变化而停滞

  it('ignores failures completed while polling is disabled', (t) => { // 暂停期间到达的失败不应耗尽恢复后的轮询次数
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 精确安排在途请求与配置切换的顺序
    let calls = 0; // 统计暂停前后发出的轮询
    const controller = createAutoRefresh(() => { // 模拟仍在等待响应的请求
      controller.start(); // 手动控制请求的完成时机
      calls += 1; // 记录每次实际发起的轮询
    }, () => true); // 无其他操作干扰
    const options = { pollingInterval: 50, pollingErrorRetryCount: 0 }; // 启用轮询时一旦失败即停
    const stop = controller.subscribe(options); // 建立轮询订阅
    controller.finish('success'); // 正常完成首次查询
    t.mock.timers.tick(50); // 发出第一轮轮询
    stop?.(); // 第一轮尚未返回时关闭轮询
    controller.subscribe({ ...options, pollingInterval: 0 }); // 暂停后不再自动重发
    controller.finish('error'); // 此时才收到第一轮失败
    t.mock.timers.tick(100); // 确认暂停期间无请求
    assert.equal(calls, 1); // 仅有关闭前的第一次轮询
    const cleanup = controller.subscribe(options); // 从暂停状态重新开启轮询
    t.mock.timers.tick(50); // 再等一个完整的间隔
    assert.equal(calls, 2); // 暂停时的旧失败不阻止启动
    controller.finish('error'); // 现在的失败仍要按上限停止轮询
    t.mock.timers.tick(100); // 等待两个间隔确认已停止
    assert.equal(calls, 2); // 失败上限仍然有效
    cleanup?.(); // 释放事件订阅
  }); // 区分暂停期间与轮询中的失败
  it('waits the full duration for polling intervals longer than a single timer', (t) => { // 过长的轮询间隔不能退化成高频请求
    t.mock.timers.enable({ apis: ['Date', 'setTimeout'] }); // 将多日等待压缩到测试时钟中
    let calls = 0; // 记录真正触发刷新的次数
    const controller = createAutoRefresh(() => { calls += 1; }, () => true); // 允许正常轮询
    const stop = controller.subscribe({ pollingInterval: 2_147_483_747 }); // 指定超过一次计时器上限的间隔
    controller.finish('success'); // 首次请求结束后开始等待
    t.mock.timers.tick(2_147_483_647); // 先经过最长一段计时
    assert.equal(calls, 0); // 距离下次请求尚有一百毫秒
    t.mock.timers.tick(100); // 到达完整轮询间隔
    assert.equal(calls, 1); // 只触发一次刷新
    stop?.(); // 清理订阅
  }); // 轮询间隔不会因定时器溢出被截短
}); // 自动刷新用例涵盖缓存、重试、事件和轮询恢复
