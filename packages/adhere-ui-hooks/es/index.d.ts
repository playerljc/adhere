/**
 * @file 汇总组件库提供的 Hooks 和缓存清理方法，对外导出 Hooks 对象及请求相关类型。
 */
import { clearCache } from './use';
import useItemsRef from './useItemsRef';
import useLatestState from './useLatestState';
import usePropToState from './usePropToState';
import useSafeRef from './useSafeRef';
import useSetState from './useSetState';
import useTriggerQuery from './useTriggerQuery';
declare const Hooks: {
    readonly use: import("./use").Use;
    readonly clearCache: typeof clearCache;
    readonly useFirst: import("./types").UseFirst;
    readonly usePrevious: import("./types").UsePrevious;
    readonly useForceUpdate: import("./types").UseForceUpdate;
    readonly useSetState: typeof useSetState;
    readonly useTriggerQuery: typeof useTriggerQuery;
    readonly usePropToState: typeof usePropToState;
    readonly useLatestState: typeof useLatestState;
    readonly useItemsRef: typeof useItemsRef;
    readonly useSafeRef: typeof useSafeRef;
    readonly useHistoryBack: import("./types").UseHistoryBack;
    readonly useFormTabs: import("./types").UseFormTabs;
};
export type { Use, UseOptions, UseResult, UseType } from './use';
export default Hooks;
