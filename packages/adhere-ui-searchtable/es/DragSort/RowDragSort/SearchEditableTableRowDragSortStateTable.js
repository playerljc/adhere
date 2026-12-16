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
var SearchEditableStateTable_1 = __importDefault(require("../../Editable/SearchEditableStateTable"));
var SearchTableStateImplement_1 = require("../../SearchTableStateImplement");
var RowDragSortMultiExtend_1 = __importDefault(require("./RowDragSortMultiExtend"));
var SearchRowDragSortStateTable_1 = __importDefault(require("./SearchRowDragSortStateTable"));
var SearchEditableTableRowDragSortStateTable = (0, RowDragSortMultiExtend_1.default)(
// @ts-ignore
SearchTableStateImplement_1.SearchTableStateImplement, [SearchEditableStateTable_1.default, SearchRowDragSortStateTable_1.default], null, {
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
    return SearchRowDragSortStateTable_1.default.prototype.onDragSortRow.call(this, params);
  },
  render: function () {
    var searchRowDragSortStateTableREL = SearchRowDragSortStateTable_1.default.prototype.render.call(this);
    var searchEditableStateTableREL = SearchEditableStateTable_1.default.prototype.render.call(this);
    return react_1.default.cloneElement(searchRowDragSortStateTableREL, searchRowDragSortStateTableREL === null || searchRowDragSortStateTableREL === void 0 ? void 0 : searchRowDragSortStateTableREL.props, searchEditableStateTableREL);
  },
  moveRow: function () {
    var _this = this;
    var params = [];
    for (var _i = 0; _i < arguments.length; _i++) {
      params[_i] = arguments[_i];
    }
    // @ts-ignore
    return SearchRowDragSortStateTable_1.default.prototype.moveRow.apply(this, params).then(function () {
      // @ts-ignore
      _this.setFieldValues(_this.getData());
    });
  },
  /**
   * onExpandedRowsChange
   * @param expandedRows
   */
  onExpandedRowsChange: function (expandedRows) {
    var _this = this;
    return SearchEditableStateTable_1.default.prototype.onExpandedRowsChange.call(this, expandedRows).then(function () {
      // @ts-ignore
      if (_this.state.isTableEditor) {
        // @ts-ignore
        _this.setFieldValues(_this.getData());
      }
    });
  },
  fetchData: function () {
    return SearchEditableStateTable_1.default.prototype.fetchData.call(this);
  }
}, null);
exports.default = SearchEditableTableRowDragSortStateTable;