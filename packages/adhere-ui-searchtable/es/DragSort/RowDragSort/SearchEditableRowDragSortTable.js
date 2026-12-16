"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var SearchEditableRowTable_1 = __importDefault(require("../../Editable/SearchEditableRowTable"));
var SearchTableImplement_1 = require("../../SearchTableImplement");
var RowDragSortMultiExtend_1 = __importDefault(require("./RowDragSortMultiExtend"));
var SearchRowDragSortTable_1 = __importDefault(require("./SearchRowDragSortTable"));
var SearchEditableRowDragSortTable = (0, RowDragSortMultiExtend_1.default)(
// @ts-ignore
SearchTableImplement_1.SearchTableImplement, [SearchEditableRowTable_1.default, SearchRowDragSortTable_1.default], SearchRowDragSortTable_1.default, {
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
    return SearchRowDragSortTable_1.default.prototype.onDragSortRow.call(this, params);
  },
  fetchData: function () {
    return SearchEditableRowTable_1.default.prototype.fetchData.call(this);
  }
});
exports.default = SearchEditableRowDragSortTable;