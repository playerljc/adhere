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
var SearchAndPaginParams_1 = require("../Extension/SearchAndPaginParams");
var ProTableFactory_1 = __importDefault(require("../ProTableFactory"));
var SearchEditableCellStateTable_1 = __importDefault(require("./SearchEditableCellStateTable"));
exports.SearchAndPaginParamsMemo = SearchAndPaginParams_1.MemoManager.create();
/**
 * ProEditableCellSearchStateTable
 * @classdesc 可以进行单元格编辑的高级表格
 */
exports.default = (0, ProTableFactory_1.default)(SearchEditableCellStateTable_1.default, exports.SearchAndPaginParamsMemo);