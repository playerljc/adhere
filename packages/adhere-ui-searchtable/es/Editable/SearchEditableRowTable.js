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
var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var dayjs_1 = __importDefault(require("dayjs"));
var Util_1 = require("../Util");
var SearchEditableCellTable_1 = __importDefault(require("./SearchEditableCellTable"));
var SearchEditableRowFactory_1 = __importDefault(require("./SearchEditableRowFactory"));
/**
 * SearchEditableRowTable
 * @class
 * @classdesc 行可编辑的表格
 */
var SearchEditableRowTable = /** @class */function (_super) {
  __extends(SearchEditableRowTable, _super);
  function SearchEditableRowTable() {
    return _super !== null && _super.apply(this, arguments) || this;
  }
  /**
   * updateEditorCellRowData
   * @description 更新可编辑单元格一行的数据
   * @param values 一行的数据
   * @param record
   * @return Promise<void>
   */
  SearchEditableRowTable.prototype.updateEditorCellRowData = function (_a) {
    var _this = this;
    var values = _a.values,
      record = _a.record;
    return new Promise(function (resolve) {
      var listData = (0, Util_1.cloneDeep)(_this.props[_this.getServiceName()]);
      var dataSource = listData[_this.getFetchListPropName()][_this.getDataKey()] || [];
      var rowKey = _this.getRowKey();
      var keys = Object.keys(values);
      keys.forEach(function (dataIndex) {
        var value = values[dataIndex];
        if (dayjs_1.default.isDayjs(value)) {
          value = value.valueOf();
        }
        var recordItem = (0, Util_1.findRecord)(dataSource, rowKey, record[rowKey]);
        if (recordItem) {
          recordItem[dataIndex] = value;
        }
      });
      _this.props.dispatch(__assign({
        type: "".concat(_this.getServiceName(), "/receive")
      }, listData)).then(function () {
        return resolve();
      });
    });
  };
  return SearchEditableRowTable;
}((0, SearchEditableRowFactory_1.default)(SearchEditableCellTable_1.default));
exports.default = SearchEditableRowTable;