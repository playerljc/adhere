"use strict";

var __assign = void 0 && (void 0).__assign || function () {
  __assign = Object.assign || function (t) {
    for (var s, i = 1, n = arguments.length; i < n; i++) {
      s = arguments[i];
      for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
    }
    return t;
  };
  return __assign.apply(this, arguments);
};
var __rest = void 0 && (void 0).__rest || function (s, e) {
  var t = {};
  for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0) t[p] = s[p];
  if (s != null && typeof Object.getOwnPropertySymbols === "function") for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
    if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i])) t[p[i]] = s[p[i]];
  }
  return t;
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
/**
 * parseWidthToNumber
 * @description 将列宽解析为可用于 Resizable 的 number；width: {} 等无效值返回 undefined
 */
function parseWidthToNumber(width) {
  if (typeof width === 'number' && !Number.isNaN(width) && width > 0) {
    return width;
  }
  if (typeof width === 'string') {
    var value = parseFloat(width);
    if (!Number.isNaN(value) && value > 0) {
      return value;
    }
  }
  // width: {} / null / undefined / 0 都视为无效，回退到 DOM 实测宽度
  return undefined;
}
/**
 * getRenderedColWidth
 * @description 从 colgroup 读取列的实际渲染宽度（auto / max-content 场景下 style.width 可能为空）
 */
function getRenderedColWidth(colEl) {
  var _a, _b, _c;
  if (!colEl) {
    return undefined;
  }
  var rectWidth = (_b = (_a = colEl.getBoundingClientRect) === null || _a === void 0 ? void 0 : _a.call(colEl)) === null || _b === void 0 ? void 0 : _b.width;
  if (typeof rectWidth === 'number' && rectWidth > 0) {
    return rectWidth;
  }
  var styleWidth = parseWidthToNumber((_c = colEl.style) === null || _c === void 0 ? void 0 : _c.width);
  if (styleWidth) {
    return styleWidth;
  }
  var offsetWidth = colEl.offsetWidth;
  if (typeof offsetWidth === 'number' && offsetWidth > 0) {
    return offsetWidth;
  }
  return undefined;
}
/**
 * flattenLeafColumns
 * @description 展开表头分组，得到与 colgroup 对齐的叶子列
 */
function flattenLeafColumns(columns) {
  if (columns === void 0) {
    columns = [];
  }
  return columns.reduce(function (result, column) {
    if ((column === null || column === void 0 ? void 0 : column.children) && Array.isArray(column.children)) {
      return result.concat(flattenLeafColumns(column.children));
    }
    return result.concat(column);
  }, []);
}
/**
 * getHeaderColElements
 * @description 获取表头 colgroup 中的 col 节点
 */
function getHeaderColElements(context) {
  var _a, _b, _c;
  var colEls = (_c = (_b = (_a = context === null || context === void 0 ? void 0 : context.tableWrapRef) === null || _a === void 0 ? void 0 : _a.current) === null || _b === void 0 ? void 0 : _b.querySelectorAll) === null || _c === void 0 ? void 0 : _c.call(_b, '.ant-table-header > table > colgroup > col');
  return (colEls === null || colEls === void 0 ? void 0 : colEls.length) ? Array.from(colEls) : [];
}
/**
 * getLeadingColCount
 * @description 选择列 / 序号列占用的前置 col 数量
 */
function getLeadingColCount(context) {
  var spanCount = 0;
  if (context.getRowSelection()) {
    spanCount += 1;
  }
  if (context.isShowNumber()) {
    spanCount += 1;
  }
  return spanCount;
}
/**
 * isColumnVisible
 * @description 与 getTableColumns 的显隐规则保持一致
 */
function isColumnVisible(column) {
  var _a;
  if ('$hide' in column && !!column.$hide) {
    return false;
  }
  if ('$authorized' in column) {
    return !!((_a = column === null || column === void 0 ? void 0 : column.$authorized) === null || _a === void 0 ? void 0 : _a.call(column));
  }
  return true;
}
/**
 * getVisibleLeafColumns
 * @description 取可见叶子列；这里用 getColumns，避免调用 getTableColumns 重入 resizable 处理
 */
function getVisibleLeafColumns(context) {
  var _a, _b;
  var columns = ((_b = (_a = context === null || context === void 0 ? void 0 : context.getColumns) === null || _a === void 0 ? void 0 : _a.call(context)) !== null && _b !== void 0 ? _b : []).filter(isColumnVisible);
  return flattenLeafColumns(columns);
}
/**
 * freezeColumnWidthsFromDOM
 * @description 首次拖拽前把所有叶子列当前渲染宽度写入缓存，避免只锁一列时其余列随布局重算被带偏
 */
function freezeColumnWidthsFromDOM(context, columnsWidth) {
  var colEls = getHeaderColElements(context);
  var leafColumns = getVisibleLeafColumns(context);
  var spanCount = getLeadingColCount(context);
  leafColumns.forEach(function (column, index) {
    var key = column === null || column === void 0 ? void 0 : column.key;
    if (key == null || columnsWidth.has(key)) {
      return;
    }
    var fromColumn = parseWidthToNumber(column.width);
    var fromDom = getRenderedColWidth(colEls[spanCount + index]);
    var width = fromColumn !== null && fromColumn !== void 0 ? fromColumn : fromDom;
    if (typeof width === 'number' && width > 0) {
      columnsWidth.set(key, {
        width: width,
        height: 0
      });
    }
  });
}
/**
 * handleResize
 * @description 表头列拖动的时候
 * @param context
 * @param column
 * @param columnsWidth
 * @protected
 */
