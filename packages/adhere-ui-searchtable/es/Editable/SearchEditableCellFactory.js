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
// import type { FormInstance } from 'antd/es/form';
var dayjs_1 = __importDefault(require("dayjs"));
var adhere_util_emitter_1 = __importDefault(require("@baifendian/adhere-util-emitter"));
var Constant_1 = require("../Constant");
function default_1(SuperClass) {
  return /** @class */function (_super) {
    __extends(class_1, _super);
    function class_1(props) {
      var _this = _super.call(this, props) || this;
      /**
       * valueToFormItemValueMap
       * @description 值和表单控件值之间的转换，现在只涉及到时间控件
       */
      _this.valueToFormItemValueMap = new Map([['rangePicker', function (_a) {
        var record = _a.record,
          dataIndex = _a.dataIndex;
        var value = record === null || record === void 0 ? void 0 : record[dataIndex];
        return Array.isArray(value) && value.length === 2 ? [(0, dayjs_1.default)(value[0]), (0, dayjs_1.default)(value[1])] : [(0, dayjs_1.default)(), (0, dayjs_1.default)()];
      }], ['datePicker', function (_a) {
        var record = _a.record,
          dataIndex = _a.dataIndex;
        var value = record === null || record === void 0 ? void 0 : record[dataIndex];
        return (0, dayjs_1.default)(value);
      }], ['timePicker', function (_a) {
        var record = _a.record,
          dataIndex = _a.dataIndex;
        var value = record === null || record === void 0 ? void 0 : record[dataIndex];
        return (0, dayjs_1.default)(value);
      }]]);
      _this.state = __assign(__assign({}, _this.state), {
        activeValue: ''
      });
      _this.cellConfigReducers = __spreadArray(__spreadArray([], _this.cellConfigReducers, true), [_this.cellEditableReducer], false);
      return _this;
    }
    /**
     * onTableRowComponentReducers
     * @param columns
     */
    class_1.prototype.onTableRowComponentReducers = function (columns) {
      var existsEditable = columns.some(function (column) {
        var _a;
        return '$editable' in column && ((_a = column.$editable) === null || _a === void 0 ? void 0 : _a.editable);
      });
      if (existsEditable) {
        return __spreadArray(__spreadArray([], this.tableRowComponentReducers, true), ['useEditableRow'], false);
      }
      return this.tableRowComponentReducers;
    };
    /**
     * onTableCellComponentReducers
     * @param columns
     */
    class_1.prototype.onTableCellComponentReducers = function (columns) {
      var existsEditor = columns.some(function (column) {
        var _a;
        return '$editable' in column && ((_a = column.$editable) === null || _a === void 0 ? void 0 : _a.editable);
      });
      if (existsEditor) {
        return __spreadArray(__spreadArray([], this.tableCellComponentReducers, true), ['useEditableCell'], false);
      }
      return this.tableCellComponentReducers;
    };
    class_1.prototype.onEditorRow = function (params) {
      return {
        editable: false
      };
    };
    // /**
    //  * 外部激活指定单元格进入编辑态
    //  */
    // setActiveEditorCell(rowId: any, dataIndex: string): Promise<void> {
    //   return new Promise((resolve) => {
    //     // @ts-ignore
    //     this.setState(
    //       {
    //         editorCell: rowId && dataIndex ? { rowId, dataIndex } : null,
    //       },
    //       () => resolve(),
    //     );
    //   });
    // }
    //
    // /**
    //  * 外部取消激活单元格
    //  */
    // clearActiveEditorCell(): Promise<void> {
    //   return new Promise((resolve) => {
    //     // @ts-ignore
    //     this.setState(
    //       {
    //         editorCell: null,
    //       },
    //       () => resolve(),
    //     );
    //   });
    // }
    //
    // /**
    //  * 外部校验当前激活单元格（复用该行的 form，只校验该字段）
    //  */
    // validateActiveEditorCell(
    //   opt?: Parameters<FormInstance['validateFields']>[0],
    // ): Promise<any> | undefined {
    //   // @ts-ignore
    //   const editorCell = this.state?.editorCell as { rowId: any; dataIndex: string } | null;
    //   if (!editorCell) return undefined;
    //
    //   // SearchTable.tsx 上提供的工具方法
    //   // @ts-ignore
    //   const rowIndex = this.getRowIndexById?.(editorCell.rowId);
    //   if (typeof rowIndex !== 'number' || rowIndex < 0) return undefined;
    //
    //   // @ts-ignore
    //   const form = this.editableRowForms?.get?.(rowIndex);
    //   return form?.validateFields?.([editorCell.dataIndex], opt);
    // }
    //
    // /**
    //  * onEditorCell
    //  * @description 每次渲染 cell 时动态修改列的 $editable 配置
    //  */
    // onEditorCell(params: { rowIndex: number; editorConfig: ColumnEditableConfig; record: any }) {
    //   const { editorConfig, record } = params;
    //   if (!editorConfig) return;
    //
    //   editorConfig.useTrigger = false;
    //
    //   // @ts-ignore
    //   const editorCell = this.state?.editorCell as { rowId: any; dataIndex: string } | null;
    //   const rowKey = this.getRowKey();
    //   const recordId = record?.[rowKey];
    //   const dataIndex = editorConfig.dataIndex as string;
    //
    //   if (editorCell && editorCell.rowId === recordId && editorCell.dataIndex === dataIndex) {
    //     editorConfig.defaultStatus = 'edit';
    //   } else {
    //     editorConfig.defaultStatus = 'view';
    //   }
    // }
    /**
     * cellEditableReducer
     * @description 可编辑单元格的onCell处理
     * @param params
     */
    class_1.prototype.cellEditableReducer = function (params) {
      var _a;
      var rowIndex = params.rowIndex,
        column = params.column,
        record = params.record;
      // 如果设置了$editable则调用onEditorCell方法对每个cell进行props注入
      if ('$editable' in column && ((_a = column.$editable) === null || _a === void 0 ? void 0 : _a.editable) && this.onEditorCell) {
        this.onEditorCell({
          rowIndex: rowIndex,
          editorConfig: column.$editable,
          record: __assign({}, record)
        });
        return column;
      }
      return column;
    };
    /**
     * valueToFormItemValue
     * @description 值和表单值的转换
     */
    class_1.prototype.valueToFormItemValue = function (_a) {
      var type = _a.type,
        record = _a.record,
        dataIndex = _a.dataIndex;
      var item = this.valueToFormItemValueMap.get(type);
      return item ? item === null || item === void 0 ? void 0 : item({
        record: record,
        dataIndex: dataIndex
      }) : record === null || record === void 0 ? void 0 : record[dataIndex];
    };
    /**
     * setActiveValue
     * @param activeValue
     */
    class_1.prototype.setActiveValue = function (activeValue) {
      var _this = this;
      return new Promise(function (resolve) {
        _this.setState({
          activeValue: activeValue
        }, function () {
          return resolve();
        });
      });
    };
    /**
     * getActiveValue
     */
    class_1.prototype.getActiveValue = function () {
      return this.state.activeValue;
    };
    /**
     * setActiveCells
     * @description cells激活
     * @param params
     */
    class_1.prototype.setActiveCells = function (params) {
      adhere_util_emitter_1.default.trigger(Constant_1.CELL_ACTIVE, params);
      return new Promise(function (resolve) {
        setTimeout(function () {
          resolve();
        }, 500);
      });
    };
    /**
     * validateActiveCells
     * @description 校验指定的单元格
     * @param {{ rowId: string; dataIndex: string }[]} params
     * @return Promise<any> | undefined
     */
    class_1.prototype.validateActiveCells = function (params) {
      var _this = this;
      if (!params) return undefined;
      if (params.length <= 0) return undefined;
      var map = new Map();
      map = params.reduce(function (_map, _a) {
        var rowId = _a.rowId,
          dataIndex = _a.dataIndex;
        var value = _map.get(rowId);
        if (!value) {
          value = [];
          _map.set(rowId, value);
        }
        value.push(dataIndex);
        return _map;
      }, map);
      var rowInfoList = Array.from(map.keys()).map(function (rowId) {
        return {
          rowId: rowId,
          rowIndex: _this.getRowIndexById(rowId)
        };
      });
      // 一行一个form的校验
      return Promise.all(rowInfoList.map(function (_a) {
        var _b, _c, _d, _e;
        var rowIndex = _a.rowIndex,
          rowId = _a.rowId;
        return (_e = (_d = (_c = (_b = _this === null || _this === void 0 ? void 0 : _this.editableRowForms) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, rowIndex)) === null || _d === void 0 ? void 0 : _d.validateFields) === null || _e === void 0 ? void 0 : _e.call(_d, map.get(rowId));
      }));
    };
    return class_1;
  }(SuperClass);
}