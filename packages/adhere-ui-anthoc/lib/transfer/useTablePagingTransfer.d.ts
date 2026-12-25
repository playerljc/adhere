import type { TransferItem } from 'antd/es/transfer';
import type { Key } from 'react';
import type { TablePagingTransferProps, TableTransferProps } from '../types';
type Row = TransferItem & {
    key: Key;
};
export default function useTablePagingTransfer(props: TablePagingTransferProps, maxCount?: number): {
    transferProps: TableTransferProps;
    records: Map<Key, Row>;
    pageRows: Row[];
    dataSource: Row[];
    targets: Set<Key>;
    targetKeys: Key[];
    selected: Key[];
    atCapacity: boolean;
    change: (v: import("react").SetStateAction<Key[]>, ...args: any[]) => void;
    select: (sourceKeys: Key[], targetChecks: Key[]) => void;
    keyword: string;
    loading: boolean;
    retry: (() => void) | undefined;
    search: (text: string) => void;
    pagination: {
        current: number;
        pageSize: number;
        total: number;
        onChange: (next: number, size: number) => void;
    };
};
export {};
