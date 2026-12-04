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
var classnames_1 = __importDefault(require("classnames"));
var react_1 = __importStar(require("react"));
var SearchTable_1 = require("../../SearchTable");
var DragSortRow_1 = __importDefault(require("../DragSort/RowDragSort/DragSortRow"));
var EditableRow_1 = __importDefault(require("../EditableCell/EditableRow"));
var EditableTableRow_1 = __importDefault(require("../EditableCell/EditableTableRow"));
/**
 * TableRow
 * @description 表格行组件（virtual 模式必须透传 ref 到 tr）
 */
var TableRow = (0, react_1.forwardRef)(function (_a, ref) {
  var _b, _c, _d;
  var _e = _a.record,
    record = _e === void 0 ? {} : _e,
    rowIndex = _a.rowIndex,
    _f = _a.columns,
    columns = _f === void 0 ? [] : _f,
    rowKey = _a.rowKey,
    rowConfig = _a.rowConfig,
    restProps = __rest(_a, ["record", "rowIndex", "columns", "rowKey", "rowConfig"]);
  // 上下文
  var context = (0, react_1.useContext)(SearchTable_1.SearchTableContext);
  var selectedRowKeys = (context === null || context === void 0 ? void 0 : context.context.state).selectedRowKeys;
  // 表格是否使用CheckedStrategy模式
  var isUseCheckedStrategy = context === null || context === void 0 ? void 0 : context.context.isUseCheckedStrategy();
  var recordPrimaryValue = record[rowKey];
  // 默认的row组件是一个tr
  var trREL = react_1.default.createElement("tr", __assign({}, restProps !== null && restProps !== void 0 ? restProps : {}, {
    ref: ref,
    className: (0, classnames_1.default)(restProps.className,
    // 如果使用CheckedStrategy模式选中后需要加入'ant-table-row-selected'样式
    {
      'ant-table-row-selected': isUseCheckedStrategy && selectedRowKeys.includes(recordPrimaryValue)
    })
  }));
  var reducerArgv = {
    rowIndex: rowIndex,
    record: record,
    rowKey: rowKey,
    columns: columns,
    rowConfig: rowConfig
  };
  var EditableRow = (0, EditableRow_1.default)(__assign({}, reducerArgv));
  var EditableTableRow = (0, EditableTableRow_1.default)(__assign({}, reducerArgv));
  var RowDragSortRow = (0, DragSortRow_1.default)(__assign({}, reducerArgv));
  var map = new Map([['useEditableRow', EditableRow], ['useEditableTableRow', EditableTableRow], ['useRowDragSortRow', RowDragSortRow]]);
  // 所有的reducer都去装饰tr，最终返回装饰后的tr
  return (_d = (_c = (_b = context === null || context === void 0 ? void 0 : context.context) === null || _b === void 0 ? void 0 : _b.getTableRowComponentReducers()) === null || _c === void 0 ? void 0 : _c.reduce) === null || _d === void 0 ? void 0 : _d.call(_c, function (pre, hookName) {
    var _a;
    pre.value = (_a = map.get(hookName)) === null || _a === void 0 ? void 0 : _a(pre.value);
    return pre;
  }, {
    value: trREL
  }).value;
});
TableRow.displayName = 'TableRow';
exports.default = TableRow;