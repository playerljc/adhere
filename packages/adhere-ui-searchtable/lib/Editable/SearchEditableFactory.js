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
var __spreadArray = void 0 && (void 0).__spreadArray || function (to, from, pack) {
  if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
    if (ar || !(i in from)) {
      if (!ar) ar = Array.prototype.slice.call(from, 0, i);
      ar[i] = from[i];
    }
  }
  return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = default_1;
var antd_1 = require("antd");
var react_1 = __importStar(require("react"));
var SearchTable_1 = require("../SearchTable");
var Util_1 = require("../Util");
function default_1(SuperClass) {
  return /** @class */function (_super) {
    __extends(class_1, _super);
    function class_1(props) {
      var _this = _super.call(this, props) || this;
      _this.formRef = (0, react_1.createRef)();
      _this.state = __assign(__assign({}, _this.state), {
        isTableEditor: false
      });
      _this.rowConfigReducers = __spreadArray(__spreadArray([], _this.rowConfigReducers, true), [_this.rowEditableReducer], false);
      return _this;
    }
    class_1.prototype.onTableRowComponentReducers = function (columns) {
      var existsEditor = columns.some(function (column) {
        var _a;
        return '$editable' in column && ((_a = column.$editable) === null || _a === void 0 ? void 0 : _a.editable);
      });
      if (existsEditor) {
        return __spreadArray(__spreadArray([], this.tableRowComponentReducers, true), ['useEditableTableRow'], false);
      }
      return this.tableRowComponentReducers;
    };
    class_1.prototype.onTableCellComponentReducers = function (columns) {
      var existsEditor = columns.some(function (column) {
        var _a;
        return '$editable' in column && ((_a = column.$editable) === null || _a === void 0 ? void 0 : _a.editable);
      });
      if (existsEditor) {
        return __spreadArray(__spreadArray([], this.tableCellComponentReducers, true), ['useEditableTableCell'], false);
      }
      return this.tableCellComponentReducers;
    };
    /**
     * rowEditableReducer
     * @description 可编辑row的处理
     * @param params
     */
    class_1.prototype.rowEditableReducer = function (params) {
      var rowConfig = params.rowConfig,
        rowIndex = params.rowIndex,
        columns = params.columns,
        record = params.record;
      if (this.onEditorRow) {
        rowConfig.$editable = this.onEditorRow({
          rowIndex: rowIndex,
          record: record,
          columns: columns
        });
      }
      return rowConfig;
    };
    /**
     * onEditorRow
     * @param params
     */
    class_1.prototype.onEditorRow = function (params) {
      return {
        editable: true
      };
    };
    /**
     * onEditorCell
     * @param record
     * @param editorConfig
     */
    class_1.prototype.onEditorCell = function (_a) {
      var record = _a.record,
        editorConfig = _a.editorConfig;
      if (editorConfig) {
        editorConfig.useTrigger = false;
        if (this.state.isTableEditor) {
          editorConfig.defaultStatus = 'edit';
        }
      }
    };
    /**
     * onExpandedRowsChange
     * @param expandedRows
     */
    class_1.prototype.onExpandedRowsChange = function (expandedRows) {
      var _this = this;
      return _super.prototype.onExpandedRowsChange.call(this, expandedRows).then(function () {
        if (_this.state.isTableEditor) {
          _this.setFieldValues(_this.getData());
        }
      });
    };
    /**
     * setFieldValues
     */
    class_1.prototype.setFieldValues = function (dataSource) {
      var _this = this;
      var _a, _b, _c, _d, _e, _f;
      // const dataSource = this.getData();
      var columns = this.getTableColumns();
      var fields = [];
      var createFields = function (_record) {
        var _a;
        return (columns || []).reduce(function (_r, _a) {
          var dataIndex = _a.dataIndex,
            $editable = _a.$editable;
          if (dataIndex in _record && $editable && 'type' in $editable) {
            _r[dataIndex] = _this.valueToFormItemValue({
              type: $editable.type,
              record: _record,
              dataIndex: dataIndex
            });
          }
          return _r;
        }, (_a = {}, _a[_this.getRowKey()] = _record[_this.getRowKey()], _a));
      };
      var expandedRowKeys = this.state.expandedRowKeys;
      var rowKey = this.getRowKey();
      if (!!expandedRowKeys.length) {
        var displayEls = (_c = (_b = (_a = this.tableWrapRef) === null || _a === void 0 ? void 0 : _a.current) === null || _b === void 0 ? void 0 : _b.querySelectorAll) === null || _c === void 0 ? void 0 : _c.call(_b, '.ant-table-wrapper tr[data-row-key]');
        fields = Array.from(displayEls).map(function (el) {
          var id = el.dataset['rowKey'];
          var _record = (0, Util_1.findRecord)(dataSource, rowKey, id);
          return createFields(_record);
        });
      } else {
        fields = dataSource.map(function (_record) {
          return createFields(_record);
        });
      }
      (_f = (_e = (_d = this.formRef) === null || _d === void 0 ? void 0 : _d.current) === null || _e === void 0 ? void 0 : _e.setFieldValue) === null || _f === void 0 ? void 0 : _f.call(_e, 'dataSource', fields);
    };
    /**
     * fetchData
     */
    class_1.prototype.fetchData = function () {
      var _this = this;
      return _super.prototype.fetchData.call(this).then(function (res) {
        _this.setFieldValues(res.data[_this.getDataKey()]);
        _this.setState({
          isTableEditor: false
        });
        return res;
      });
    };
    /**
     * render
     * @protected
     */
    class_1.prototype.render = function () {
      var _this = this;
      return react_1.default.createElement("div", {
        className: "".concat(SearchTable_1.selectorPrefix, "-wrap")
      }, react_1.default.createElement(antd_1.Form
      // @ts-ignore
      , {
        // @ts-ignore
        ref: this.formRef,
        className: "".concat(SearchTable_1.selectorPrefix, "-form"),
        component: false
      }, react_1.default.createElement(antd_1.Form.List, {
        name: "dataSource"
      }, function (fields, operation, meta) {
        var _a;
        return react_1.default.createElement(SearchTable_1.SearchTableContext.Provider, {
          value: {
            // @ts-ignore
            context: _this,
            editable: {
              tableEditable: {
                // @ts-ignore
                form: (_a = _this.formRef) === null || _a === void 0 ? void 0 : _a.current,
                formList: {
                  fields: fields,
                  operation: operation,
                  meta: meta
                }
              }
            }
          }
        }, _this.renderChildren());
      })));
    };
    return class_1;
  }(SuperClass);
}