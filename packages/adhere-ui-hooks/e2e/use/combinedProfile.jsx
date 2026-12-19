/**
 * @file Hooks.use 的交互示例。通过模拟用户资料请求，演示防抖取消、
 * 手动更新、重新挂载时复用缓存，以及聚焦和轮询触发的静默刷新。
 */
import React, { useLayoutEffect, useRef, useState } from 'react';

import Hooks from '../../src';
import { Example } from './shared';

const cacheKey = 'hooks-use-demo:profile'; // 固定示例缓存键，确保组件重新挂载后还能找到同一份资料

function Profile({ loadData, onRemount }) {
  // 接收模拟服务和由父组件提供的重新挂载操作
  const [message, setMessage] = useState(''); // 保存按钮操作的结果提示
  const [auto, setAuto] = useState(false); // 默认关闭实时刷新，方便先观察缓存命中
  const { data, isPending, isValidate, type, reset, reload, mutate } = Hooks.use(loadData, [], {
    // 传入空数组使首次挂载自动加载资料，同时取出展示状态和操作方法
    cacheKey, // 本次挂载与以后重新挂载使用相同的缓存键
    staleTime: auto ? 0 : -1, // 开启自动刷新时每次重新验证，关闭时始终复用已有记录
    debounceWait: 300, // 将三百毫秒内的连续手动操作合并到最后一次
    refreshOnWindowFocus: auto, // 开启后窗口重新聚焦会触发检查
    pollingInterval: auto ? 10000 : 0, // 开启后每轮结束再等十秒，关闭时不设置轮询
    pollingWhenHidden: false, // 页面不可见时暂缓轮询
  }); // 复选框变化时 Hook 使用新的刷新配置

  async function showResults(...requests) {
    // 接收一次或多次操作，按调用顺序展示结果
    const results = await Promise.allSettled(requests); // 等待全部操作结束，单次取消不会打断其他结果的收集
    setMessage(
      // 将整理好的结果写入提示区域
      results // 逐个查看每个 Promise 的最终状态
        .map((result) => {
          // 将成功、被取消和服务失败区分开
          if (result.status === 'fulfilled') return '成功'; // 正常返回表示这次操作已完成
          return result.reason?.name === 'AbortError' ? '已取消' : '失败'; // 按错误名称区分调度取消与业务失败
        }) // 保留操作顺序，便于识别哪一次被执行
        .join('、'), // 用顿号将各次结果连接成一行
    ); // 一次更新所有结果提示
  } // 展示结果的过程不会修改缓存

  return (
    // 渲染资料、刷新开关和操作按钮
    <div>
      {/* 资料内容和操作区域一起挂载 */}
      <h3>用户资料</h3>
      {/* 标明本示例操作的数据 */}
      <div aria-live="polite">
        {/* 资料变化时让读屏软件在合适的时机播报 */}
        {isValidate && '加载失败'}
        {/* 请求最终失败时显示提示 */}
        {!isValidate && data && `${data.name}（第 ${data.id} 次请求）`}
        {/* 仅在数据有效时显示姓名和实际请求编号 */}
        {isPending && (type === 'reset' ? '加载中…' : ' 刷新中…')}
        {/* 通过操作类型区分重新加载和保留内容的刷新 */}
      </div>
      {/* 将状态播报限定在资料区域 */}
      <p>刷新中点击“修改姓名”，观察旧请求返回后姓名是否保留。</p>
      {/* 引导用户验证迟到的响应不会覆盖手动修改 */}
      <p>
        {/* 单独显示自动刷新选项 */}
        <label>
          {/* 将复选框与文字组合，点击文字也能切换 */}
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} />
          {/* 用复选框的最新选中状态同时控制聚焦和轮询 */}
          窗口聚焦或页面可见时每 10 秒静默刷新{/* 提示自动刷新的触发时机和间隔 */}
        </label>
        {/* 结束复选框可点击的标签区域 */}
      </p>
      {/* 将自动刷新设置与手动操作分开 */}
      <div className="actions">
        {/* 按钮横向排列，空间不足时自动换行 */}
        <button type="button" onClick={() => showResults(reset())}>
          {/* 调用 reset 并展示最终结果 */}
          重置{/* 提示该操作会重置资料 */}
        </button>
        {/* 重置操作使用独立按钮 */}
        <button type="button" onClick={() => showResults(reload())}>
          {/* 调用 reload 并在刷新期间保留原有内容 */}
          刷新{/* 标明保留内容的手动刷新 */}
        </button>
        {/* 单次刷新按钮只提交一个请求 */}
        <button type="button" onClick={() => showResults(reload(), reload(), reload())}>
          {/* 连续发起三次刷新，观察防抖后各自的结果 */}
          连续刷新三次{/* 区分连续操作和上方单次刷新 */}
        </button>
        {/* 三次调用共用同一次点击 */}
        <button /* 创建手动修改数据的按钮 */
          type="button" /* 避免点击时触发外层表单提交 */
          disabled={!data || isValidate} /* 尚无资料或当前显示错误时禁止修改 */
          onClick={() =>
            mutate((prev) => ({ ...prev, name: '李四' }))
          } /* 保留原编号并更新姓名，不再请求服务 */
        >
          {/* 下方文字用于标识这项本地更新操作 */}
          修改姓名{/* 提示只修改姓名字段 */}
        </button>
        {/* 手动修改操作不会更换组件 */}
        <button /* 创建单键清缓存按钮 */
          type="button" /* 清缓存动作不提交表单 */
          onClick={() => {
            // 点击时先清理缓存再提示下一步
            Hooks.clearCache(cacheKey); // 仅移除当前示例的内置缓存
            setMessage('已清除当前缓存。进行中的请求成功后或再次修改姓名时，都会重新写入缓存。'); // 清理缓存不取消请求
          }} /* 清理完成后无需在这里主动请求 */
        >
          {/* 下方文字对应刚定义的清理动作 */}
          清除缓存{/* 提示移除已保存的资料 */}
        </button>
        {/* 缓存清理与重新挂载分别操作 */}
        <button type="button" onClick={onRemount}>
          {/* 通知父组件更换资料组件的标识 */}
          重新挂载{/* 用于比较清理缓存前后的挂载结果 */}
        </button>
        {/* 此按钮交由父组件控制组件生命周期 */}
      </div>
      {/* 将所有手动操作集中到同一按钮区 */}
      <p role="status">{message}</p>
      {/* 向用户和读屏软件报告各次操作结果 */}
    </div> // 完成用户资料面板的渲染
  ); // 面板展示内容由当前状态决定
} // 重新挂载此组件会重置其本地开关和提示

