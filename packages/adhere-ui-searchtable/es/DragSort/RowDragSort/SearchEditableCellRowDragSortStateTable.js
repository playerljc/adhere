"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var SearchEditableCellStateTable_1 = __importDefault(require("../../Editable/SearchEditableCellStateTable"));
var SearchTableStateImplement_1 = require("../../SearchTableStateImplement");
var RowDragSortMultiExtend_1 = __importDefault(require("./RowDragSortMultiExtend"));
var SearchRowDragSortStateTable_1 = __importDefault(require("./SearchRowDragSortStateTable"));
var SearchEditableCellRowDragSortStateTable = (0, RowDragSortMultiExtend_1.default)(
// @ts-ignore
SearchTableStateImplement_1.SearchTableStateImplement, [SearchEditableCellStateTable_1.default, SearchRowDragSortStateTable_1.default], SearchRowDragSortStateTable_1.default, {
  onDragSortRow: function (params) {
    // 如果是单元格编辑状态则不能拖拽和放置
    // @ts-ignore
    if (this.state.activeValue) {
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
  }
});
exports.default = SearchEditableCellRowDragSortStateTable;