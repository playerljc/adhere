"use strict";

var __createBinding = void 0 && (void 0).__createBinding || (Object.create ? function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  var desc = Object.getOwnPropertyDescriptor(m, k);
  if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
    desc = {
      enumerable: true,
      get: function () {
        return m[k];
      }
    };
  }
  Object.defineProperty(o, k2, desc);
} : function (o, m, k, k2) {
  if (k2 === undefined) k2 = k;
  o[k2] = m[k];
});
var __setModuleDefault = void 0 && (void 0).__setModuleDefault || (Object.create ? function (o, v) {
  Object.defineProperty(o, "default", {
    enumerable: true,
    value: v
  });
} : function (o, v) {
  o["default"] = v;
});
var __importStar = void 0 && (void 0).__importStar || function () {
  var ownKeys = function (o) {
    ownKeys = Object.getOwnPropertyNames || function (o) {
      var ar = [];
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
      return ar;
    };
    return ownKeys(o);
  };
  return function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
    __setModuleDefault(result, mod);
    return result;
  };
}();
Object.defineProperty(exports, "__esModule", {
  value: true
});
var antd_1 = require("antd");
var react_1 = __importStar(require("react"));
var SearchTable_1 = require("../../SearchTable");
/**
 * EditableTableRow
 * @description 行编辑
 *
 * record: any;
 * rowIndex: number;
 * columns: any[];
 */
var EditableTableRow = function (_a) {
  var _b = _a.columns,
    columns = _b === void 0 ? [] : _b,
    rowIndex = _a.rowIndex,
    rowKey = _a.rowKey;
  var context = (0, react_1.useContext)(SearchTable_1.SearchTableContext);
  return function (trREL) {
    var _a, _b, _c, _d;
    var res = trREL;
    var nameItemPath = [(_d = (_c = (_b = (_a = context === null || context === void 0 ? void 0 : context.editable) === null || _a === void 0 ? void 0 : _a.tableEditable) === null || _b === void 0 ? void 0 : _b.formList) === null || _c === void 0 ? void 0 : _c.fields[rowIndex]) === null || _d === void 0 ? void 0 : _d.name, rowKey];
    if ((columns || []).some(function (column) {
      var _a;
      return !!((_a = column === null || column === void 0 ? void 0 : column.$editable) === null || _a === void 0 ? void 0 : _a.editable);
    })) {
      res = react_1.default.cloneElement(trREL, trREL.props, [react_1.default.createElement(antd_1.Form.Item, {
        name: nameItemPath,
        hidden: true
      }), trREL.props.children].flat());
    }
    return res;
  };
};
exports.default = EditableTableRow;