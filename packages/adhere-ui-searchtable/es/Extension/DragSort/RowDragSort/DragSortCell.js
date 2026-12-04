"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
/**
 * DragSortCell
 * @description 单元格编辑
 */
var DragSortCell = function /*props*/
() {
  // const { column } = props;
  // /**
  //  * defaultConfig
  //  * @description 缺省的单元格配置
  //  */
  // const defaultConfig = {};
  //
  // /**
  //  * rowDragSortConfig
  //  * @description 实际的单元格配置
  //  */
  // const rowDragSortConfig: ColumnRowDragSortConfig = useMemo(
  //   () => ({ ...defaultConfig, ...(column?.$rowDragSort ?? {}) }),
  //   [column, column?.dataIndex],
  // );
  //
  // const context = useContext<{
  //   context: SearchTable;
  // } | null>(SearchTableContext);
  return function (tdREL) {
    return tdREL;
  };
};
exports.default = DragSortCell;