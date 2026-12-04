"use strict";

var __assign = void 0 && (void 0).__assign || function () {
  __assign = Object.assign || function (t) {
    for (var s, i = 1, n = arguments.length; i < n; i++) {
      s = arguments[i];
      for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
    }
    return t;
  };
  return __assign.apply(this, arguments);
};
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
var types_1 = require("../../types");
var Setting_1 = __importDefault(require("./Setting"));
/**
 * TableDensitySetting
 * @description 表格密度设置
 * @param props
 * @constructor
 */
var TableDensitySetting = function (props) {
  var _a;
  return react_1.default.createElement(antd_1.Popover, {
    content: react_1.default.createElement(Setting_1.default, __assign({}, props, {
      density: (_a = props.density) !== null && _a !== void 0 ? _a : types_1.TableDensity.DEFAULT
    })),
    placement: "bottomRight",
    trigger: "click"
  }, react_1.default.createElement(antd_1.Tooltip, {
    title: "".concat(adhere_util_intl_1.default.get('density'))
  }, react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-table-density-setting-btn")
  }, props.renderDensitySettingBtn && props.renderDensitySettingBtn(), !props.renderDensitySettingBtn && react_1.default.createElement(icons_1.ColumnHeightOutlined, null))));
};
TableDensitySetting.displayName = 'TableDensitySetting';
exports.default = TableDensitySetting;