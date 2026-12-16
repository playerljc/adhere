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
var SearchTableImplement_1 = require("../../SearchTableImplement");
var Util_1 = require("../../Util");
var Util_2 = require("../../Util");
var SearchRowDragSortFactory_1 = __importDefault(require("./SearchRowDragSortFactory"));
/**
 * SearchRowDragSortTable
 * @class
 */
var SearchRowDragSortTable = /** @class */function (_super) {
  __extends(SearchRowDragSortTable, _super);
  function SearchRowDragSortTable() {
    return _super !== null && _super.apply(this, arguments) || this;
  }
  /**
   * moveRow
   * @param {any} dragRecord
   * @param {any} hoverRecord
   * @param {RowDragSortType} dragSortType - 'swap' | 'sort'，默认从 getDragSortType() 读取
   * @return Promise<void>
   */
  SearchRowDragSortTable.prototype.moveRow = function (dragRecord, hoverRecord, dragSortType) {
    var _this = this;
    if (dragSortType === void 0) {
      dragSortType = this.getDragSortType();
    }
    return new Promise(function (resolve) {
      var listData = (0, Util_1.cloneDeep)(_this.props[_this.getServiceName()]);
      var dataSource = listData[_this.getFetchListPropName()][_this.getDataKey()] || [];
      var rowKey = _this.getRowKey();
      if (dragSortType === 'sort') {
        (0, Util_2.moveSort)(dataSource, rowKey, dragRecord[rowKey], hoverRecord[rowKey]);
      } else {
        var _dragRecord = (0, Util_2.findRecord)(dataSource, rowKey, dragRecord[rowKey]);
        var _hoverRecord = (0, Util_2.findRecord)(dataSource, rowKey, hoverRecord[rowKey]);
        (0, Util_2.swap)(_dragRecord, _hoverRecord);
      }
      listData[_this.getFetchListPropName()][_this.getDataKey()] = __spreadArray([], dataSource, true); /*arrayMoveImmutable(
                                                                                                        dataSource,
                                                                                                        dragIndex,
                                                                                                        hoverIndex,
                                                                                                        );*/
      _this.props.dispatch(__assign({
        type: "".concat(_this.getServiceName(), "/receive")
      }, listData)).then(function () {
        return resolve();
      });
    });
  };
  return SearchRowDragSortTable;
}((0, SearchRowDragSortFactory_1.default)(SearchTableImplement_1.SearchTableImplement));
exports.default = SearchRowDragSortTable;