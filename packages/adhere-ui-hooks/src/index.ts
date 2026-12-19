/**
 * @file 汇总组件库提供的 Hooks 和缓存清理方法，对外导出 Hooks 对象及请求相关类型。
 */
import use, { clearCache } from './use';
import useFirst from './useFirst';
import useForceUpdate from './useForceUpdate';
import useFormTabs from './useFormTabs';
import useHistoryBack from './useHistoryBack';
import useItemsRef from './useItemsRef';
import useLatestState from './useLatestState';
import usePrevious from './usePrevious';
import usePropToState from './usePropToState';
import useSafeRef from './useSafeRef';
import useSetState from './useSetState';
import useTriggerQuery from './useTriggerQuery';

const Hooks = {
  use,
  clearCache,
  useFirst,
  usePrevious,
  useForceUpdate,
  useSetState,
  useTriggerQuery,
  usePropToState,
  useLatestState,
  useItemsRef,
  useSafeRef,
  useHistoryBack,
  useFormTabs,
} as const;

export type { Use, UseOptions, UseResult, UseType } from './use';
export default Hooks;
