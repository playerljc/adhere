import { Button, ConfigProvider, Table, Transfer, theme } from 'antd';
import React, { memo, useContext } from 'react';

import Intl from '@baifendian/adhere-util-intl';

import type { TablePagingTransferProps } from '../types';
import useTablePagingTransfer from './useTablePagingTransfer';

export function TablePagingTransferView({
  transferProps,
  pageRows,
  dataSource,
  targets,
  targetKeys,
  selected,
  atCapacity,
  select,
  change,
  pagination,
  loading,
  retry,
  search,
}: ReturnType<typeof useTablePagingTransfer>) {
  const { token } = theme.useToken();
  const { direction: layoutDirection } = useContext(ConfigProvider.ConfigContext);
  const { leftColumns, rightColumns, className, style, onSearch, selectAllLabels, ...rest } =
    transferProps;
  const pendingCount = selected.filter((key) => !targets.has(key)).length;
  const total = pagination.total;
  // 搜索可能只命中 0 条，但其他页上仍有勾选。两个计数应独立显示。
  const pendingLabel = Intl.isInit()
    ? Intl.get('selected_items_count', { count: pendingCount })
    : `✓ ${pendingCount}`;
  const sourceLabel = selectAllLabels?.[0];

  return (
    <Transfer
      showSearch
      {...rest}
      className={['table-transfer', className].filter(Boolean).join(' ')}
      style={{ width: '100%', ...style }}
      dataSource={dataSource}
      targetKeys={targetKeys}
      selectedKeys={selected}
      onSelectChange={select}
      onChange={change}
      showSelectAll={false}
      selectAllLabels={[
        typeof sourceLabel === 'function'
          ? sourceLabel({ selectedCount: pendingCount, totalCount: total })
          : sourceLabel ?? (pendingCount ? `${total} · ${pendingLabel}` : String(total)),
        selectAllLabels?.[1],
      ]}
      onSearch={(direction, text) => {
        if (direction === 'left') search(text);
        onSearch?.(direction, text);
      }}
    >
      {({ direction, filteredItems, selectedKeys, disabled, onItemSelect, onItemSelectAll }) => {
        const left = direction === (layoutDirection === 'rtl' ? 'right' : 'left');
        // 左表保留接口的整页。禁用只作用于左表，避免影响右侧移回。
        const isDisabled = (row: (typeof pageRows)[number]) =>
          disabled ||
          row.disabled ||
          (left &&
            (loading || targets.has(row.key) || (atCapacity && !selectedKeys.includes(row.key))));

        return (
          <Table
            size="small"
            scroll={{ x: 'max-content' }}
            columns={left ? leftColumns : rightColumns}
            dataSource={left ? pageRows : filteredItems}
            loading={left && loading}
            locale={
              left && retry
                ? {
                    emptyText: (
                      <Button type="link" onClick={retry}>
                        {Intl.isInit() ? Intl.get('click_to_retry') : '↻ Retry'}
                      </Button>
                    ),
                  }
                : undefined
            }
            pagination={left ? pagination : { defaultPageSize: pagination.pageSize }}
            rowSelection={{
              preserveSelectedRowKeys: true,
              selectedRowKeys: selectedKeys,
              getCheckboxProps: (row) => ({ disabled: isDisabled(row) }),
              onChange: (keys) => onItemSelectAll(keys, 'replace'),
            }}
            onRow={(row) =>
              isDisabled(row)
                ? { style: { color: token.colorTextDisabled, cursor: 'not-allowed' } }
                : { onClick: () => onItemSelect(row.key, !selectedKeys.includes(row.key)) }
            }
          />
        );
      }}
    </Transfer>
  );
}

const TablePagingTransfer = memo<TablePagingTransferProps>((props) => {
  const model = useTablePagingTransfer(props);
  return <TablePagingTransferView {...model} />;
});
TablePagingTransfer.displayName = 'TablePagingTransfer';

export default TablePagingTransfer;
