"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var SearchEditableRowStateTable_1 = __importDefault(require("../../Editable/SearchEditableRowStateTable"));
var SearchTableStateImplement_1 = require("../../SearchTableStateImplement");
var RowDragSortMultiExtend_1 = __importDefault(require("./RowDragSortMultiExtend"));
var SearchRowDragSortStateTable_1 = __importDefault(require("./SearchRowDragSortStateTable"));
var SearchEditableRowDragSortStateTable = (0, RowDragSortMultiExtend_1.default)(
// @ts-ignore
SearchTableStateImplement_1.SearchTableStateImplement, [SearchEditableRowStateTable_1.default, SearchRowDragSortStateTable_1.default], SearchRowDragSortStateTable_1.default, {
  onDragSortRow: function (params) {
    var _a;
    // 如果是行编辑状态则不能拖拽和放置
    // @ts-ignore
    if (((_a = this.state.editorRowIds) === null || _a === void 0 ? void 0 : _a.length) > 0) {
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
  fetchData: function () {
    return SearchEditableRowStateTable_1.default.prototype.fetchData.call(this);
  }
});
exports.default = SearchEditableRowDragSortStateTable;