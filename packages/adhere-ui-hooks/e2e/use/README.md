# Hooks.use 交互示例

从 [基本使用](../../src/use/README.md#基本使用) 开始，或直接查阅 [返回值与方法](../../src/use/README.md#result)、[20 个配置项及默认值](../../src/use/README.md#options) 和 [组合示例](../../src/use/README.md#组合示例)。下表按场景列出 62 个可运行的示例。

在 `packages/adhere-ui-hooks` 目录执行 `npm run e2e`，点击「打开 Hooks.use 请求示例」。也可以在启动地址后加上 `?demo=use&example=retryFixed`，把 `retryFixed` 换成下表中的任意文件名，省略 `.jsx`。

- 目录支持用中文标题、文件名或 API 名称检索，例如 `staleTime` 和 `throttleLeading`。选中用例后，地址栏会保留对应链接。
- 每个页面都提供操作提示和预期结果。点击「查看源码」能读到当前示例和辅助文件，点击「重新开始」会卸载当前示例后重新挂载。
- 服务由本地数据和定时器模拟。观察聚焦和后台轮询时，请实际切换浏览器标签页。浏览器可能延迟后台定时器，以页面记录的时间和次数为准。
- `Hooks.clearCache()` 会清空当前应用的所有内置缓存。只有在「清空全部内置缓存」示例中主动点击清空按钮，才会执行无参清理。

## 基础请求

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [basicResetReload.jsx](./basicResetReload.jsx) | 重置与刷新 | `reset`、`reload`、`isPending`、`type` |
| [basicAuto.jsx](./basicAuto.jsx) | 无参数自动加载 | `defaultArgs`、`[]` |
| [basicDefaultArgs.jsx](./basicDefaultArgs.jsx) | 带参数的首次查询 | `defaultArgs`、`reload` |
| [basicManual.jsx](./basicManual.jsx) | 等待手动提交 | `reset`、`Promise` |
| [basicError.jsx](./basicError.jsx) | 显示错误并恢复 | `isValidate`、`data`、`catch` |
| [basicConcurrent.jsx](./basicConcurrent.jsx) | 并发请求的返回顺序 | `reload`、`Promise.all` |

## 首次请求时机

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [manualDeferred.jsx](./manualDeferred.jsx) | 等待用户提交 | `manual`、`true`、`defaultArgs`、`reset`、`reload`、`isPending` |
| [manualAuto.jsx](./manualAuto.jsx) | 显式开启自动请求 | `manual`、`false`、`defaultArgs` |
| [manualSwitch.jsx](./manualSwitch.jsx) | 条件就绪后自动请求 | `manual`、`defaultArgs`、`reload` |
| [manualWithCache.jsx](./manualWithCache.jsx) | 手动模式回显缓存 | `manual`、`cacheKey`、`staleTime` |

## 取消请求

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [cancelInFlight.jsx](./cancelInFlight.jsx) | 取消进行中的并发请求 | `cancel`、`reload`、`AbortError`、`Promise.allSettled` |
| [cancelDebounce.jsx](./cancelDebounce.jsx) | 取消防抖排队 | `cancel`、`debounceWait`、`AbortError`、`manual` |
| [cancelThrottle.jsx](./cancelThrottle.jsx) | 取消节流末次调用 | `cancel`、`throttleWait`、`throttleLeading`、`throttleTrailing`、`manual` |
| [cancelRetry.jsx](./cancelRetry.jsx) | 停止等待中的重试 | `cancel`、`retryCount`、`retryInterval`、`AbortError`、`manual` |
| [cancelAutoRefresh.jsx](./cancelAutoRefresh.jsx) | 暂停和恢复自动刷新 | `cancel`、`manual`、`pollingInterval`、`refreshOnWindowFocus`、`reload`、`focusTimespan` |
| [cancelShared.jsx](./cancelShared.jsx) | 单独退出共享请求 | `cancel`、`cacheKey`、`mutate` |

## 缓存

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [cacheKeyShared.jsx](./cacheKeyShared.jsx) | 同键合并请求与同步 | `cacheKey`、`mutate`、`staleTime` |
| [cacheKeyIsolation.jsx](./cacheKeyIsolation.jsx) | 按参数隔离数据 | `cacheKey`、`staleTime` |
| [cacheTime.jsx](./cacheTime.jsx) | 限时保留缓存 | `cacheTime`、`staleTime`、`cacheKey` |
| [cacheTimeZero.jsx](./cacheTimeZero.jsx) | 写入后立即回收 | `cacheTime`、`0`、`cacheKey`、`staleTime` |
| [cacheStaleTime.jsx](./cacheStaleTime.jsx) | 新鲜期内直接复用 | `staleTime`、`cacheKey`、`cacheTime` |
| [cacheStaleTimeZero.jsx](./cacheStaleTimeZero.jsx) | 先展示旧值再更新 | `staleTime`、`0`、`cacheKey`、`cacheTime` |
| [cachePermanent.jsx](./cachePermanent.jsx) | 永久保留与复用 | `cacheTime`、`staleTime`、`-1`、`cacheKey` |
| [cacheManual.jsx](./cacheManual.jsx) | 手动跳过新鲜期 | `reset`、`reload`、`staleTime`、`cacheKey` |
| [cacheCustom.jsx](./cacheCustom.jsx) | 接管缓存读写 | `getCache`、`setCache`、`Map`、`cacheKey`、`cacheTime`、`staleTime` |
| [cacheNativeIsolation.jsx](./cacheNativeIsolation.jsx) | 与原生 ahooks 隔离 | `cacheKey`、`useRequest`、`clearCache`、`cacheTime`、`staleTime` |

## 更新数据

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [mutateValue.jsx](./mutateValue.jsx) | 直接替换资料 | `mutate`、`cacheKey`、`staleTime` |
| [mutateUpdater.jsx](./mutateUpdater.jsx) | 基于上一次成功值更新 | `mutate`、`updater` |
| [mutateRace.jsx](./mutateRace.jsx) | 保护更新免受旧响应覆盖 | `mutate`、`reload`、`cacheKey`、`staleTime` |

## 清理缓存

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [clearCacheSingle.jsx](./clearCacheSingle.jsx) | 清理单个键 | `clearCache`、`key` |
| [clearCacheBatch.jsx](./clearCacheBatch.jsx) | 批量清理指定键 | `clearCache`、`keys` |
| [clearCacheAll.jsx](./clearCacheAll.jsx) | 清空全部内置缓存 | `clearCache` |

## 错误重试

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [retryFixed.jsx](./retryFixed.jsx) | 固定间隔，最终成功 | `retryCount`、`retryInterval` |
| [retryBackoff.jsx](./retryBackoff.jsx) | 默认指数退避 | `retryCount`、`retryInterval` |
| [retryExhausted.jsx](./retryExhausted.jsx) | 重试耗尽与手动恢复 | `retryCount`、`retryInterval`、`isValidate` |
| [retryInfinite.jsx](./retryInfinite.jsx) | 无限重试与主动停止 | `retryCount`、`-1`、`mutate`、`retryInterval` |
| [retryUnmount.jsx](./retryUnmount.jsx) | 卸载时取消等待 | `retryCount`、`AbortError`、`retryInterval` |
| [retrySyncError.jsx](./retrySyncError.jsx) | 同步抛错后重试 | `retryCount`、`retryInterval` |
| [retryAbortError.jsx](./retryAbortError.jsx) | 取消错误不重试 | `retryCount`、`AbortError`、`retryInterval` |

## 防抖

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [debounceSearch.jsx](./debounceSearch.jsx) | 搜索框实时联想 | `debounceWait`、`debounceTrailing`、`AbortError` |
| [debounceTrailing.jsx](./debounceTrailing.jsx) | 停止输入后执行末次 | `debounceWait`、`debounceTrailing` |
| [debounceLeading.jsx](./debounceLeading.jsx) | 仅首次立即执行 | `debounceWait`、`debounceLeading`、`debounceTrailing` |
| [debounceBoth.jsx](./debounceBoth.jsx) | 首次和末次都执行 | `debounceWait`、`debounceLeading`、`debounceTrailing` |
| [debounceMaxWait.jsx](./debounceMaxWait.jsx) | 限制最长等待时间 | `debounceWait`、`debounceMaxWait` |
| [debounceDisabled.jsx](./debounceDisabled.jsx) | 关闭两端与关闭防抖 | `debounceWait`、`debounceLeading`、`debounceTrailing` |
| [debounceUnmount.jsx](./debounceUnmount.jsx) | 卸载时取消排队调用 | `debounceWait`、`AbortError` |

## 节流

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [throttleSlider.jsx](./throttleSlider.jsx) | 拖动滑块实时估价 | `throttleWait`、`throttleLeading`、`throttleTrailing` |
| [throttleBoth.jsx](./throttleBoth.jsx) | 窗口首尾都执行 | `throttleWait`、`throttleLeading`、`throttleTrailing` |
| [throttleLeading.jsx](./throttleLeading.jsx) | 窗口内只执行首次 | `throttleWait`、`throttleLeading`、`throttleTrailing` |
| [throttleTrailing.jsx](./throttleTrailing.jsx) | 窗口内只执行末次 | `throttleWait`、`throttleLeading`、`throttleTrailing` |
| [throttleDisabled.jsx](./throttleDisabled.jsx) | 关闭两端与关闭节流 | `throttleWait`、`throttleLeading`、`throttleTrailing` |

## 窗口聚焦

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [focusRefresh.jsx](./focusRefresh.jsx) | 复用最近提交的参数 | `refreshOnWindowFocus`、`focusTimespan` |
| [focusTimespan.jsx](./focusTimespan.jsx) | 限制连续聚焦的频率 | `refreshOnWindowFocus`、`focusTimespan` |
| [focusWithCache.jsx](./focusWithCache.jsx) | 聚焦时检查新鲜期 | `refreshOnWindowFocus`、`staleTime`、`cacheKey`、`cacheTime`、`focusTimespan` |

## 轮询

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [pollingInterval.jsx](./pollingInterval.jsx) | 启动、调速与暂停 | `pollingInterval` |
| [pollingWhenHidden.jsx](./pollingWhenHidden.jsx) | 页面隐藏与恢复 | `pollingInterval`、`pollingWhenHidden`、`refreshOnWindowFocus` |
| [pollingErrorRetryCount.jsx](./pollingErrorRetryCount.jsx) | 连续失败与静默恢复 | `pollingInterval`、`pollingErrorRetryCount`、`retryCount` |
| [pollingWithRetry.jsx](./pollingWithRetry.jsx) | 区分单轮重试和跨轮失败 | `pollingErrorRetryCount`、`retryCount`、`retryInterval`、`pollingInterval` |
| [pollingWithCache.jsx](./pollingWithCache.jsx) | 命中缓存后继续计时 | `pollingInterval`、`staleTime`、`getCache`、`setCache`、`cacheKey`、`pollingWhenHidden` |
| [pollingWithFocus.jsx](./pollingWithFocus.jsx) | 聚焦与轮询合并刷新 | `pollingInterval`、`pollingWhenHidden`、`refreshOnWindowFocus`、`focusTimespan` |

## 组合场景

| 示例文件 | 观察内容 | 相关参数与方法 |
| --- | --- | --- |
| [debounceThrottle.jsx](./debounceThrottle.jsx) | 先防抖再节流 | `debounceWait`、`throttleWait` |
| [combinedProfile.jsx](./combinedProfile.jsx) | 更新用户资料 | `cacheKey`、`staleTime`、`mutate`、`clearCache`、`debounceWait`、`pollingInterval`、`refreshOnWindowFocus`、`pollingWhenHidden` |

## 公共代码

- [index.jsx](./index.jsx) 和 [catalog.js](./catalog.js) 负责目录、搜索、导航和源码展示。目录只挂载当前选中的例子。
- [shared.jsx](./shared.jsx) 封装操作说明、原始状态和模拟响应。
- [cachePanel.jsx](./cachePanel.jsx)、[retryTrace.jsx](./retryTrace.jsx)、[scheduleDemo.jsx](./scheduleDemo.jsx) 和 [refreshTrace.jsx](./refreshTrace.jsx) 分别提供缓存面板、重试计时、连续调用和自动刷新日志。请求策略始终由实际的 `Hooks.use` 执行。
