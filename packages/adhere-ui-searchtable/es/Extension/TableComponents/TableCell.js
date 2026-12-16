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
var __createBinding = void 0 && (void 0).__createBinding || (Object.create ? function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  var desc = Object.getOwnPropertyDescriptor(m, k);
  if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
    desc = {
      enumerable: true,
      get: function () {
        return m[k];
      }
    };
  }
  Object.defineProperty(o, k2, desc);
} : function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  o[k2] = m[k];
});
var __setModuleDefault = void 0 && (void 0).__setModuleDefault || (Object.create ? function (o, v) {
  Object.defineProperty(o, "default", {
    enumerable: true,
    value: v
  });
} : function (o, v) {
  o["default"] = v;
});
var __importStar = void 0 && (void 0).__importStar || function () {
  var ownKeys = function (o) {
    ownKeys = Object.getOwnPropertyNames || function (o) {
      var ar = [];
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
      return ar;
    };
    return ownKeys(o);
  };
  return function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
    __setModuleDefault(result, mod);
    return result;
  };
}();
var __rest = void 0 && (void 0).__rest || function (s, e) {
  var t = {};
  for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0) t[p] = s[p];
  if (s != null && typeof Object.getOwnPropertySymbols === "function") for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
    if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i])) t[p[i]] = s[p[i]];
  }
  return t;
};
var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var react_1 = __importStar(require("react"));
var SearchTable_1 = require("../../SearchTable");
var DragSortCell_1 = __importDefault(require("../DragSort/RowDragSort/DragSortCell"));
var EditableCell_1 = __importDefault(require("../EditableCell/EditableCell"));
var EditableTableCell_1 = __importDefault(require("../EditableCell/EditableTableCell"));
/**
 * TableCell
 * @description 表格列组件（virtual 模式必须透传 ref 到 td）
 * @param {TableCellComponentProps} props
 */
var TableCell = (0, react_1.forwardRef)(function (props, ref) {
  var _a, _b, _c;
  var record = props.record,
    column = props.column,
    rowIndex = props.rowIndex,
    columns = props.columns,
    restProps = __rest(props, ["record", "column", "rowIndex", "columns"]);
  // 上下文
  var context = (0, react_1.useContext)(SearchTable_1.SearchTableContext);
  var styleList = (0, react_1.useMemo)(function () {
    var _a, _b;
    if (column && 'align' in column) {
      return __assign(__assign({}, (_a = restProps.style) !== null && _a !== void 0 ? _a : {}), {
        textAlign: column.align
      });
    }
    return (_b = restProps === null || restProps === void 0 ? void 0 : restProps.style) !== null && _b !== void 0 ? _b : {};
  }, [restProps]);
  // 默认的row组件是一个td
  // ant-table-cell-with-append 这个是treeData的样式
  var tdREL = react_1.default.createElement("td", __assign({}, restProps !== null && restProps !== void 0 ? restProps : {}, {
    ref: ref,
    style: styleList
  }), restProps === null || restProps === void 0 ? void 0 : restProps.children);
  var reducerArgv = __assign({
    record: record,
    column: column,
    rowIndex: rowIndex,
    columns: columns
  }, restProps);
  var EditableCell = (0, EditableCell_1.default)(__assign({}, reducerArgv));
  var EditableTableCell = (0, EditableTableCell_1.default)(__assign({}, reducerArgv));
  var RowDragSortCell = (0, DragSortCell_1.default)(__assign({}, reducerArgv));
  var map = new Map([['useEditableCell', EditableCell], ['useEditableTableCell', EditableTableCell], ['useRowDragSortCell', RowDragSortCell]]);
  // 所有的reducer都去装饰td，最终返回装饰后的td
  return (_c = (_b = (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.getTableCellComponentReducers()) === null || _b === void 0 ? void 0 : _b.reduce) === null || _c === void 0 ? void 0 : _c.call(_b, function (pre, hookName) {
    var _a;
    pre.value = (_a = map.get(hookName)) === null || _a === void 0 ? void 0 : _a(pre.value);
    return pre;
  }, {
    value: tdREL
  }).value;
});
TableCell.displayName = 'TableCell';
exports.default = TableCell;