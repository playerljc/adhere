"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var react_1 = __importDefault(require("react"));
var SearchEditableTable_1 = __importDefault(require("../../Editable/SearchEditableTable"));
var SearchTableImplement_1 = require("../../SearchTableImplement");
var RowDragSortMultiExtend_1 = __importDefault(require("./RowDragSortMultiExtend"));
var SearchRowDragSortTable_1 = __importDefault(require("./SearchRowDragSortTable"));
var SearchEditableTableRowDragSortTable = (0, RowDragSortMultiExtend_1.default)(
// @ts-ignore
SearchTableImplement_1.SearchTableImplement, [SearchEditableTable_1.default, SearchRowDragSortTable_1.default], null, {
  onDragSortRow: function (params) {
    // 如果是行编辑状态则不能拖拽和放置
    // @ts-ignore
    if (this.state.isTableEditor) {
      return {
        override: {
          dragConfig: function () {
            return {
              canDrag: function () {
                return false;
              }
            };
          },
          dropConfig: function () {
            return {
              canDrop: function () {
                return false;
              }
            };
          }
        }
      };
    }
    return SearchRowDragSortTable_1.default.prototype.onDragSortRow.call(this, params);
  },
  /**
   * onExpandedRowsChange
   * @param expandedRows
   */
  onExpandedRowsChange: function (expandedRows) {
    var _this = this;
    return SearchRowDragSortTable_1.default.prototype.onExpandedRowsChange.call(this, expandedRows).then(function () {
      // @ts-ignore
      if (_this.state.isTableEditor) {
        // @ts-ignore
        _this.setFieldValues(_this.getData());
      }
    });
  },
  render: function () {
    var searchRowDragSortTableREL = SearchRowDragSortTable_1.default.prototype.render.call(this);
    var searchEditableTableREL = SearchEditableTable_1.default.prototype.render.call(this);
    return react_1.default.cloneElement(searchRowDragSortTableREL, searchRowDragSortTableREL === null || searchRowDragSortTableREL === void 0 ? void 0 : searchRowDragSortTableREL.props, searchEditableTableREL);
  },
  moveRow: function () {
    var _this = this;
    var params = [];
    for (var _i = 0; _i < arguments.length; _i++) {
      params[_i] = arguments[_i];
    }
    // @ts-ignore
    return SearchRowDragSortTable_1.default.prototype.moveRow.apply(this, params).then(function () {
      // @ts-ignore
      _this.setFieldValues(_this.getData());
    });
  },
  fetchData: function () {
    return SearchEditableTable_1.default.prototype.fetchData.call(this);
  }
});
exports.default = SearchEditableTableRowDragSortTable;