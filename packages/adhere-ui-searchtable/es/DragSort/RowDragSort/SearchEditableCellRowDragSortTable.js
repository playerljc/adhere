"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var SearchEditableCellTable_1 = __importDefault(require("../../Editable/SearchEditableCellTable"));
var SearchTableImplement_1 = require("../../SearchTableImplement");
var RowDragSortMultiExtend_1 = __importDefault(require("./RowDragSortMultiExtend"));
var SearchRowDragSortStateTable_1 = __importDefault(require("./SearchRowDragSortStateTable"));
var SearchRowDragSortTable_1 = __importDefault(require("./SearchRowDragSortTable"));
var SearchEditableCellRowDragSortTable = (0, RowDragSortMultiExtend_1.default)(
// @ts-ignore
SearchTableImplement_1.SearchTableImplement, [SearchEditableCellTable_1.default, SearchRowDragSortTable_1.default], SearchRowDragSortTable_1.default, {
  onDragSortRow: function (params) {
    // 如果是行编辑状态则不能拖拽和放置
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
exports.default = SearchEditableCellRowDragSortTable;