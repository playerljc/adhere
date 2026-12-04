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
var __spreadArray = void 0 && (void 0).__spreadArray || function (to, from, pack) {
  if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
    if (ar || !(i in from)) {
      if (!ar) ar = Array.prototype.slice.call(from, 0, i);
      ar[i] = from[i];
    }
  }
  return to.concat(ar || Array.prototype.slice.call(from));
};
var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var classnames_1 = __importDefault(require("classnames"));
var react_1 = __importDefault(require("react"));
var icons_1 = require("@ant-design/icons");
var adhere_ui_anthoc_1 = require("@baifendian/adhere-ui-anthoc");
var adhere_ui_split_1 = __importDefault(require("@baifendian/adhere-ui-split"));
var SearchTable_1 = require("../../SearchTable");
var _selectorPrefix = "".concat(SearchTable_1.selectorPrefix, "-options-wrap");
/**
 * OptionsWrap
 * @description - 表格操作列的父组件，自动加入分割线
 * @param children
 * @param className
 * @param style
 * @param ellipsisCount
 * @param isEllipsesShowOnlyOneAfterCollapsing
 * @param renderEllipsis
 * @param more
 * @param size
 * @return {JSX.Element}
 */
var OptionsWrap = function (_a) {
  var _b;
  var _c = _a.className,
    className = _c === void 0 ? '' : _c,
    _d = _a.style,
    style = _d === void 0 ? {} : _d,
    _e = _a.ellipsisCount,
    ellipsisCount = _e === void 0 ? 5 : _e,
    _f = _a.isEllipsesShowOnlyOneAfterCollapsing,
    isEllipsesShowOnlyOneAfterCollapsing = _f === void 0 ? false : _f,
    renderEllipsis = _a.renderEllipsis,
    children = _a.children,
    more = _a.more,
    size = _a.size;
  var result;
  if (children.length <= 1) {
    result = children;
  } else {
    var cloneChildren = react_1.default.Children.toArray(children);
    var currentChildren_1 = cloneChildren.filter(function (t) {
      if (react_1.default.isValidElement(t)) {
        var props = t.props;
        if (props && 'conditional' in props) {
          if (props.conditional) return true;
          if ('noMatch' in props) {
            if (typeof props.noMatch === 'function') {
              return !!props.noMatch();
            }
          }
          return false;
        }
      }
      return true;
    });
    if (currentChildren_1.length <= 1) {
      result = children;
    } else {
      var currentEllipsisCount = ellipsisCount <= 0 ? 3 : ellipsisCount;
      if (isEllipsesShowOnlyOneAfterCollapsing || currentChildren_1.length >= currentEllipsisCount) {
        var showOnlyOneDisplay = isEllipsesShowOnlyOneAfterCollapsing;
        var displayEndIndex = showOnlyOneDisplay ? 1 : ellipsisCount - 1;
        var ellipseStartIndex = showOnlyOneDisplay ? 1 : ellipsisCount - 1;
        currentChildren_1 = __spreadArray(__spreadArray([], currentChildren_1.slice(0, displayEndIndex), true), [react_1.default.createElement(adhere_ui_anthoc_1.Dropdown, __assign({
          styles: {
            root: {
              zIndex: 19999
            }
          }
        }, more !== null && more !== void 0 ? more : {}, {
          key: "menu",
          menu: {
            items: currentChildren_1.slice(ellipseStartIndex).map(function (_v) {
              return {
                // @ts-ignore
                key: _v.key,
                label: _v
              };
            })
          }
        }), (_b = renderEllipsis === null || renderEllipsis === void 0 ? void 0 : renderEllipsis()) !== null && _b !== void 0 ? _b : react_1.default.createElement("a", {
          href: "#"
        }, react_1.default.createElement(icons_1.EllipsisOutlined, null)))], false);
      }
      result = __spreadArray([], currentChildren_1, true);
      var _loop_1 = function (i) {
        var index = result.findIndex(function (t) {
          return t === currentChildren_1[i];
        });
        result.splice(index + 1, 0, react_1.default.createElement(adhere_ui_split_1.default, {
          direction: "horizontal",
          size: size
        }));
      };
      // clone   0 1 2 3 4 5
      // current 0 1 2 3 4
      for (var i = 0; i <= currentChildren_1.length - 2; i++) {
        _loop_1(i);
      }
    }
  }
  return react_1.default.createElement("div", {
    className: (0, classnames_1.default)(_selectorPrefix, className),
    style: style !== null && style !== void 0 ? style : {}
  }, result);
};
OptionsWrap.displayName = 'OptionsWrap';
exports.default = OptionsWrap;