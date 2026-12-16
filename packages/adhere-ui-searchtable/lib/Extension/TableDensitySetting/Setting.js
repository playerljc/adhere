"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var prop_types_1 = __importDefault(require("prop-types"));
var react_1 = __importDefault(require("react"));
var adhere_util_intl_1 = __importDefault(require("@baifendian/adhere-util-intl"));
var SearchTable_1 = require("../../SearchTable");
var types_1 = require("../../types");
var config = [{
  label: adhere_util_intl_1.default.get('default'),
  value: types_1.TableDensity.DEFAULT
}, {
  label: adhere_util_intl_1.default.get('moderate'),
  value: types_1.TableDensity.MIDDLE
}, {
  label: adhere_util_intl_1.default.get('compact'),
  value: types_1.TableDensity.SMALL
}];
/**
 * TableDensitySetting
 * @param props
 * @constructor
 */
function TableDensitySetting(_a) {
  var density = _a.density,
    onReset = _a.onReset,
    onChange = _a.onChange;
  return react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-table-density-setting")
  }, react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-table-density-setting-header")
  }, react_1.default.createElement("a", {
    onClick: onReset
  }, adhere_util_intl_1.default.get('reset'))), react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-table-density-setting-body")
  }, react_1.default.createElement("ul", null, config.map(function (t) {
    return react_1.default.createElement("li", {
      key: t.value,
      className: density === t.value ? 'active' : '',
      onClick: function () {
        onChange(t.value);
      }
    }, t.label);
  }))));
}
TableDensitySetting.defaultProps = {
  density: types_1.TableDensity.DEFAULT
};
TableDensitySetting.propTypes = {
  density: prop_types_1.default.string,
  onReset: prop_types_1.default.func,
  onChange: prop_types_1.default.func
};
TableDensitySetting.displayName = 'TableDensitySetting';
exports.default = TableDensitySetting;