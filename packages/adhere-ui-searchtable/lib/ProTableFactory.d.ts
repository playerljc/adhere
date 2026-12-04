import { type DropdownProps } from 'antd';
import type { ReactNode } from 'react';
import React from 'react';
import type { LayoutType, TableGridLayoutProps } from '@baifendian/adhere-ui-tablegridlayout/lib/types';
import type { ColumnTypeExt } from './types';
declare const _default: (SuperClass: any, searchAndPaginationParamsMemo: any) => {
    new (props: any): {
        [x: string]: any;
        componentDidMount(): void;
        componentWillUnmount(): void;
        /**
         * clearSearch
         * @description 重置前先取消所有 pending 的实时查询 debounced 调用，防止重置后再次触发查询
         */
        clearSearch(): Promise<void>;
        /**
         * _isInputType
         * @description 判断是否是文本输入型控件（需要 debounce 实时查询，支持 onPressEnter）
         */
        _isInputType(type: string): boolean;
        /**
         * _getRealtimeSearchDebounced
         * @description 获取（或懒创建）指定字段的 debounced search 函数，按 dataIndex + ms 缓存
         */
        _getRealtimeSearchDebounced(dataIndex: string, ms?: number): () => void;
        /**
         * onSubTableChange
         * @param pagination
         * @param filters
         * @param sorter
         */
        onSubTableChange(pagination: any, filters: any, sorter: any): void;
        /**
         * onSearchPanelCollapseBefore
         * @description 查询面板Collapse之前
         */
        onSearchPanelCollapseBefore(): void;
        /**
         * unMountSearchAndPaginationParamsDeal
         * @description - 卸载的时候处理查询和分页参数的缓存
         */
        unMountSearchAndPaginationParamsDeal(): void;
        /**
         * isUseMemo
         * @description 是否开启了缓存
         * @return {boolean}
         */
        isUseMemo(): any;
        /**
         * initSearchAndPaginationParams
         * @description - 初始化组件的查询和分页参数
         * @param queryReduce 查询参数的处理
         */
        initSearchAndPaginationParams(queryReduce?: (key: string, v: any) => any): any;
        /**
         * hasAdvancedSearchPanel
         * @description 是否开启高级搜索
         * @returns {boolean}
         */
        hasAdvancedSearch(): boolean;
        /**
         * hasNumberColumnFixed
         * @description 序号列是否固定：数据不为空时固定，数据为空时不固定
         * @returns {boolean}
         */
        hasNumberColumnFixed(): boolean;
        /**
         * hasOptionColumnFixed
         * @description 操作列是否固定
         * @returns {boolean}
         */
        hasOptionColumnFixed(): boolean;
        /**
         * getPathName
         * @description 优先使用路由监听所在的 history 获取缓存路径，缺少路由路径时从地址栏解析。
         */
        getPathName(): string;
        /**
         * getSearch
         * @description 不同路由模式下获取search的方法
         */
        getSearch(): string;
        /**
         * getParams
         * @description 根据列设置返回查询参数
         * @default params
         */
        getParams(): {};
        /**
         * getDateState
         * @description 获取时间查询字段，将默认值修改为null或dayjs对象
         * @param state
         * @return {{}}
         */
        getDateState(state: any): {};
        /**
         * getDataKey
         * @description - 获取数据的key
         * @protected
         */
        getDataKey(): string;
        /**
         * getTotalKey
         * @description - 获取total的key
         * @protected
         */
        getTotalKey(): string;
        /**
         * getLimit
         * @return {number}
         */
        getLimit(): number;
        /**
         * getFetchDateParams
         * @description 获取列表接口查询参数
         */
        getFetchDateParams(): {};
        /**
         * getSearchFieldCollectorOptions
         * @description 获取查询项收集上下文
         */
        getSearchFieldCollectorOptions(): {
            columns: any;
            assignSearchConfig: (searchConfig: any, column: any) => any;
            hasAuthority: any;
        };
        /**
         * validateSearchFields
         * @description 校验所有可见查询项；遇到第一个错误即阻断并 notification 提示
         */
        validateSearchFields(): Promise<boolean>;
        /**
         * onSearch
         * @description 查询前先执行校验，失败则阻断
         */
        onSearch(): Promise<any>;
        /**
         * getColumns
         * @param columns
         * @return {*}
         */
        getColumns(columns: any): any;
        /**
         * getTableColumns
         * @returns {*}
         */
        getTableColumns(): any;
        /**
         * getTableColumnSearchHeaderIcon
         * @description 获取列头查询图标
         * @param {ColumnTypeExt} column
         * @return JSX.Element
         */
        getTableColumnSearchHeaderIcon(column: ColumnTypeExt): React.JSX.Element;
        /**
         * getOptionsColumnDataIndex
         * @description 操作列的索引名
         * @returns {string}
         */
        getOptionsColumnDataIndex(): string;
        /**
         * getLinkColumnDataIndex
         * @description 可以跳转列的索引
         * @returns {string}
         */
        getLinkColumnDataIndex(): string;
        /**
         * getPagination
         * @return {{showTotal: (function(*): string)}}
         */
        getPagination(): any;
        /**
         * getGridSearchFormColgroup
         */
        getGridSearchFormColgroup(): {
            columnCount: number;
            colgroup: (string | undefined)[];
        };
        /**
         * getGridSearchFormRowCount
         */
        getGridSearchFormRowCount(): number;
        /**
         * getGridSearchFormProps
         */
        getGridSearchFormProps(): {
            rowCount: number;
        };
        /**
         * getGridSearchFormGroupParams
         */
        getGridSearchFormGroupParams(): {}[];
        /**
         * getGridSearchFormProps
         * @description 是否显示 label后面的 ":"
         * @param $search
         */
        getSearchLabelSymbol($search: any): React.JSX.Element | null;
        /**
         * getGridSearchFormGroupDataByColumnConfig
         * @description 通过列设置获取gridSearchFormGroup的Data数据
         * @return Array
         */
        getGridSearchFormGroupDataByColumnConfig(tableGridLayoutProps?: Omit<TableGridLayoutProps, "data" | "layout"> & {
            layout: LayoutType | "prefix";
        }): {
            key: number;
            sort?: number;
            label: ReactNode;
            value: ReactNode | null;
        }[];
        /**
         * assignSearchConfig
         * @description assign searchConfig
         * @param searchConfig
         * @param column
         */
        assignSearchConfig(searchConfig: any, column: any): any;
        /**
         * renderSearchBarCollapseControl
         */
        renderSearchBarCollapseControl(): any;
        /**
         * renderSearchForm
         * 渲染Table查询的表单
         * @override
         */
        renderSearchForm(): React.JSX.Element | null;
        /**
         * renderSearchFormToolBarItems
         * @description 渲染查询表单的工具栏项
         * @return {ReactNode []}
         * @param _defaultItems
         */
        renderSearchFormToolBarItems(_defaultItems: any): any[];
        /**
         * renderSearchFormToolBarDefaultPanel
         * @description 渲染查询表单工具栏缺省面板
         * @return {ReactNode}
         */
        renderSearchFormToolBarDefaultPanel(): React.JSX.Element | null;
        /***
         * renderSearchFooterItems
         * @param _defaultItems
         * @return {*}
         */
        renderSearchFooterItems(_defaultItems: any): any;
        /**
         * getSearchFooterItemsEllipsisCount
         * @description 获取SearchFooterItems省略的个数
         * @return {Number}
         */
        getSearchFooterItemsEllipsisCount(): number;
        /**
         * isSearchFooterItemEllipsesShowOnlyOneAfterCollapsing
         * @description 是否折叠后只显示一个操作按钮
         * @return {boolean}
         */
        isSearchFooterItemEllipsesShowOnlyOneAfterCollapsing(): boolean;
        /**
         * renderSearchFooterItemsMore
         * @description 渲染renderSearchFooterItems的more
         */
        renderSearchFooterItemsMore(): React.JSX.Element;
        getSearchFooterItemsMore(): DropdownProps;
        /**
         * renderSearchFooterItemsImpl
         * @param defaultItems
         * @return {*}
         */
        renderSearchFooterItemsImpl(defaultItems: any): any;
        /**
         * renderGridSearchFormGroupDataItem
         * @description 渲染GridSearchForm的查询项
         * @param type
         * @param searchConfig
         * @param column
         * @param dataIndex
         * @param layout
         * @param currentTitle
         */
        renderGridSearchFormGroupDataItem(type: any, { searchConfig, column, dataIndex, layout, currentTitle }: {
            searchConfig: any;
            column: any;
            dataIndex: any;
            layout: any;
            currentTitle: any;
        }): ReactNode;
        /**
         * renderGridSearchFormGroup
         * @param group - TableGridLayout的分组数据
         * @param props - TableGridLayout配置
         * @param advancedSearchConfig - 高级搜索条件
         * @return {JSX.Element}
         */
        renderGridSearchFormGroup(group: any, props: any, advancedSearchConfig: any): React.JSX.Element;
        renderAdvancedSearchPanel(params: any): null;
        /**
         * renderOptionColumn
         * @description 渲染配置列
         * @param defaultItems
         * @param params
         * @return {*}
         */
        renderOptionColumn(defaultItems: any, params: any): any;
    };
    [x: string]: any;
    displayName: string;
};
export default _default;
