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
var adhere_util_intl_1 = __importDefault(require("@baifendian/adhere-util-intl"));
var SearchTable_1 = require("../../SearchTable");
var ReloadTable = function (_a) {
  var onReload = _a.onReload,
    showLoading = _a.showLoading,
    renderReloadBtn = _a.renderReloadBtn;
  return react_1.default.createElement(antd_1.Tooltip, {
    title: "".concat(adhere_util_intl_1.default.get('refresh'))
  }, renderReloadBtn && renderReloadBtn({
    showLoading: showLoading,
    onReload: onReload
  }), !renderReloadBtn && react_1.default.createElement(icons_1.ReloadOutlined, {
    onClick: onReload,
    className: "".concat(SearchTable_1.selectorPrefix, "-reload-table-btn"),
    spin: showLoading
  }));
};
ReloadTable.displayName = 'ReloadTable';
exports.default = ReloadTable;