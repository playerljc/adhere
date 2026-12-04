"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SearchAndPaginParamsMemo = void 0;
var SearchAndPaginParams_1 = require("../../Extension/SearchAndPaginParams");
var ProTableFactory_1 = __importDefault(require("../../ProTableFactory"));
var SearchRowDragSortStateTable_1 = __importDefault(require("./SearchRowDragSortStateTable"));
exports.SearchAndPaginParamsMemo = SearchAndPaginParams_1.MemoManager.create();
/**
 * ProSearchRowDragSortStateTable
 * @classdesc 可以进行行拖拽排序的高级表格
 */
exports.default = (0, ProTableFactory_1.default)(SearchRowDragSortStateTable_1.default, exports.SearchAndPaginParamsMemo);