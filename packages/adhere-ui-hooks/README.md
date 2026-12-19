# Adhere UI Hooks

一套实用的 React Hooks 集合，提供状态管理、异步处理、响应式设计等功能。

## 安装

```bash
npm install @baifendian/adhere-ui-hooks
```

## Hooks 列表

### use

`Hooks.use` 管理返回 Promise 的服务函数。详情页可以在打开时查询，表单可以等用户提交，列表可以保留旧内容并静默更新。它提供 **20 个可选配置、4 个状态字段、4 个实例方法**，另有 `Hooks.clearCache` 用于清理内置缓存。

**主要优点**

- 查询新条件用 `reset` 清空旧值，刷新当前内容用 `reload` 保留原值。组件直接读取加载状态和结果。
- 多个组件可以共享同一资源，合并重复的自动请求。较早的响应不会覆盖较新的请求结果或手动更新。
- `reset` 和 `reload` 各自返回一个 Promise。即使开启重试，调用方也只需等待一次。用户取消后可以立刻进行下一次操作。

[完整使用指南](./es/use/README.md) · [API 签名](./es/use/README.md#api) · [返回值](./es/use/README.md#result) · [全部配置及默认值](./es/use/README.md#options) · [组合示例](./es/use/README.md#组合示例)

#### 基本使用

此例可以直接放进 TSX 文件。点击「刷新」时原内容保留，点击「重新查询」时先清空原内容。

```tsx
import React from 'react';
import Hooks from '@baifendian/adhere-ui-hooks';

async function fetchUser(id: number) {
  await new Promise<void>((resolve) => setTimeout(resolve, 500));
  return { id, name: '用户 ' + id };
}

export function UserInfo({ id = 1 }: { id?: number }) {
  const result = Hooks.use(fetchUser, [id], {
    cacheKey: 'user:' + id,
    staleTime: 30_000, // 30 秒内重新打开同一用户可直接使用缓存。
    refreshOnWindowFocus: true,
  });

  return (
    <section>
      <p>{result.isValidate ? String(result.data) : result.data?.name ?? '暂无资料'}</p>
      {result.isPending && <span>加载中…</span>}
      <button disabled={result.isPending} onClick={() => result.reload(id).catch(console.error)}>
        刷新
      </button>
      <button disabled={result.isPending} onClick={() => result.reset(id).catch(console.error)}>
        重新查询
      </button>
    </section>
  );
}
```

#### API 速查

`Hooks.use(p, defaultArgs?, options?)` 返回 `UseResult<T>`。`p` 是 `(...args: Args) => Promise<T>`，`defaultArgs` 是自动加载时传给服务的参数数组，`options` 是 `UseOptions<T, Args>`。只传配置时，第二个位置写 `undefined`。

| 首次执行方式 | 写法 | 挂载行为 |
| --- | --- | --- |
| 自动带参 | `Hooks.use(fetchUser, [1])` | 调用 `fetchUser(1)` |
| 自动无参 | `Hooks.use(loadList, [])` 或 `Hooks.use(loadList, undefined, { manual: false })` | 调用 `loadList()` |
| 显式手动 | `Hooks.use(fetchUser, [1], { manual: true })` | 初始 `isPending = false`，等待 `reset(1)` 或 `reload(1)` |
| 兼容旧调用 | `Hooks.use(fetchUser)` | 等待手动调用，保留旧接口初始 `isPending = true` |

| 返回成员 | 类型 | 用法 |
| --- | --- | --- |
| `data` | `T \| null` | 成功时为业务数据。首次或手动请求最终失败时，运行时保存错误，先判断 `isValidate` 再展示 |
| `isPending` | `boolean` | 首次请求或手动请求是否正在加载，包含重试等待时间。后台刷新保持静默 |
| `isValidate` | `boolean` | `true` 表示请求最终失败。取消不会主动设置失败标记 |
| `type` | `'reset' \| 'reload'` | 初始为 `'reset'`，标识最近实际启动的手动操作 |
| `reset(...args)` | `Promise<T>` | 清空显示后请求，适合查询条件变化 |
| `reload(...args)` | `Promise<T>` | 保留显示并请求，适合原地刷新 |
| `cancel()` | `void` | 取消本实例的排队、进行中调用和重试，暂停轮询与聚焦刷新 |
| `mutate(next)` | `void` | 以新值或更新函数修改数据，同步到使用相同键的组件 |

`reset` 和 `reload` 只使用本次传入的参数，都会跳过缓存新鲜度检查。仅修改 `defaultArgs` 不会重发请求。需要自动区分不同资源时，请让 `cacheKey` 包含用户编号、页码等查询条件。

#### 支持的特性与用法

表中用大括号包裹的配置对象放在第三个参数 `options` 中，时间单位均为毫秒。点击左侧特性可查看带注释的代码和具体执行过程。

| 特性 | 使用示例 | 效果 |
| --- | --- | --- |
| [手动提交](./es/use/README.md#首次请求与手动提交) | `{ manual: true }` | 等用户操作再查询，传了默认参数也不自动执行 |
| [重置与刷新](./es/use/README.md#重置与刷新) | `await result.reload(id)` | 保留内容，等待本次请求和重试的最终结果 |
| [取消请求](./es/use/README.md#取消请求) | `result.cancel()` | 未完成的手动调用以 `AbortError` 拒绝。再次请求可恢复刷新 |
| [内置缓存](./es/use/README.md#内置缓存) | `{ cacheKey: 'user:' + id, cacheTime: 300000, staleTime: 30000 }` | 保存 5 分钟，30 秒内自动请求直接复用 |
| [自定义缓存](./es/use/README.md#自定义缓存) | `{ cacheKey, getCache, setCache }` | 按参数读取，保存包含 `data`、`params` 和 `time` 的完整记录 |
| [本地更新](./es/use/README.md#更新数据) | `result.mutate(savedUser)` | 立即更新同键数据，不发请求，也支持传更新函数 |
| [清理缓存](./es/use/README.md#清理缓存) | `Hooks.clearCache(['user:1', 'user:2'])` | 传数组批量清理，传字符串清理一条，省略参数清理全部内置记录 |
| [错误重试](./es/use/README.md#错误重试) | `{ retryCount: 2, retryInterval: 1000 }` | 失败后每隔 1 秒再试，连同首次最多尝试 3 次 |
| [防抖](./es/use/README.md#防抖) | `{ debounceWait: 300, debounceMaxWait: 1200 }` | 输入停顿 300 毫秒后搜索，连续输入时限制最长等待 |
| [节流](./es/use/README.md#节流) | `{ throttleWait: 500, throttleTrailing: false }` | 在 500 毫秒窗口内只执行首次手动调用 |
| [窗口聚焦刷新](./es/use/README.md#窗口聚焦刷新) | `{ refreshOnWindowFocus: true, focusTimespan: 5000 }` | 回到页面时尝试静默更新，5 秒内限制重复触发 |
| [轮询](./es/use/README.md#轮询) | `{ pollingInterval: 10000, pollingWhenHidden: false, pollingErrorRetryCount: 1 }` | 每轮结束 10 秒后再查，后台暂停，整轮失败后再允许一轮 |

<details>
<summary>展开查看 20 个配置项的默认行为</summary>

| 分类 | 默认配置 | 说明 |
| --- | --- | --- |
| 首次加载 | `manual` 未指定 | 根据第二个参数决定是否自动执行 |
| 缓存 | `cacheKey` 未指定，`cacheTime = 300000`，`staleTime = 0` | 设置非空键才启用共享。默认保留 5 分钟，每次自动加载都重新验证 |
| 自定义存储 | `getCache`、`setCache` 未指定 | 配合 `cacheKey` 成对提供，业务方自行管理过期和清理 |
| 重试 | `retryCount = 0`，`retryInterval` 未指定 | 默认不重试。开启后若未设置固定间隔，从 2 秒开始翻倍，最多 30 秒 |
| 防抖 | `debounceWait`、`debounceMaxWait` 未指定，`debounceLeading = false`，`debounceTrailing = true` | 正数等待时间开启防抖，默认只执行末次 |
| 节流 | `throttleWait` 未指定，`throttleLeading = true`，`throttleTrailing = true` | 正数等待时间开启节流，默认执行首次及窗口中后续调用的末次 |
| 聚焦 | `refreshOnWindowFocus = false`，`focusTimespan = 5000` | 默认不监听聚焦，开启后两次检查至少间隔 5 秒 |
| 轮询 | `pollingInterval` 未指定，`pollingWhenHidden = true`，`pollingErrorRetryCount = -1` | 正数间隔开启轮询，默认允许后台执行且不限制连续失败轮数 |

</details>

#### 手动查询和取消

以下组件复用上面的 `fetchUser`。开始查询后可以立即取消。防抖、节流忽略的调用也可以用相同方式处理。

```tsx
export function ManualQuery() {
  const result = Hooks.use(fetchUser, undefined, { manual: true, retryCount: 2 });

  async function submit() {
    try {
      await result.reset(1);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      console.error(error);
    }
  }

  return (
    <section>
      <button disabled={result.isPending} onClick={submit}>查询</button>
      <button disabled={!result.isPending} onClick={result.cancel}>取消</button>
      <p>{result.isValidate ? String(result.data) : result.data?.name ?? '尚无结果'}</p>
    </section>
  );
}
```

`cancel()` 会忽略迟到的响应，已发出的网络请求仍可能执行。它不清缓存，也不影响其他实例等待同一份共享结果。

在源码仓库的 `packages/adhere-ui-hooks` 下执行 `npm run e2e`，点击「打开 Hooks.use 请求示例」可浏览 62 个交互示例。可按 API、文件名或中文标题搜索，例如 `manual`、`cancelShared` 或「窗口聚焦」。每个示例都提供操作步骤、预期结果和源代码。

### useFirst

用于跟踪组件是否为首次渲染的 React Hook。

```tsx
import { useFirst } from '@baifendian/adhere-ui-hooks';

const [isFirst, setIsFirst] = useFirst();

useEffect(() => {
  if (isFirst) {
    console.log('首次渲染');
    setIsFirst(false);
  }
}, [isFirst]);
```

### useForceUpdate

用于强制组件重新渲染的 React Hook。

```tsx
import { useForceUpdate } from '@baifendian/adhere-ui-hooks';

const forceUpdate = useForceUpdate();

const handleClick = () => {
  // 强制组件重新渲染
  forceUpdate();
};
```

### useItemsRef

用于存储和管理列表项引用的 React Hook。

```tsx
import { useItemsRef } from '@baifendian/adhere-ui-hooks';

const itemsRef = useItemsRef<HTMLDivElement>();

// 设置引用
itemsRef.set('item-1', divRef.current);

// 获取引用
const element = itemsRef.get('item-1');

// 获取所有 keys
const keys = Array.from(itemsRef.getKeys() || []);

// 获取所有引用
const refs = Array.from(itemsRef.getRefs() || []);
```

### useLatestState

返回最新的状态值，防止闭包问题，返回的值使用 useLatest 包装。

```tsx
import { useLatestState } from '@baifendian/adhere-ui-hooks';

const [valueRef, setValue] = useLatestState(0);

useEffect(() => {
  // 总是能获取到最新的值
  console.log('最新值:', valueRef.current);
}, []);

const handleClick = () => {
  setValue(prev => prev + 1);
};
```

### useMediaQuery

用于响应式设计的 React Hook，监听屏幕尺寸变化。

```tsx
import { useMediaQuery } from '@baifendian/adhere-ui-hooks';

const { isPhone, isPad, isPC } = useMediaQuery();

if (isPhone) return <MobileLayout />;
if (isPad) return <TabletLayout />;
return <DesktopLayout />;
```

### usePrevious

用于获取上一次渲染时的值的 React Hook。

```tsx
import { usePrevious } from '@baifendian/adhere-ui-hooks';

const [count, setCount] = useState(0);
const previousCount = usePrevious(count);

useEffect(() => {
  if (previousCount !== undefined && previousCount !== count) {
    console.log(`Count changed from ${previousCount} to ${count}`);
  }
}, [count, previousCount]);
```

### usePropToState

将 props 中的值转换为 state，用于在组件内部对 props 进行更新操作。

```tsx
import { usePropToState } from '@baifendian/adhere-ui-hooks';

interface Props {
  initialValue: string;
}

const MyComponent: React.FC<Props> = ({ initialValue }) => {
  const [value, setValue] = usePropToState(initialValue);
  
  // 当 props 中的 initialValue 变化时，state 会自动同步
  // 同时可以在组件内部修改 value
  
  return (
    <input 
      value={value} 
      onChange={(e) => setValue(e.target.value)} 
    />
  );
};
```

### useSafeRef

安全地获取 ref 的当前值，提供默认值支持。

```tsx
import { useSafeRef } from '@baifendian/adhere-ui-hooks';

const divRef = useRef<HTMLDivElement>(null);
const safeValue = useSafeRef(divRef, document.createElement('div'));

// 或者不提供默认值
const element = useSafeRef(divRef);
if (element) {
  // 使用 element
}
```

### useSetState

与 `useState` 相同的入参和返回值。设置函数可以多传一个回调，在这次更新提交后调用，参数是提交后的状态。

```tsx
import { useSetState } from '@baifendian/adhere-ui-hooks';

const [count, setCount] = useSetState(0);

setCount(1);
setCount((prev) => prev + 1);

setCount(1, (latestCount) => {
  console.log(latestCount);
});

setCount(
  (prev) => prev + 1,
  (latestCount) => {
    console.log(latestCount);
  },
);
```

### useFormTabs

将 **antd `Segmented`** 与 **单个 `Form` 实例** 联动：各分段面板内为 `Form.Item`，提交时若校验失败，按配置顺序自动切换到**第一个包含错误字段**的分段。

**适用场景**：一个 `Form` 包裹多个分段面板（常用 `hidden` 切换显示）；各分段有校验规则且用户可能在非当前分段提交；需要在 `validateFields` 失败后定位到未填写的分段。不适用每个分段独立 `Form` 实例的场景。

```tsx
import { Segmented } from 'antd';
import { useMemo } from 'react';
import { Form } from '@baifendian/adhere-ui-anthoc';
import { useFormTabs } from '@baifendian/adhere-ui-hooks';

const TAB_KEYS = { A: 'tabA', B: 'tabB' } as const;

function MyForm({ form }) {
  const tabs = useMemo(
    () => [
      { key: TAB_KEYS.A, fieldNames: ['checkList'] },
      { key: TAB_KEYS.B, fieldNames: ['judge'] },
    ],
    [],
  );

  const { activeTab, setActiveTab, validateFields } = useFormTabs({
    form,
    tabs,
    defaultTab: TAB_KEYS.A,
  });

  return (
    <>
      <Segmented
        block
        value={activeTab}
        options={[
          { value: TAB_KEYS.A, label: '页签 A' },
          { value: TAB_KEYS.B, label: '页签 B' },
        ]}
        onChange={setActiveTab}
      />
      <div hidden={activeTab !== TAB_KEYS.A}>
        <Form.Item name="checkList" rules={[{ required: true }]} />
      </div>
      <div hidden={activeTab !== TAB_KEYS.B}>
        <Form.Item name="judge" rules={[{ required: true }]} />
      </div>
      <Form.SubmitButton
        onClick={() => validateFields().then(values => { /* 提交 */ })}
      />
    </>
  );
}
```

| 入参 | 类型 | 说明 |
|------|------|------|
| `form` | `FormInstance` | antd Form 实例 |
| `tabs` | `SegmentedFormTab[]` | 分段与字段映射，建议 `useMemo` 稳定引用 |
| `defaultTab` | `string` | 可选，初始分段 key，默认 `tabs[0].key` |

| 返回值 | 类型 | 说明 |
|--------|------|------|
| `activeTab` | `string` | 当前激活分段，绑定 `Segmented` 的 `value` |
| `setActiveTab` | `(key: string) => void` | 切换分段，绑定 `onChange` |
| `validateFields` | `FormInstance['validateFields']` | 包装后的校验，**提交时必须使用**，勿直接调用 `form.validateFields` |

**切换规则**：按 `tabs` 顺序查找第一个与 `error.errorFields` 匹配的分段；字段完全相等或以 `fieldName.` 为前缀的嵌套子字段归属该分段；**Form.List** 支持省略 list 下标（如 `['users', 'name']` 匹配 `['users', 0, 'name']`）或 list 根路径 `['users']`；未命中时再按错误字段名前缀回退；错误不在任何 `tabs.fieldNames` 中时不切换；仍 `throw` 原始校验错误。

**注意**：`tabs` 需引用稳定；`fieldNames` 须与 `Form.Item name` 一致；`hidden` 仅隐藏展示不影响校验；提交链路请统一使用 hook 返回的 `validateFields`。

### useTriggerQuery

用于管理查询参数和搜索状态的 React Hook。

```tsx
import { useTriggerQuery } from '@baifendian/adhere-ui-hooks';

interface SearchParams {
  keyword: string;
  status: string;
  page: number;
}

const {
  fieldsValue,
  searchParams,
  setFieldsValue,
  search,
  reset
} = useTriggerQuery<SearchParams>({
  keyword: '',
  status: 'all',
  page: 1
});

// 更新字段值
setFieldsValue(draft => {
  draft.keyword = 'search term';
});

// 执行搜索
search(() => {
  console.log('搜索完成');
});

// 重置搜索
reset(() => {
  console.log('重置完成');
}, { page: 1 });
```

## 类型定义

所有 hooks 都提供了完整的 TypeScript 类型支持，包括泛型类型参数和详细的返回类型定义。

## 依赖

- 项目需要安装 React 和 React DOM，两者的版本范围均为 `>=18.0.0 <20.0.0`。
- 包管理器会自动安装 `ahooks`、`use-immer`、`lodash` 等运行时依赖。

## 许可证

MIT
