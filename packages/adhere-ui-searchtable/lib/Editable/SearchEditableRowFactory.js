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
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = default_1;
function default_1(SuperClass) {
  return /** @class */function (_super) {
    __extends(class_1, _super);
    function class_1(props) {
      var _this = _super.call(this, props) || this;
      _this.state = __assign(__assign({}, _this.state), {
        editorRowIds: []
      });
      _this.rowConfigReducers = __spreadArray(__spreadArray([], _this.rowConfigReducers, true), [_this.rowEditableReducer], false);
      return _this;
    }
    /**
     * isUseExclusiveEditorRow
     * @description 是否开启互斥单行编辑策略（开启后进入编辑会退出其它编辑行）
     * @return {boolean}
     */
    class_1.prototype.isUseExclusiveEditorRow = function () {
      return false;
    };
    /**
     * rowEditableReducer
     * @description 可编辑row的处理
     * @param params
     * @return {RowConfig}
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
      var _b;
      var record = _a.record,
        editorConfig = _a.editorConfig;
      if (editorConfig) {
        editorConfig.useTrigger = false;
        if (((_b = this.state.editorRowIds) !== null && _b !== void 0 ? _b : []).includes(record[this.getRowKey()])) {
          editorConfig.defaultStatus = 'edit';
        } else {
          // editorConfig 是列级别配置对象，渲染不同 row 时会复用同一引用
          // 必须显式设置回 view，否则会导致点击一行后全表进入 edit
          editorConfig.defaultStatus = 'view';
        }
      }
    };
    /**
     * setActiveEditorRowIds
     * @description 设置当前处于编辑态的行 id 集合（整体替换）
     * @param {string[]} rowIds 行主键值列表，空数组表示无编辑行
     * @return {Promise<void>}
     */
    class_1.prototype.setActiveEditorRowIds = function (rowIds) {
      var _this = this;
      return new Promise(function (resolve) {
        // @ts-ignore
        _this.setState({
          editorRowIds: __spreadArray([], rowIds, true)
        }, function () {
          return resolve();
        });
      });
    };
    /**
     * validateActiveEditorRow
     * @description 校验指定激活编辑行对应的表单
     * @param {string} rowId 行主键值
     * @param {Parameters<FormInstance['validateFields']>[0]} opt antd Form.validateFields 的参数
     * @return {Promise<any> | undefined}
     */
    class_1.prototype.validateActiveEditorRow = function (rowId, opt) {
      var _a, _b, _c, _d;
      console.log('validateActiveEditorRow', rowId, (_a = this.state) === null || _a === void 0 ? void 0 : _a.editorRowIds);
      if (!rowId) return undefined;
      // @ts-ignore
      if (!((_c = (_b = this.state) === null || _b === void 0 ? void 0 : _b.editorRowIds) === null || _c === void 0 ? void 0 : _c.includes(rowId))) return undefined;
      var rowIndex = this.getRowIndexById(rowId);
      console.log('validateActiveEditorRow RowIndex', rowIndex);
      if (rowIndex < 0) return undefined;
      console.log('validateActiveEditorRow editableRowForms', this.editableRowForms, this.editableRowForms.get(rowIndex));
      return (_d = this.editableRowForms.get(rowIndex)) === null || _d === void 0 ? void 0 : _d.validateFields(opt);
    };
    /**
     * fetchData
     */
    class_1.prototype.fetchData = function () {
      var _this = this;
      return _super.prototype.fetchData.call(this).then(function (res) {
        _this.setState({
          editorRowIds: []
        });
        return res;
      });
    };
    return class_1;
  }(SuperClass);
}