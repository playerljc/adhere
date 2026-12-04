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
var SearchTableImplement_1 = require("../SearchTableImplement");
var Util_1 = require("../Util");
var SearchEditableCellFactory_1 = __importDefault(require("./SearchEditableCellFactory"));
/**
 * SearchEditableCellTable
 * @class
 * @classdesc 可编辑单元格的表格
 */
var SearchEditableCellTable = /** @class */function (_super) {
  __extends(SearchEditableCellTable, _super);
  function SearchEditableCellTable() {
    return _super !== null && _super.apply(this, arguments) || this;
  }
  /**
   * updateEditorCellDate
   * @description 更新可编辑单元格的数据
   * @param record 行数据
   * @param dataIndex 列索引
   * @param value 更新的值
   * @return Promise<void>
   */
  SearchEditableCellTable.prototype.updateEditorCellDate = function (_a) {
    var _this = this;
    var record = _a.record,
      dataIndex = _a.dataIndex,
      value = _a.value;
    return new Promise(function (resolve) {
      if (record[dataIndex] === value) {
        resolve();
        return;
      }
      var listData = (0, Util_1.cloneDeep)(_this.props[_this.getServiceName()]);
      var dataSource = listData[_this.getFetchListPropName()][_this.getDataKey()] || [];
      var rowKey = _this.getRowKey();
      var recordItem = (0, Util_1.findRecord)(dataSource, rowKey, record[rowKey]);
      if (recordItem) {
        recordItem[dataIndex] = value;
        _this.props.dispatch(__assign({
          type: "".concat(_this.getServiceName(), "/receive")
        }, listData)).then(function () {
          return resolve();
        });
      } else resolve();
    });
  };
  /**
   * updateEditorCellsDate
   * @description 修改cells的值
   * @param values
   */
  SearchEditableCellTable.prototype.updateEditorCellsDate = function (values) {
    var _this = this;
    return new Promise(function (resolve) {
      var listData = (0, Util_1.cloneDeep)(_this.props[_this.getServiceName()]);
      var dataSource = listData[_this.getFetchListPropName()][_this.getDataKey()] || [];
      var rowKey = _this.getRowKey();
      values.forEach(function (_a) {
        var value = _a.value,
          dataIndex = _a.dataIndex,
          record = _a.record;
        var recordItem = (0, Util_1.findRecord)(dataSource, rowKey, record[rowKey]);
        if (recordItem) {
          if (dayjs_1.default.isDayjs(value)) {
            recordItem[dataIndex] = value.valueOf();
          } else {
            recordItem[dataIndex] = value;
          }
        }
      });
      _this.props.dispatch(__assign({
        type: "".concat(_this.getServiceName(), "/receive")
      }, listData)).then(function () {
        return resolve();
      });
    });
  };
  /**
   * updateEditorCellDateData
   * @description 更新日期类型可编辑单元格的数据
   * @param record
   * @param dataIndex
   * @param value
   * @return Promise<void>
   */
  SearchEditableCellTable.prototype.updateEditorCellDateData = function (_a) {
    var record = _a.record,
      dataIndex = _a.dataIndex,
      value = _a.value;
    return this.updateEditorCellDate({
      record: record,
      dataIndex: dataIndex,
      value: value === null || value === void 0 ? void 0 : value.valueOf()
    });
    // return new Promise((resolve) => {
    //   if (record[dataIndex] === value?.valueOf()) {
    //     resolve();
    //     return;
    //   }
    //
    //   const listData = cloneDeep(this.props[this.getServiceName()]);
    //   const dataSource = listData[this.getFetchListPropName()][this.getDataKey()] || [];
    //   const rowKey = this.getRowKey();
    //
    //   const recordItem = dataSource.find((t) => t[rowKey] === record[rowKey]);
    //   if (recordItem) {
    //     recordItem[dataIndex] = value?.valueOf();
    //
    //     this.props
    //       .dispatch({
    //         type: `${this.getServiceName()}/receive`,
    //         // [this.getServiceName()]: listData,
    //         ...listData,
    //       })
    //       .then(() => resolve());
    //   } else resolve();
    // });
  };
  return SearchEditableCellTable;
}((0, SearchEditableCellFactory_1.default)(SearchTableImplement_1.SearchTableImplement));
exports.default = SearchEditableCellTable;