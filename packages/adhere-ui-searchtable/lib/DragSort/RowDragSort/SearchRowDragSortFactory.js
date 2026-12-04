"use strict";

var __extends = void 0 && (void 0).__extends || function () {
  var extendStatics = function (d, b) {
    extendStatics = Object.setPrototypeOf || {
      __proto__: []
    } instanceof Array && function (d, b) {
      d.__proto__ = b;
    } || function (d, b) {
      for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p];
    };
    return extendStatics(d, b);
  };
  return function (d, b) {
    if (typeof b !== "function" && b !== null) throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
    extendStatics(d, b);
    function __() {
      this.constructor = d;
    }
    d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
  };
}();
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
var __spreadArray = void 0 && (void 0).__spreadArray || function (to, from, pack) {
  if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
    if (ar || !(i in from)) {
      if (!ar) ar = Array.prototype.slice.call(from, 0, i);
      ar[i] = from[i];
    }
  }
  return to.concat(ar || Array.prototype.slice.call(from));
};
var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = default_1;
var react_1 = __importDefault(require("react"));
var react_dnd_1 = require("react-dnd");
var react_dnd_html5_backend_1 = require("react-dnd-html5-backend");
var DragSortRow_1 = require("../../Extension/DragSort/RowDragSort/DragSortRow");
function default_1(SuperClass) {
  return /** @class */function (_super) {
    __extends(class_1, _super);
    function class_1(props) {
      var _this = _super.call(this, props) || this;
      _this.rowConfigReducers = __spreadArray(__spreadArray([], _this.rowConfigReducers, true), [_this.rowDragSortReducer], false);
      _this.cellConfigReducers = __spreadArray(__spreadArray([], _this.cellConfigReducers, true), [_this.cellDragSortReducer], false);
      return _this;
    }
    /**
     * onTableRowComponentReducers
     * @param columns
     */
    class_1.prototype.onTableRowComponentReducers = function (columns) {
      return __spreadArray(__spreadArray([], this.tableRowComponentReducers, true), ['useRowDragSortRow'], false);
    };
    /**
     * onTableCellComponentReducers
     * @param columns
     */
    class_1.prototype.onTableCellComponentReducers = function (columns) {
      return __spreadArray(__spreadArray([], this.tableCellComponentReducers, true), ['useRowDragSortCell'], false);
    };
    /**
     * rowDragSortReducer
     * @param params
     */
    class_1.prototype.rowDragSortReducer = function (params) {
      var rowConfig = params.rowConfig,
        rowIndex = params.rowIndex,
        columns = params.columns,
        record = params.record;
      rowConfig.$rowDragSort = this.onDragSortRow({
        rowIndex: rowIndex,
        record: __assign({}, record),
        columns: columns
      });
      return rowConfig;
    };
    /**
     * cellDragSortReducer
     * @param params
     */
    class_1.prototype.cellDragSortReducer = function (params) {
      var rowIndex = params.rowIndex,
        column = params.column,
        record = params.record,
        columns = params.columns;
      column.$rowDragSort = this.onDragSortCell({
        rowIndex: rowIndex,
        record: __assign({}, record),
        columns: columns
      });
      return column;
    };
    /**
     * getDragSortType
     * @description 表级别的拖拽模式（swap | sort）。子类整表覆写此方法即可切换全表的拖拽行为。
     * 行级 RowDragSortConfig.dragSortType 优先级高于此方法。
     */
    class_1.prototype.getDragSortType = function () {
      return 'sort';
    };
    /**
     * onDragSortRow
     * @param params
     */
    class_1.prototype.onDragSortRow = function (params) {
      return {};
    };
    /**
     * onDragSortCell
     * @param params
     */
    class_1.prototype.onDragSortCell = function (params) {
      return {};
    };
    class_1.prototype.render = function () {
      return react_1.default.createElement(react_dnd_1.DndProvider, {
        backend: react_dnd_html5_backend_1.HTML5Backend
      }, react_1.default.createElement(DragSortRow_1.DragGlobalEffect, null), _super.prototype.render.call(this));
    };
    return class_1;
  }(SuperClass);
}