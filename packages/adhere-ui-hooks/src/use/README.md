# Hooks.use 请求指南

`Hooks.use` 把返回 Promise 的函数接入 React 组件。传入服务函数和参数就能在挂载时加载数据，需要用户确认时也可以等点击后再请求。

**用它能省下哪些工作**

- **少写状态管理代码。** 组件直接读取加载状态、数据和失败标记。查询新条件时可以清空旧内容，刷新当前内容时可以保留原值。
- **减少重复请求。** 使用同一缓存键的组件可以合并正在进行的自动请求。设置新鲜期后，短时间内再次打开页面还可以直接复用已有结果。
- **避免旧响应覆盖新内容。** 连续查询时，较早发出的请求即使最后才返回，也不会覆盖较新请求或 `mutate` 提交的数据。
- **按需组合。** 搜索框可以只开防抖，监控页可以一起用轮询、重试和聚焦刷新。原有一参、两参调用都能继续使用。

[基本使用](#基本使用) · [API](#api) · [返回值](#result) · [全部配置](#options) · [组合示例](#组合示例) · [运行交互示例](#运行交互示例)

## 支持的特性

| 场景 | 可用能力 | 主要入口 |
| --- | --- | --- |
| 打开详情页、填写条件后再查 | [自动加载和手动提交](#首次请求与手动提交) | `defaultArgs`、`manual` |
| 切换查询条件、刷新当前内容 | [重置、刷新和并发处理](#重置与刷新) | `reset`、`reload`、`type` |
| 关闭弹窗、放弃搜索、停止定时刷新 | [取消当前实例的请求](#取消请求) | `cancel` |
| 多个组件显示同一份资料 | [共享请求、缓存回显和失效时间](#内置缓存) | `cacheKey`、`cacheTime`、`staleTime` |
| 使用已有的业务缓存 | [接管缓存读写](#自定义缓存) | `getCache`、`setCache` |
| 编辑后立即更新所有同键组件 | [直接替换或基于旧值更新](#更新数据) | `mutate` |
| 退出登录、清理指定资源 | [单个、批量或全部清理](#清理缓存) | `Hooks.clearCache` |
| 短暂失败后自动恢复 | [固定间隔、指数退避和无限重试](#错误重试) | `retryCount`、`retryInterval` |
| 输入停顿后搜索 | [防抖和最长等待时间](#防抖) | `debounceWait`、`debounceMaxWait` 等 |
| 拖动滑块时持续估价 | [节流和首尾触发](#节流) | `throttleWait`、`throttleLeading`、`throttleTrailing` |
| 切回标签页时更新资料 | [窗口聚焦刷新](#窗口聚焦刷新) | `refreshOnWindowFocus`、`focusTimespan` |
| 定期更新任务进度 | [轮询、后台暂停和失败上限](#轮询) | `pollingInterval`、`pollingWhenHidden`、`pollingErrorRetryCount` |

## 基本使用

在已安装 React 和 React DOM 的项目中安装组件包。

```bash
npm install @baifendian/adhere-ui-hooks
```

下面的组件可以直接放进 TSX 文件。模拟服务耗时 500 毫秒，传入 `userId={0}` 可以观察失败状态。接入业务接口时，替换 `fetchUser` 即可。

```tsx
import React from 'react';
import Hooks from '@baifendian/adhere-ui-hooks';

type User = { id: number; name: string };

async function fetchUser(id: number): Promise<User> {
  await new Promise<void>((resolve) => setTimeout(resolve, 500));
  if (id <= 0) throw new Error('用户编号无效');
  return { id, name: '用户 ' + id };
}

// 供点击、输入等事件复用。调用方仍可在 catch 中加入自己的错误提示。
function handleError(error: unknown) {
  if (error instanceof Error && error.name === 'AbortError') return;
  console.error(error);
}

export function UserCard({ userId = 1 }: { userId?: number }) {
  const result = Hooks.use(fetchUser, [userId], {
    cacheKey: 'user:' + userId, // 切换用户时，使用独立的缓存和首次请求参数。
  });
  const { data, isPending, isValidate, reset, reload } = result;

  return (
    <section>
      {isValidate || data instanceof Error ? (
        <p role="alert">{String(data)}</p>
      ) : (
        <p>{data?.name ?? '暂无资料'}</p>
      )}
      {isPending && <p>正在加载…</p>}
      <button disabled={isPending} onClick={() => reset(userId).catch(handleError)}>
        清空并重新查询
      </button>
      <button disabled={isPending} onClick={() => reload(userId).catch(handleError)}>
        保留内容并刷新
      </button>
    </section>
  );
}
```

挂载 `<UserCard />` 时，Hook 自动调用 `fetchUser(1)`。成功后点击两个按钮，对比等待的半秒内页面是否保留姓名。**要在点击时传入编号**，直接写 `onClick={reload}` 会把点击事件当作服务参数。

下文各段代码按场景独立使用，沿用上面的 `React`、`Hooks`、`User`、`fetchUser` 和 `handleError`。涉及 Hook 的代码都放在组件或自定义 Hook 顶层。

## API

### 调用签名

```ts
import type { UseOptions, UseResult } from '@baifendian/adhere-ui-hooks';

// 对应默认导出对象上的 Hooks.use。
type Use = <T = any, Args extends any[] = any[]>(
  p: (...args: Args) => Promise<T>,
  defaultArgs?: Args,
  options?: UseOptions<T, Args>,
) => UseResult<T>;
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `p` | `(...args: Args) => Promise<T>` | 是 | 服务函数。成功时返回业务数据，失败时抛错或返回被拒绝的 Promise。Hook 按顺序传参，不额外追加取消信号 |
| `defaultArgs` | `Args` | 否 | 首次自动调用的参数数组。无参服务传 `[]`，多参数服务如 `load(page, size)` 传 `[1, 20]` |
| `options` | `UseOptions<T, Args>` | 否 | 第三个参数，默认 `{}`。只传配置时第二个位置要写 `undefined` |

`T` 表示成功值，`Args` 表示服务的参数元组。例如 `fetchUser` 对应 `User` 和 `[number]`。通常让 TypeScript 自动推断即可。包入口还导出 `Use`、`UseType`、`UseOptions` 和 `UseResult` 类型。

### result

`Hooks.use` 返回 `UseResult<T>`，包含四个状态字段和四个方法。

| 字段 | 公开类型 | 初始值及变化 |
| --- | --- | --- |
| `data` | `T \| null` | 初始为 `null`。成功后保存结果。兼容旧接口，首次加载或手动请求最终失败时，这里会保存实际抛出的错误 |
| `isPending` | `boolean` | 显式 `manual: true` 时初始为 `false`，其他情况初始为 `true`。实际加载和重试期间为 `true`，结束或主动取消后为 `false`。排队本身不会打开加载提示 |
| `isValidate` | `boolean` | 初始为 `false`。`true` 表示首次或手动请求最终失败。新手动请求开始、成功或 `mutate` 后恢复为 `false` |
| `type` | `'reset' \| 'reload'` | 初始为 `'reset'`，标识最近实际启动的手动操作。后台刷新、取消和更新数据不切换类型 |
| `reset` | `(...args: any[]) => Promise<T>` | 实际启动时清空 `data`，使用本次参数强制请求，适合更换查询条件 |
| `reload` | `(...args: any[]) => Promise<T>` | 实际启动时保留 `data`，使用本次参数强制请求，适合刷新同一资源 |
| `cancel` | `() => void` | 结束当前实例的排队和等待，暂停自动刷新，保留当前显示 |
| `mutate` | `(next: T \| ((prev: T \| null) => T)) => void` | 直接发布成功值或按最近一次成功值计算新数据，无需请求 |

**处理错误时先看 `isValidate`。** 返回类型沿用旧接口，未把拒绝原因单独声明为 `error`。失败后调用 `reload` 会保留原 `data`，同时把 `isValidate` 重置为 `false`。如果服务抛出 `Error`，可像基本示例一样额外判断 `data instanceof Error`。需要在重试时清掉错误内容，可用 `reset`。

### options

以下 20 个属性都可选。时间单位为毫秒，次数不包含首次尝试。表中的 `RecordData` 指 `{ data: T; params: Args; time: number }` 这种缓存记录，`time` 是写入时的毫秒时间戳。

| 属性 | 类型 | 默认值 | 作用和边界 |
| --- | --- | --- | --- |
| `manual` | `boolean` | 由 `defaultArgs` 决定 | `true` 等待手动提交，`false` 自动加载。只控制首次启动 |
| `cacheKey` | `string` | 未设置 | 非空字符串启用共享缓存。同一键应对应相同资源、参数语义和数据类型 |
| `cacheTime` | `number` | `300000` | 内置记录从写入起保留 5 分钟。`-1` 不自动回收，`0` 在下一次定时器回调中清理 |
| `staleTime` | `number` | `0` | 已有记录可直接复用多久。`0` 每次都重新验证，`-1` 在记录存在期间始终复用 |
| `getCache` | `(params: Args) => RecordData \| undefined` | 未设置 | 按当前参数数组同步读取自定义记录，未命中返回 `undefined` |
| `setCache` | `(record: RecordData) => void` | 未设置 | 接收完整记录。须与 `getCache` 和 `cacheKey` 一起使用 |
| `retryCount` | `number` | `0` | 每轮失败后额外尝试的次数。`0` 不重试，`-1` 持续重试 |
| `retryInterval` | `number` | 指数退避 | 指定后按固定间隔重试。省略时依次等待 2、4、8、16、30 秒，之后每次 30 秒 |
| `debounceWait` | `number` | 未设置 | 正数开启防抖，连续输入会延后末次执行。`0` 关闭 |
| `debounceLeading` | `boolean` | `false` | 防抖窗口开始时是否立即执行首次调用 |
| `debounceTrailing` | `boolean` | `true` | 停止触发后是否执行最后一次等待中的调用 |
| `debounceMaxWait` | `number` | 未设置 | 连续触发时最长等待时间。建议大于或等于 `debounceWait` |
| `throttleWait` | `number` | 未设置 | 正数开启节流并指定窗口长度。`0` 关闭 |
| `throttleLeading` | `boolean` | `true` | 节流窗口开始时是否立即执行首次调用 |
| `throttleTrailing` | `boolean` | `true` | 节流窗口结束时是否执行最后一次等待中的调用 |
| `refreshOnWindowFocus` | `boolean` | `false` | 窗口重新聚焦或页面恢复可见时尝试静默刷新 |
| `focusTimespan` | `number` | `5000` | 相邻聚焦刷新间的最短时间。`0` 关闭时间间隔限制 |
| `pollingInterval` | `number` | 关闭 | 正数开启轮询。每轮结束后再等指定时长，`0` 或省略时停止轮询 |
| `pollingWhenHidden` | `boolean` | `true` | `false` 时页面隐藏期间暂停轮询，恢复可见时补一次错过的检查 |
| `pollingErrorRetryCount` | `number` | `-1` | 连续失败后还允许继续轮询的轮数。`-1` 不限制，`0` 首轮失败后停止 |

### Hooks.clearCache

`Hooks.clearCache(key?: string | string[]): void` 是包默认导出对象上的方法。可以清理一个键、多个键或全部内置记录。它不属于 `result`，也不会清空组件正在显示的数据。[查看清理示例](#清理缓存)。

## 首次请求与手动提交

| `manual` | 省略 `defaultArgs` 或传 `undefined` | 传入 `[]` 或 `[userId]` |
| --- | --- | --- |
| 省略 | 等待手动请求。为兼容旧用法，初始 `isPending` 仍为 `true` | 自动执行，`[]` 表示不传参数 |
| `true` | 等待手动请求，初始 `isPending` 为 `false` | 同样等待手动请求，保留默认参数供切换为自动模式时使用 |
| `false` | 自动执行无参请求，服务必须能接受零个参数 | 自动执行，按数组顺序传参 |

表单通常适合 `manual: true`。即使提供了默认编号，也要等用户点击才请求。

```tsx
function UserQuery() {
  const [id, setId] = React.useState(1);
  const query = Hooks.use(fetchUser, [id], { manual: true });

  return (
    <section>
      <input type="number" value={id} onChange={(e) => setId(Number(e.target.value))} />
      <button disabled={query.isPending} onClick={() => query.reset(id).catch(handleError)}>
        查询
      </button>
      <button disabled={!query.isPending} onClick={query.cancel}>取消</button>
      <p>{query.isValidate ? String(query.data) : query.data?.name ?? '尚无结果'}</p>
    </section>
  );
}
```

- **直接加载。** `Hooks.use(fetchUser, [1])` 会自动查询用户 1。无参服务可写 `Hooks.use(loadList, [])` 或 `Hooks.use(loadList, undefined, { manual: false })`。
- **等待条件满足。** `Hooks.use(fetchUser, [id], { manual: !ready })` 在首次请求前由手动切到自动时，会使用当时的 `id`。这里的 `ready` 是组件变量。
- **参数变化。** 只改变 `defaultArgs` 不会自动重发。改变条件后主动调用 `reset(id)`，或像基本示例那样让 `cacheKey` 随资源变化。新键会重新判断首次加载规则。
- **已经查询过。** 改变 `manual` 不会停止当前请求、轮询或聚焦刷新。需要暂停时用 `cancel()`。

## 重置与刷新

两种方法都使用**本次调用传入的参数**。`reload()` 表示无参调用，不会自动填入上次的编号。无论 `staleTime` 还有多久，只有 `reset` 和 `reload` 会跳过新鲜度检查，经过防抖或节流后独立请求。

```tsx
function useUserActions() {
  const result = Hooks.use(fetchUser, [1]);

  async function switchUser(id: number) {
    const user = await result.reset(id); // 清掉上一个人的资料，等待新用户返回。
    return user.name; // 直接用本次 Promise 的值，无需等待组件重新渲染。
  }

  function refreshUser(id: number) {
    return result.reload(id); // 加载期间保留当前显示，向调用方返回 Promise<User>。
  }

  return { result, switchUser, refreshUser };
}
```

调用方应处理返回的 Promise，例如 `switchUser(2).catch(handleError)`。先查 A 再查 B，若 A 最后才返回，两个调用者通常仍能分别拿到各自的结果，界面和缓存只接受较新的 B。**判断先后以实际发起为准**，尚在防抖队列中的 B 不会使已发出的 A 失效。

## 取消请求

可直接绑定 `<button onClick={result.cancel}>取消</button>`。下面用一次操作同时结束两个正在等待的手动请求。

```tsx
function useBatchQuery() {
  const { reload, cancel } = Hooks.use(fetchUser, undefined, { manual: true });

  async function runBoth() {
    const pending = [reload(1), reload(2)];
    cancel(); // 不用等服务函数的 500 毫秒延迟结束。
    return Promise.allSettled(pending); // 两项均为 rejected，reason.name 为 AbortError。
  }

  return runBoth;
}
```

- `cancel()` 是同步方法，清空本实例的防抖和节流队列，结束进行中的等待并停止后续重试。`isPending` 变为 `false`，当前显示不变，取消本身不会触发失败状态。若 `reset` 已经清空了内容，取消不会恢复旧值。若 `reload` 保留的是上一次失败的错误，取消后 `isValidate` 会恢复为 `true`，避免把错误当成成功数据。
- 它会暂停轮询和聚焦刷新，重新执行 `reset` 或 `reload` 后恢复。重复取消是安全的。
- 已经发出的网络请求仍可能完成。Hook 忽略被取消的响应。若业务还要中断 `fetch` 传输，请在服务层自行管理 `AbortController`。
- 若 A、B 共用同一请求，A 取消后 B 继续等待，且可正常写入缓存。A 跳过这一轮响应，仍会收到之后的同键更新。
- 切换缓存键或卸载时，Hook 会清理排队任务并释放本实例的请求占用。已经发出的服务仍可能把实际结果返回给原调用方。需要明确收到 `AbortError` 时，请主动调用 `cancel()`。

## 内置缓存

同一个页面的头像和个人资料可以共用查询。两个组件都调用下面的 Hook，并传入同一用户编号。

```tsx
function useUserProfile(id: number) {
  return Hooks.use(fetchUser, [id], {
    cacheKey: 'user:' + id, // 由调用方区分不同用户。
    cacheTime: 300_000, // 保留 5 分钟。
    staleTime: 30_000, // 写入后 30 秒内直接使用。
  });
}
```

以首次请求成功写入的时刻为第 0 秒，分别考虑下面四种情况。

| 再次挂载同键组件的时机 | 页面行为 | 是否调用服务 |
| --- | --- | --- |
| 首次请求仍在进行 | 两个组件等待同一份结果 | 合并自动请求，不重复调用 |
| 第 10 秒 | 直接显示已有资料 | 否 |
| 第 45 秒 | 先显示旧资料并进入加载态，完成后更新 | 是 |
| 超过 5 分钟，记录已回收 | 按无缓存加载 | 是 |

**`cacheTime` 决定保留多久，`staleTime` 决定是否需要重新请求。** 读取不延长保留时间，成功写入和 `mutate` 会重新计时。`staleTime: -1` 也无法复用已经被清除的记录。

- 参数不会自动拼入键。如果返回值还取决于租户、页码或筛选条件，把这些值也纳入键，例如 `JSON.stringify(['orders', tenantId, page, status])`。
- 不设键时只维护当前实例的数据。内置缓存保存在内存中，页面重载后丢失，与原生 `ahooks.useRequest` 各自管理。
- 手动模式在挂载时也可以回显已有的内置记录，但不会因此自动请求、轮询或聚焦刷新。

## 自定义缓存

需要接入已有存储时，同时提供 `cacheKey`、`getCache` 和 `setCache`。以下示例使用业务方维护的 Map，返回完整记录，保留原始写入时间。

```tsx
type UserRecord = { data: User; params: [number]; time: number };
const records = new Map<number, UserRecord>(); // 在组件之外创建，重挂载时仍然存在。

function useStoredUser(id: number) {
  return Hooks.use<User, [number]>(fetchUser, [id], {
    cacheKey: 'stored-user:' + id,
    staleTime: 30_000,
    getCache([userId]) {
      return records.get(userId); // 未命中时同步返回 undefined。
    },
    setCache(record) {
      records.set(record.data.id, record); // 保存 data、params、time 三个字段。
    },
  });
}
```

`getCache` 在自动请求检查缓存时接收本次参数数组。`reset` 和 `reload` 跳过读取，成功后仍调用 `setCache`。手动模式只挂载而未提交时不会调用 `getCache`。缺少任一读写函数时，有键的实例回退到内置缓存。

业务方负责记录的过期和删除，例如 `records.delete(id)`。`cacheTime` 和 `Hooks.clearCache` 只管理内置记录。`staleTime` 对两种存储都生效。

## 更新数据

`mutate` 适合把保存接口返回的用户资料立刻显示在页面上，或基于已有数据修改一个字段。

```tsx
function useEditableUser(id: number) {
  const result = Hooks.use(fetchUser, [id], { cacheKey: 'user:' + id });

  function afterSave(saved: User) {
    result.mutate(saved); // 用服务返回的完整对象替换本地值。
  }

  function rename(name: string) {
    result.mutate((prev) => ({ ...(prev ?? { id }), name })); // 首次没有成功值时，prev 为 null。
  }

  return { result, afterSave, rename };
}
```

`mutate` 不调用服务，也不会把修改提交到后端。函数式更新收到的是最近成功值，即使最近一次请求失败，也不会把错误对象传给 `prev`。有键时所有同键实例同步更新，无键时只更新当前实例。

调用前已经发出的请求不能覆盖这次修改。尚在排队的调用以后仍可能启动，若也要放弃它们，先 `cancel()` 再 `mutate(...)`。使用自定义存储时，`mutate` 会携带最近执行的参数，尚未执行过请求时为 `[]`。

## 清理缓存

以下三种调用按场景选用。无参形式会清空当前应用中所有 `Hooks.use` 内置记录。

```ts
function removeUser(id: number) {
  Hooks.clearCache('user:' + id); // 只删除这个用户的记录。
}

function removeUsers(ids: number[]) {
  Hooks.clearCache(ids.map((id) => 'user:' + id)); // 批量删除，空数组不做任何操作。
}

function clearAllOnLogout() {
  Hooks.clearCache(); // 退出登录等需要清空所有内置记录的场景。
}
```

清理不会通知已挂载组件清空显示，也不会自动请求或取消进行中的调用。仍在执行的请求成功后可以再次写入。若要立即刷新当前页，直接调用 `result.reload(id)` 即可，无需先清缓存。

## 错误重试

`retryCount` 只计算首次失败后的额外尝试。下面的按钮一次点击最多调用服务 3 次，调用方只等待一个 Promise。

```tsx
function RetryUser() {
  const query = Hooks.use(fetchUser, undefined, {
    manual: true,
    retryCount: 2,
    retryInterval: 1000, // 每次失败后等待 1 秒。
  });

  return (
    <section>
      <button disabled={query.isPending} onClick={() => query.reload(0).catch(handleError)}>
        测试连续失败
      </button>
      <button onClick={query.cancel}>停止重试</button>
      {query.isPending && <p>正在查询或等待重试…</p>}
      {query.isValidate && <p role="alert">{String(query.data)}</p>}
    </section>
  );
}
```

- **固定间隔。** 示例故意查询无效编号。每次尝试耗时 500 毫秒，中间等待两次各 1 秒，约 3.5 秒后才显示最终错误。
- **指数退避。** 只设置 `retryCount: 3`，三次重试前分别等待 2、4、8 秒。后续间隔最多 30 秒。任意一次成功都会提前结束。
- **持续重试。** `retryCount: -1` 会一直尝试，建议提供取消按钮。新手动请求或 `mutate` 取代旧结果时也会停止旧的无限重试等待。
- **跳过重试。** 同步抛错和异步拒绝都可触发重试。服务自己抛出 `AbortError` 时直接结束，首次或手动请求仍可能进入失败态。通过 `result.cancel()` 主动取消则不会把取消写成请求失败。

## 防抖

输入联想适合在停止输入后查询。下面的服务返回搜索词，便于直接观察哪些输入真正执行了。

```tsx
function CitySearch() {
  const search = Hooks.use(async (word: string) => '搜索结果 · ' + word, undefined, {
    manual: true,
    debounceWait: 300, // 最后一次输入后等待 300 毫秒。
    debounceMaxWait: 1200, // 持续输入时也给请求一次执行机会。
  });

  function onInput(value: string) {
    const word = value.trim();
    if (!word) {
      search.cancel(); // 清空输入时取消队列和仍在等待的结果。
      search.mutate('');
      return;
    }
    search.reload(word).catch(handleError);
  }

  return (
    <label>
      城市 <input onChange={(e) => onInput(e.target.value)} />
      <span>{search.data}</span>
    </label>
  );
}
```

如果第 0、100、200 毫秒分别输入 A、B、C，默认尾部防抖只在约第 500 毫秒请求 C。A、B 的 Promise 都以 `AbortError` 拒绝。`handleError` 忽略这类预期取消。

## 节流

拖动滑块时，希望尽快看到一个结果，并在拖动过程中定期刷新。下面的配置先估价一次，窗口结束时再处理期间最后一次变化。

```tsx
function PriceSlider() {
  const price = Hooks.use(async (count: number) => count * 12, undefined, {
    manual: true,
    throttleWait: 500,
    throttleLeading: true,
    throttleTrailing: true,
  });

  return (
    <label>
      数量
      <input
        type="range" min="1" max="100"
        onChange={(e) => price.reload(e.target.valueAsNumber).catch(handleError)}
      />
      <span>预估金额 · {price.data ?? '请拖动滑块'}</span>
    </label>
  );
}
```

下面的组合同时适用于 `debounceLeading` / `debounceTrailing` 和 `throttleLeading` / `throttleTrailing`。假设等待时间为正数，且在同一窗口内连续触发三次。

| Leading | Trailing | 执行结果 |
| --- | --- | --- |
| `false` | `true` | 等待结束后执行末次。防抖默认使用此组合 |
| `true` | `false` | 立即执行首次，忽略窗口内其余调用 |
| `true` | `true` | 执行首次和末次。只有一次调用时不会重复执行。节流默认使用此组合 |
| `false` | `false` | 所有调用都以 `AbortError` 拒绝。要恢复直接执行，请将 `debounceWait` 或 `throttleWait` 设为 `0` 或省略 |

防抖会随新输入推迟末次执行，节流则按窗口限制触发频率。两者只作用于同一实例的 `reset` 和 `reload`，共用队列。一起设置时先防抖再节流。排队期间被替换、忽略或取消的调用不会重试，也不会进入页面失败态。已经执行的请求不会因后续输入自动取消。

## 窗口聚焦刷新

适合用户经常切到其他页面、返回后需要看到新信息的列表或详情。

```tsx
function useFocusedUser(id: number) {
  return Hooks.use(fetchUser, [id], {
    cacheKey: 'user:' + id,
    refreshOnWindowFocus: true,
    focusTimespan: 5000, // 5 秒内连续切回只触发一次检查。
    staleTime: 15_000, // 最近 15 秒已更新过则直接复用。
  });
}
```

窗口重新获得焦点或页面恢复可见时，Hook 检查网络、上次执行的参数和缓存。`focusTimespan` 控制检查频率，`staleTime` 决定检查时要不要真正发请求。手动模式尚未执行过查询时，即使界面有缓存，聚焦也不会启动首次请求。

聚焦和轮询都采用**静默刷新**。刷新中保留当前内容，不额外显示加载提示。成功时更新数据，失败时保留原有显示。手动请求正在排队或本轮还在重试时，后台刷新会让手动操作或当前请求先完成。

## 轮询

下面的示例每次请求结束后等待 5 秒再检查一次。取消勾选只关闭轮询，当前请求仍可以完成。

```tsx
function PollingUser({ id }: { id: number }) {
  const [enabled, setEnabled] = React.useState(true);
  const query = Hooks.use(fetchUser, [id], {
    cacheKey: 'user:' + id,
    pollingInterval: enabled ? 5000 : 0,
    pollingWhenHidden: false, // 切到后台暂停，回来后补一次错过的轮询。
    pollingErrorRetryCount: 1, // 整轮失败后还允许下一轮。
    retryCount: 2, // 每轮内部最多额外尝试两次。
    retryInterval: 1000,
  });

  return (
    <section>
      <label>
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        自动更新
      </label>
      <button onClick={() => query.reset(id).catch(handleError)}>立即查询</button>
      <p>{query.isValidate ? String(query.data) : query.data?.name ?? '暂无资料'}</p>
    </section>
  );
}
```

**`retryCount` 管一轮内的重试，`pollingErrorRetryCount` 管失败后还能轮询几轮。** 上例首次请求失败后先在本轮重试两次。三次都失败才记作第一轮失败。再过 5 秒开启下一轮，若三次又全部失败，就停止轮询。此时一共尝试了 6 次。手动查询成功后会清零连续失败次数，重新安排轮询。

- 每轮结束后才计时。请求用时 2 秒、轮询间隔 5 秒，两轮开始时间相隔约 7 秒。重试等待也算在本轮内。
- 首次和手动请求的最终失败也计入连续失败次数。命中新鲜缓存仍继续计时，但不清零失败次数。达到上限只会停止轮询，不会禁用手动查询或独立开启的聚焦刷新。
- 离线或按配置在后台暂停时，错过的轮询会在恢复联网且满足可见性要求后补一次。浏览器可能推迟后台定时器。

## 组合示例

详情页可以同时开启缓存、失败重试、聚焦刷新和轮询。

```tsx
function useLiveProfile(id: number) {
  return Hooks.use(fetchUser, [id], {
    cacheKey: 'user:' + id,
    cacheTime: 300_000,
    staleTime: 25_000,
    retryCount: 2,
    retryInterval: 1000,
    refreshOnWindowFocus: true,
    focusTimespan: 5000,
    pollingInterval: 10_000,
    pollingWhenHidden: false,
  });
}
```

假设第 0 秒成功写入，页面一直可见，期间没有其他更新。

| 时间 | 发生的事 |
| --- | --- |
| 第 10、20 秒 | 两次轮询都命中新鲜缓存，服务调用次数仍为 1 |
| 第 30 秒 | 超过 25 秒新鲜期，开始静默请求 |
| 第 30 秒的请求失败 | 本轮最多再尝试两次。整轮结束后才开始等待下一个 10 秒 |

若用户在第 5 秒主动执行 `reload(id)`，仍会立即请求。成功后，缓存新鲜期和下次轮询时间都从这次更新重新计算。

## 运行交互示例

在源码仓库的 `packages/adhere-ui-hooks` 下运行 `npm run e2e`，点击「打开 Hooks.use 请求示例」。目录支持按中文名称、文件名或 API 搜索。点击「查看源码」可以查看带注释的示例及辅助函数。

| 想验证的行为 | 在启动地址后追加 |
| --- | --- |
| 首次加载和手动提交的区别 | `?demo=use&example=manualDeferred` |
| 同时取消两个进行中的请求 | `?demo=use&example=cancelInFlight` |
| 同键实例中只有一个取消 | `?demo=use&example=cancelShared` |
| 保存后避免旧响应覆盖新数据 | `?demo=use&example=mutateRace` |
| 先防抖后节流 | `?demo=use&example=debounceThrottle` |
| 比较单轮重试和跨轮失败 | `?demo=use&example=pollingWithRetry` |

全部 62 个示例的文件索引位于源码仓库的 `e2e/use/README.md`。在同一个包目录运行 `npm test`，可执行 `src/use/tests/` 下的单元测试、React 挂载测试和公开类型检查。
