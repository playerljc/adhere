import React from 'react';
import type { TablePagingTransferProps } from '../types';
import useTablePagingTransfer from './useTablePagingTransfer';
export declare function TablePagingTransferView({ transferProps, pageRows, dataSource, targets, targetKeys, selected, atCapacity, select, change, pagination, loading, retry, search, }: ReturnType<typeof useTablePagingTransfer>): React.JSX.Element;
declare const TablePagingTransfer: React.NamedExoticComponent<TablePagingTransferProps>;
export default TablePagingTransfer;