export default function UseDemo() {
  // 用父组件保存跨挂载的示例状态
  const [version, setVersion] = useState(0); // 通过递增版本号触发子组件重新挂载
  const count = useRef(0); // 用引用保存真实请求次数，计数变化本身不触发渲染

  // 只在离开整个示例时清理缓存。子组件重新挂载期间需要保留记录。
  useLayoutEffect(() => () => Hooks.clearCache(cacheKey), []);

  function loadData() {
    // 模拟异步获取用户资料的服务函数
    count.current += 1; // 只有真正调用服务时才增加请求次数
    const id = count.current; // 为本次请求保留独立编号，以便识别返回顺序
    return new Promise((resolve) => {
      // 用异步结果模拟请求仍在进行时的交互窗口
      setTimeout(() => resolve({ id, name: '张三' }), 1000); // 一秒后返回固定姓名和当前请求的编号
    }); // 模拟服务只演示正常返回
  } // 缓存命中时会跳过这个服务函数

  return (
    <Example
      steps="等首次加载完成，点击连续刷新三次，看到刷新中时修改姓名。等请求结束后重新挂载，再清除缓存并立即重新挂载。最后试试自动刷新。"
      expected="防抖只执行最后一次请求，旧响应不会覆盖修改的姓名。首次重新挂载复用缓存，清理后立即重新挂载会再请求。"
    >
      {/* 更换子组件的 key，父组件中的请求计数保持不变。 */}
      <Profile key={version} loadData={loadData} onRemount={() => setVersion((v) => v + 1)} />
    </Example>
  );
} // 对外提供可独立挂载的完整示例
