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
exports.EditableContext = void 0;
var antd_1 = require("antd");
var react_1 = require("react");
var react_2 = __importStar(require("react"));
var SearchTable_1 = require("../../SearchTable");
exports.EditableContext = (0, react_2.createContext)(null);
/**
 * EditableRow
 * @description 行编辑
 *
 * record: any;
 * rowIndex: number;
 * columns: any[];
 */
var EditableRow = function (_a) {
  var _b = _a.columns,
    columns = _b === void 0 ? [] : _b,
    rowIndex = _a.rowIndex;
  var form = antd_1.Form.useForm()[0];
  // 上下文
  var context = (0, react_1.useContext)(SearchTable_1.SearchTableContext);
  (0, react_1.useEffect)(function () {
    var _a;
    console.log('EditableRow1', rowIndex);
    (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.setEditableRowForm(rowIndex, form);
  }, []);
  (0, react_1.useEffect)(function () {
    var _a;
    console.log('EditableRow2', rowIndex);
    (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.setEditableRowForm(rowIndex, form);
    return function () {
      var _a;
      // rowIndex 变更或组件卸载时，清除当前索引的注册，避免 Map 中残留脏数据
      (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.deleteEditableRowForm(rowIndex);
    };
  }, [rowIndex]);
  return function (trREL) {
    var _a;
    var res = trREL;
    if ((columns || []).some(function (column) {
      var _a;
      return !!((_a = column === null || column === void 0 ? void 0 : column.$editable) === null || _a === void 0 ? void 0 : _a.editable);
    })) {
      res = react_2.default.cloneElement(trREL, trREL.props, [react_2.default.createElement(antd_1.Form, {
        form: form,
        component: false
      }, react_2.default.createElement(exports.EditableContext.Provider, {
        value: form
      },
      // @ts-ignore
      (_a = trREL === null || trREL === void 0 ? void 0 : trREL.props) === null || _a === void 0 ? void 0 : _a.children))]);
    }
    return res;
  };
};
exports.default = EditableRow;