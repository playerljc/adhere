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
var SearchEditableRowStateTable_1 = __importDefault(require("./SearchEditableRowStateTable"));
exports.SearchAndPaginParamsMemo = SearchAndPaginParams_1.MemoManager.create();
/**
 * ProEditableRowSearchStateTable
 * @classdesc 可以进行行编辑的高级查询表格
 */
exports.default = (0, ProTableFactory_1.default)(SearchEditableRowStateTable_1.default, exports.SearchAndPaginParamsMemo);