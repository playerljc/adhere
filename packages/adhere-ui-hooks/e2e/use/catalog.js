/**
 * @file 示例目录。每条记录依次给出文件名（省略 .jsx）、导航标题和可搜索的 API 关键字。
 * 新增示例时直接在对应分组登记文件名，菜单、链接、源码页和上下篇都会使用同一项配置。
 */
export const groups = [
  [
    '基础请求',
    [
      ['basicResetReload', '重置与刷新', 'reset reload isPending type'],
      ['basicAuto', '无参数自动加载', 'defaultArgs []'],
      ['basicDefaultArgs', '带参数的首次查询', 'defaultArgs reload'],
      ['basicManual', '等待手动提交', 'reset Promise'],
      ['basicError', '显示错误并恢复', 'isValidate data catch'],
      ['basicConcurrent', '并发请求的返回顺序', 'reload Promise.all'],
    ],
  ],
  [
    '首次请求时机',
    [
      ['manualDeferred', '等待用户提交', 'manual true defaultArgs reset reload isPending'],
      ['manualAuto', '显式开启自动请求', 'manual false defaultArgs'],
      ['manualSwitch', '条件就绪后自动请求', 'manual defaultArgs reload'],
      ['manualWithCache', '手动模式回显缓存', 'manual cacheKey staleTime'],
    ],
  ],
  [
    '取消请求',
    [
      ['cancelInFlight', '取消进行中的并发请求', 'cancel reload AbortError Promise.allSettled'],
      ['cancelDebounce', '取消防抖排队', 'cancel debounceWait AbortError manual'],
      [
        'cancelThrottle',
        '取消节流末次调用',
        'cancel throttleWait throttleLeading throttleTrailing manual',
      ],
      ['cancelRetry', '停止等待中的重试', 'cancel retryCount retryInterval AbortError manual'],
      [
        'cancelAutoRefresh',
        '暂停和恢复自动刷新',
        'cancel manual pollingInterval refreshOnWindowFocus reload focusTimespan',
      ],
      ['cancelShared', '单独退出共享请求', 'cancel cacheKey mutate'],
    ],
  ],
  [
    '缓存',
    [
      ['cacheKeyShared', '同键合并请求与同步', 'cacheKey mutate staleTime'],
      ['cacheKeyIsolation', '按参数隔离数据', 'cacheKey staleTime'],
      ['cacheTime', '限时保留缓存', 'cacheTime staleTime cacheKey'],
      ['cacheTimeZero', '写入后立即回收', 'cacheTime 0 cacheKey staleTime'],
      ['cacheStaleTime', '新鲜期内直接复用', 'staleTime cacheKey cacheTime'],
      ['cacheStaleTimeZero', '先展示旧值再更新', 'staleTime 0 cacheKey cacheTime'],
      ['cachePermanent', '永久保留与复用', 'cacheTime staleTime -1 cacheKey'],
      ['cacheManual', '手动跳过新鲜期', 'reset reload staleTime cacheKey'],
      ['cacheCustom', '接管缓存读写', 'getCache setCache Map cacheKey cacheTime staleTime'],
      [
        'cacheNativeIsolation',
        '与原生 ahooks 隔离',
        'cacheKey useRequest clearCache cacheTime staleTime',
      ],
    ],
  ],
  [
    '更新数据',
    [
      ['mutateValue', '直接替换资料', 'mutate cacheKey staleTime'],
      ['mutateUpdater', '基于上一次成功值更新', 'mutate updater'],
      ['mutateRace', '保护更新免受旧响应覆盖', 'mutate reload cacheKey staleTime'],
    ],
  ],
  [
    '清理缓存',
    [
      ['clearCacheSingle', '清理单个键', 'clearCache key'],
      ['clearCacheBatch', '批量清理指定键', 'clearCache keys'],
      ['clearCacheAll', '清空全部内置缓存', 'clearCache'],
    ],
  ],
  [
    '错误重试',
    [
      ['retryFixed', '固定间隔，最终成功', 'retryCount retryInterval'],
      ['retryBackoff', '默认指数退避', 'retryCount retryInterval'],
      ['retryExhausted', '重试耗尽与手动恢复', 'retryCount retryInterval isValidate'],
      ['retryInfinite', '无限重试与主动停止', 'retryCount -1 mutate retryInterval'],
      ['retryUnmount', '卸载时取消等待', 'retryCount AbortError retryInterval'],
      ['retrySyncError', '同步抛错后重试', 'retryCount retryInterval'],
      ['retryAbortError', '取消错误不重试', 'retryCount AbortError retryInterval'],
    ],
  ],
  [
    '防抖',
    [
      ['debounceSearch', '搜索框实时联想', 'debounceWait debounceTrailing AbortError'],
      ['debounceTrailing', '停止输入后执行末次', 'debounceWait debounceTrailing'],
      ['debounceLeading', '仅首次立即执行', 'debounceWait debounceLeading debounceTrailing'],
      ['debounceBoth', '首次和末次都执行', 'debounceWait debounceLeading debounceTrailing'],
      ['debounceMaxWait', '限制最长等待时间', 'debounceWait debounceMaxWait'],
      ['debounceDisabled', '关闭两端与关闭防抖', 'debounceWait debounceLeading debounceTrailing'],
      ['debounceUnmount', '卸载时取消排队调用', 'debounceWait AbortError'],
    ],
  ],
  [
    '节流',
    [
      ['throttleSlider', '拖动滑块实时估价', 'throttleWait throttleLeading throttleTrailing'],
      ['throttleBoth', '窗口首尾都执行', 'throttleWait throttleLeading throttleTrailing'],
      ['throttleLeading', '窗口内只执行首次', 'throttleWait throttleLeading throttleTrailing'],
      ['throttleTrailing', '窗口内只执行末次', 'throttleWait throttleLeading throttleTrailing'],
      ['throttleDisabled', '关闭两端与关闭节流', 'throttleWait throttleLeading throttleTrailing'],
    ],
  ],
  [
    '窗口聚焦',
    [
      ['focusRefresh', '复用最近提交的参数', 'refreshOnWindowFocus focusTimespan'],
      ['focusTimespan', '限制连续聚焦的频率', 'refreshOnWindowFocus focusTimespan'],
      [
        'focusWithCache',
        '聚焦时检查新鲜期',
        'refreshOnWindowFocus staleTime cacheKey cacheTime focusTimespan',
      ],
    ],
  ],
  [
    '轮询',
    [
      ['pollingInterval', '启动、调速与暂停', 'pollingInterval'],
      [
        'pollingWhenHidden',
        '页面隐藏与恢复',
        'pollingInterval pollingWhenHidden refreshOnWindowFocus',
      ],
      [
        'pollingErrorRetryCount',
        '连续失败与静默恢复',
        'pollingInterval pollingErrorRetryCount retryCount',
      ],
      [
        'pollingWithRetry',
        '区分单轮重试和跨轮失败',
        'pollingErrorRetryCount retryCount retryInterval pollingInterval',
      ],
      [
        'pollingWithCache',
        '命中缓存后继续计时',
        'pollingInterval staleTime getCache setCache cacheKey pollingWhenHidden',
      ],
      [
        'pollingWithFocus',
        '聚焦与轮询合并刷新',
        'pollingInterval pollingWhenHidden refreshOnWindowFocus focusTimespan',
      ],
    ],
  ],
  [
    '组合场景',
    [
      ['debounceThrottle', '先防抖再节流', 'debounceWait throttleWait'],
      [
        'combinedProfile',
        '更新用户资料',
        'cacheKey staleTime mutate clearCache debounceWait pollingInterval refreshOnWindowFocus pollingWhenHidden',
      ],
    ],
  ],
];

// 使用文件名生成稳定的地址。调整分组顺序不会让已有链接指向另一个示例。
export const examples = groups.flatMap(([group, items]) =>
  items.map(([id, title, keywords]) => ({ group, id, title, keywords })),
);
