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
// @ts-ignore
var router_1 = require("@ctsj/router");
/**
 * LinkColumn
 * @param className
 * @param style
 * @param record
 * @param rowIndex
 * @param dataIndex
 * @param to
 * @param children
 * @returns {JSX.Element}
 */
var LinkColumn = function (_a) {
  var className = _a.className,
    style = _a.style,
    record = _a.record,
    rowIndex = _a.rowIndex,
    dataIndex = _a.dataIndex,
    to = _a.to,
    children = _a.children;
  return react_1.default.createElement(router_1.Link, {
    className: className !== null && className !== void 0 ? className : '',
    style: style !== null && style !== void 0 ? style : {},
    to: to
  }, children ? children({
    record: record,
    rowIndex: rowIndex,
    dataIndex: dataIndex
  }) : record[dataIndex]);
};
LinkColumn.displayName = 'LinkColumn';
exports.default = LinkColumn;