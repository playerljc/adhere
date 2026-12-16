"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var antd_1 = require("antd");
var react_1 = __importDefault(require("react"));
var icons_1 = require("@ant-design/icons");
var SearchTable_1 = require("../../SearchTable");
var ColumnTipTitle = function (_a) {
  var tip = _a.tip,
    title = _a.title;
  return react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-column-tip-title")
  }, react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-column-tip-title-content")
  }, title), react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-column-tip-title-info")
  }, react_1.default.createElement(antd_1.Tooltip, {
    title: tip
  }, react_1.default.createElement(icons_1.InfoCircleOutlined, null))));
};
ColumnTipTitle.displayName = 'ColumnTipTitle';
exports.default = ColumnTipTitle;