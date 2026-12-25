import { useControllableValue, useDeepCompareLayoutEffect, useMemoizedFn } from 'ahooks';
import type { TransferItem } from 'antd/es/transfer';
import type { Key } from 'react';
import { useLayoutEffect, useMemo, useState } from 'react';

import type { TablePagingTransferProps, TableTransferProps } from '../types';
import { buildSearchQueryParams } from '../util';
import { toTableTransferDataSource } from './transferUtils';

type Row = TransferItem & { key: Key };
const emptyKeys: Key[] = [];
const emptyChecks = { left: emptyKeys, right: emptyKeys };
const emptyPage = { data: [] as TransferItem[], totalCount: 0 };

function useSourcePage({
  pagingProps: {
    loadData,
    defaultPage = 1,
    defaultLimit = 10,
    onDataSourceChange,
    onPageLoad,
    refreshDeps,
  },
  optionFilterProp,
  searchDebounceWait = 300,
  showSearch,
}: Pick<
  TablePagingTransferProps,
  'pagingProps' | 'optionFilterProp' | 'searchDebounceWait' | 'showSearch'
>) {
  const [query, setQuery] = useState({
    page: defaultPage,
    limit: defaultLimit,
    keyword: typeof showSearch === 'object' ? showSearch.defaultValue ?? '' : '',
    delay: 0,
  });
  const [result, setResult] = useState(emptyPage);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const { page, limit, keyword, delay } = query;
  const request = useMemoizedFn(loadData);
  const notify = useMemoizedFn((response: typeof result) => {
    onPageLoad?.(response, page, limit);
    onDataSourceChange?.(page, response.data);
  });
  const params = buildSearchQueryParams(optionFilterProp, keyword);

  useDeepCompareLayoutEffect(() => {
    setResult(emptyPage);
    setQuery((prev) => ({ ...prev, page: defaultPage, limit: defaultLimit, delay: 0 }));
  }, [refreshDeps, defaultPage, defaultLimit]);

  useDeepCompareLayoutEffect(() => {
    let cancelled = false;
    setStatus('loading');
    const timer = setTimeout(async () => {
      let response;
      try {
        response = await request(page, limit, params);
      } catch {
        if (!cancelled) {
          setResult(emptyPage);
          setStatus('error');
        }
        return;
      }
      if (cancelled) return;
      setResult(response);
      setStatus('ready');
      notify(response);
    }, delay);

    // 连续搜索、翻页时，旧请求即使晚到也不能覆盖新页。
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    page,
    limit,
    params,
    delay,
    refreshDeps,
    defaultPage,
    defaultLimit,
    request,
    notify,
    attempt,
  ]);

  return {
    rows: result.data,
    keyword,
    loading: status === 'loading',
    retry: status === 'error' ? () => setAttempt((n) => n + 1) : undefined,
    search: (text: string) =>
      setQuery({ page: 1, limit, keyword: text, delay: text ? searchDebounceWait : 0 }),
    pagination: {
      current: page,
      pageSize: limit,
      total: result.totalCount,
      onChange: (next: number, size: number) =>
        setQuery({ page: size === limit ? next : 1, limit: size, keyword, delay: 0 }),
    },
  };
}

function normalizeRows(
  items: TransferItem[] | undefined,
  rowKey: TablePagingTransferProps['rowKey'],
) {
  return toTableTransferDataSource<TransferItem>(items).map((item): Row => {
    const key = rowKey?.(item) ?? item.key ?? item.value ?? item.id;
    const title = item.title ?? item.label ?? String(key);
    return { ...item, key, title, label: item.label ?? title };
  });
}

export default function useTablePagingTransfer(props: TablePagingTransferProps, maxCount?: number) {
  const {
    defaultOptions,
    rowKey,
    selectedKeys,
    onSelectChange,
    pagingProps,
    optionFilterProp,
    searchDebounceWait,
    value,
    ...rest
  } = props;
  const transferProps: TableTransferProps = rest;
  const { rows, ...source } = useSourcePage({
    pagingProps,
    optionFilterProp,
    searchDebounceWait,
    showSearch: transferProps.showSearch,
  });
  const [keys, change] = useControllableValue<Key[]>(props, {
    valuePropName: value !== undefined || !('targetKeys' in props) ? 'value' : 'targetKeys',
    defaultValue: emptyKeys,
  });
  const targetKeys = keys ?? emptyKeys;
  const [checked, setChecked] = useState(emptyChecks);
  const [retained, setRetained] = useState<Row[]>([]);
  const pageRows = useMemo(() => normalizeRows(rows, rowKey), [rows, rowKey]);
  const options = useMemo(() => normalizeRows(defaultOptions, rowKey), [defaultOptions, rowKey]);
  const targets = useMemo(() => new Set(targetKeys), [targetKeys]);
  const available = Math.max(0, (maxCount ?? Infinity) - targetKeys.length);

  // Transfer 只识别 dataSource 中的键。保留待穿梭行和已选行，不累积浏览过的整页。
  const { records, active, dataSource } = useMemo(() => {
    const keys = new Set([...targetKeys, ...(selectedKeys ?? [...checked.left, ...checked.right])]);
    const records = new Map<Key, Row>();
    for (const row of retained) {
      if (keys.has(row.key)) records.set(row.key, row);
    }
    for (const row of pageRows) records.set(row.key, row);
    const active = Array.from(records.values()).filter((row) => keys.has(row.key));
    // defaultOptions 只补足没有加载过的记录，不能覆盖接口更新的名称或禁用状态。
    for (const row of options) {
      if (keys.has(row.key) && !records.has(row.key)) records.set(row.key, row);
    }
    return { records, active, dataSource: Array.from(records.values()) };
  }, [targetKeys, selectedKeys, checked, retained, pageRows, options]);

  useLayoutEffect(() => {
    if (active.length !== retained.length || active.some((row, i) => row !== retained[i])) {
      setRetained(active);
    }
  }, [active, retained]);

  // 同一条记录再次加载时可能已禁用。删除右侧标签也不能把原有勾选变成左侧待移项。
  const selectable = (key: Key) => records.has(key) && !records.get(key)?.disabled;
  const left = (selectedKeys ?? checked.left)
    .filter((key) => !targets.has(key) && selectable(key))
    .slice(0, available);
  const right = (selectedKeys ?? checked.right).filter(
    (key) => targets.has(key) && selectable(key),
  );

  useLayoutEffect(() => {
    if (
      selectedKeys ||
      (left.length === checked.left.length && right.length === checked.right.length)
    ) {
      return;
    }
    setChecked({ left, right });
    onSelectChange?.(left, right);
  }, [checked, left, right, selectedKeys, onSelectChange]);

  // 级联切换时，旧页和缓存中的同名 key 都不能带入新范围。普通翻页和搜索仍保留勾选。
  useDeepCompareLayoutEffect(() => {
    setChecked(emptyChecks);
    setRetained([]);
  }, [pagingProps.refreshDeps]);

  return {
    ...source,
    transferProps,
    records,
    pageRows,
    dataSource,
    targets,
    targetKeys,
    selected: [...left, ...right],
    atCapacity: left.length >= available,
    change,
    select: (sourceKeys: Key[], targetChecks: Key[]) => {
      const next = sourceKeys.slice(0, available);
      if (selectedKeys === undefined) setChecked({ left: next, right: targetChecks });
      onSelectChange?.(next, targetChecks);
    },
  };
}