function handleResize(context, column, columnsWidth) {
  return function (e, _a) {
    var size = _a.size;
    // 拖动过程中先冻结其余列宽，再写入当前列，避免邻列被表格重排带偏
    freezeColumnWidthsFromDOM(context, columnsWidth);
    columnsWidth.set(column.key, size);
    context.forceUpdate();
  };
}
/**
 * handleResizeStart
 * @description 开始拖拽时立即冻结全部叶子列宽
 */
function handleResizeStart(context, columnsWidth) {
  return function () {
    freezeColumnWidthsFromDOM(context, columnsWidth);
  };
}
/**
 * resolveResizableWidth
 * @description 解析列拖拽初始宽度：拖拽缓存 > 明确 width/minWidth > DOM 实测
 * @param {boolean} isEmpty - 当前数据源是否为空；为空时不回退到 DOM 实测宽度，
 * 否则会把"有数据时"渲染出的旧列宽（此时 DOM 还未提交本次空数据的渲染）继续用到空数据的展示上
 */
function resolveResizableWidth(_a) {
  var column = _a.column,
    columnsWidth = _a.columnsWidth,
    computedWidth = _a.computedWidth,
    isEmpty = _a.isEmpty;
  var columnSizeItem = columnsWidth.get(column.key);
  if (columnSizeItem) {
    var cached = parseWidthToNumber(columnSizeItem.width);
    if (cached) {
      return cached;
    }
  }
  var explicitWidth = parseWidthToNumber(column.width);
  if (explicitWidth) {
    return explicitWidth;
  }
  var minWidth = parseWidthToNumber(column.minWidth);
  if (minWidth) {
    return minWidth;
  }
  if (isEmpty) {
    return undefined;
  }
  return parseWidthToNumber(computedWidth);
}
exports.default = function (_a) {
  var _b, _c;
  var columnsWidth = _a.columnsWidth,
    context = _a.context,
    index = _a.index,
    column = _a.column;
  // 如果设置了列可拖动
  var colEls = getHeaderColElements(context);
  var spanCount = getLeadingColCount(context);
  // 表头分组时传入的 index 是顶层索引，需按叶子列位置对齐 colgroup
  var leafColumns = getVisibleLeafColumns(context);
  var leafIndex = leafColumns.findIndex(function (item) {
    return (item === null || item === void 0 ? void 0 : item.key) === (column === null || column === void 0 ? void 0 : column.key) || (item === null || item === void 0 ? void 0 : item.dataIndex) === (column === null || column === void 0 ? void 0 : column.dataIndex);
  });
  var colIndex = leafIndex >= 0 ? leafIndex : index;
  var colEl = colEls.length > spanCount ? colEls[spanCount + colIndex] : null;
  var computedWidth = getRenderedColWidth(colEl);
  var isEmpty = ((_c = (_b = context === null || context === void 0 ? void 0 : context.getDataSource) === null || _b === void 0 ? void 0 : _b.call(context)) !== null && _c !== void 0 ? _c : []).length === 0;
  var width = resolveResizableWidth({
    column: column,
    columnsWidth: columnsWidth,
    computedWidth: computedWidth,
    isEmpty: isEmpty
  });
  return __assign(__assign(__assign({}, column), typeof width === 'number' ? {
    width: width
  } : {}), {
    // 加入onHeaderCell
    onHeaderCell: function () {
      var _a, _b, _c;
      var findLoop = function (__columns) {
        var res;
        for (var i = 0; i < __columns.length; i++) {
          if (__columns[i].dataIndex === column.dataIndex) {
            res = __columns[i];
            break;
          } else {
            if (__columns[i].children && Array.isArray(__columns[i].children)) {
              res = findLoop(__columns[i].children);
              if (res) break;
            }
          }
        }
        return res;
      };
      var _columns = context.getTableColumns();
      var _column = (_a = findLoop(_columns)) !== null && _a !== void 0 ? _a : column;
      var onHeaderCell = _column.onHeaderCell,
        _others = __rest(_column, ["onHeaderCell"]);
      // 必须把当前解析出的数值宽传给 Resizable；
      // 若仍用 _others.width（可能是 {}），首次拖动会从 0 起算导致列宽突然变小
      var headerWidth = (_c = resolveResizableWidth({
        column: __assign(__assign({}, _others), {
          key: column.key,
          minWidth: (_b = column.minWidth) !== null && _b !== void 0 ? _b : _others.minWidth
        }),
        columnsWidth: columnsWidth,
        computedWidth: computedWidth,
        isEmpty: isEmpty
      })) !== null && _c !== void 0 ? _c : width;
      return {
        width: headerWidth,
        onResizeStart: handleResizeStart(context, columnsWidth),
        onResize: handleResize(context, _others, columnsWidth),
        column: _others
      };
    }
  });
};