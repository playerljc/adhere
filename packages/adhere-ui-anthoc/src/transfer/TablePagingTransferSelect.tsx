import { useControllableValue } from 'ahooks';
import type { TransferItem } from 'antd/es/transfer';
import React, { memo, useLayoutEffect, useRef, useState } from 'react';
import type { Key } from 'react';

import DropdownRenderSelect from '../select/DropdownRenderSelect';
import type { TablePagingTransferSelectProps } from '../types';
import { TablePagingTransferView } from './TablePagingTransfer';
import useTablePagingTransfer from './useTablePagingTransfer';

const optionKey = (item: TransferItem) => item.value ?? item.key ?? item.id;

const TablePagingTransferSelect = memo<TablePagingTransferSelectProps>((props) => {
  const {
    pagingProps,
    defaultOptions,
    leftColumns,
    rightColumns,
    optionFilterProp,
    searchDebounceWait,
    transferProps,
    showSearch,
    searchValue,
    onSearch,
    onClear,
    onOpenChange,
    ...selectProps
  } = props;
  const [value = [], change] = useControllableValue<Key[]>(props, { defaultValue: [] });
  const {
    searchValue: controlledSearch = searchValue,
    onSearch: notifySearch = onSearch,
    ...searchConfig
  } = typeof showSearch === 'object' ? showSearch : {};
  const [panelKey, setPanelKey] = useState(0);
  const panelConfig = transferProps?.showSearch;
  const panelSearch = useRef(
    typeof panelConfig === 'object' && controlledSearch === undefined
      ? panelConfig.defaultValue
      : '',
  );
  const model = useTablePagingTransfer(
    {
      ...transferProps,
      rowKey: transferProps?.rowKey ?? optionKey,
      showSearch:
        typeof panelConfig === 'object'
          ? { ...panelConfig, defaultValue: panelSearch.current }
          : panelConfig ?? true,
      pagingProps,
      defaultOptions,
      leftColumns,
      rightColumns,
      optionFilterProp,
      searchDebounceWait,
      value,
      onSearch: (side, text) => {
        if (side === 'left') {
          panelSearch.current = text;
          if (controlledSearch !== undefined) notifySearch?.(text);
        }
        transferProps?.onSearch?.(side, text);
      },
      onChange: (keys) => change(keys, keys.map(toOption)),
    },
    props.maxCount,
  );

  // 尚未加载的回显项也要保留在 Select 中，避免删除其他标签时将其一并删除。
  function toOption(key: Key) {
    const row = model.records.get(key);
    const optionValue = typeof key === 'bigint' ? String(key) : key;
    return { ...row, key: optionValue, value: optionValue, label: row?.label ?? String(key) };
  }

  // Transfer 内部维护搜索框文本，切换到外层搜索或清空时重置面板。
  const resetPanel = () => {
    setPanelKey((key) => key + 1);
    panelSearch.current = '';
  };

  useLayoutEffect(() => {
    if (controlledSearch === undefined || controlledSearch === model.keyword) return;
    if (panelSearch.current) resetPanel();
    model.search(controlledSearch);
  }, [controlledSearch, model.keyword, model.search]);

  return (
    <DropdownRenderSelect
      {...selectProps}
      mode="multiple"
      value={value}
      options={model.targetKeys.map(toOption)}
      localFilter={false}
      shouldRenderEmptyData
      onChange={change}
      showSearch={typeof showSearch === 'object' ? searchConfig : showSearch ?? true}
      searchValue={controlledSearch ?? (panelSearch.current ? '' : model.keyword)}
      onSearch={(text) => {
        if (panelSearch.current) resetPanel();
        if (controlledSearch === undefined) model.search(text);
        notifySearch?.(text);
      }}
      onClear={() => {
        resetPanel();
        model.select([], []);
        if (controlledSearch === undefined) model.search('');
        onClear?.();
      }}
      onOpenChange={(open) => {
        if (!open && model.keyword && controlledSearch === undefined) {
          if (panelSearch.current) resetPanel();
          model.search('');
        }
        onOpenChange?.(open);
      }}
    >
      {() => (
        <div
          onMouseDown={(event) => {
            // 穿梭后按钮会立即禁用，避免按钮失焦导致多选下拉框关闭。
            if ((event.target as Element).closest('button, input[type="checkbox"]')) {
              event.preventDefault();
            }
          }}
        >
          <TablePagingTransferView key={panelKey} {...model} />
        </div>
      )}
    </DropdownRenderSelect>
  );
});
TablePagingTransferSelect.displayName = 'TablePagingTransferSelect';

export default TablePagingTransferSelect;
