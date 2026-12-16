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
var __rest = void 0 && (void 0).__rest || function (s, e) {
  var t = {};
  for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0) t[p] = s[p];
  if (s != null && typeof Object.getOwnPropertySymbols === "function") for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
    if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i])) t[p[i]] = s[p[i]];
  }
  return t;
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
var classnames_1 = __importDefault(require("classnames"));
var react_1 = __importStar(require("react"));
var react_dom_1 = require("react-dom");
var icons_1 = require("@ant-design/icons");
var adhere_ui_conditionalrender_1 = __importDefault(require("@baifendian/adhere-ui-conditionalrender"));
var adhere_ui_configprovider_1 = __importDefault(require("@baifendian/adhere-ui-configprovider"));
var adhere_ui_flexlayout_1 = __importDefault(require("@baifendian/adhere-ui-flexlayout"));
var adhere_ui_slidelayout_1 = __importDefault(require("@baifendian/adhere-ui-slidelayout"));
var adhere_ui_space_1 = __importDefault(require("@baifendian/adhere-ui-space"));
var adhere_ui_tablegridlayout_1 = __importDefault(require("@baifendian/adhere-ui-tablegridlayout"));
var adhere_util_intl_1 = __importDefault(require("@baifendian/adhere-util-intl"));
var SearchTable_1 = require("../../SearchTable");
var VerticalFlexLayout = adhere_ui_flexlayout_1.default.VerticalFlexLayout,
  ScrollLayout = adhere_ui_flexlayout_1.default.ScrollLayout;
var renderGridSearchFormGroup = adhere_ui_tablegridlayout_1.default.renderGridSearchFormGroup;
var Overlay = adhere_ui_slidelayout_1.default.Overlay;
var _selectorPrefix = "".concat(SearchTable_1.selectorPrefix, "-advanced-search-panel");
/**
 * AdvancedSearchPanel
 * @param props
 * @return {React.ReactPortal}
 * @constructor
 */
var AdvancedSearchPanel = (0, react_1.memo)(function (props) {
  var _a, _b, _c, _d, _e;
  var _f = props.advancedSearchConfig,
    _g = _f.advancedSearch,
    getPopupContainer = _g.getPopupContainer,
    overlayProps = __rest(_g, ["getPopupContainer"]),
    _h = _f.showStrategy,
    showStrategy = _h === void 0 ? 'all' : _h,
    renderTitleLabel = _f.renderTitleLabel,
    renderCollapse = _f.renderCollapse,
    renderSearch = _f.renderSearch,
    renderReset = _f.renderReset,
    _j = props.tableGridLayoutConfig,
    tableGridLayoutConfig = _j === void 0 ? {
      layout: 'horizontal',
      bordered: false
    } : _j,
    _k = props.groupData,
    groupData = _k === void 0 ? [] : _k,
    _l = props.remainingGroupData,
    remainingGroupData = _l === void 0 ? [] : _l,
    onSearch = props.onSearch,
    onReset = props.onReset;
  var _m = (0, react_1.useState)(overlayProps.collapse),
    collapse = _m[0],
    setCollapse = _m[1];
  var overlayRef = (0, react_1.useRef)({});
  (0, react_1.useEffect)(function () {
    setCollapse(overlayProps.collapse);
  }, [overlayProps.collapse]);
  return (0, react_dom_1.createPortal)(react_1.default.createElement(Overlay, __assign({
    ref: overlayRef
  }, overlayProps, {
    className: (0, classnames_1.default)("".concat(_selectorPrefix), (_a = overlayProps.className) !== null && _a !== void 0 ? _a : ''),
    collapse: collapse
  }), react_1.default.createElement(VerticalFlexLayout, {
    className: "".concat(_selectorPrefix, "-inner"),
    renderTop: react_1.default.createElement("header", {
      className: "".concat(_selectorPrefix, "-header")
    }, react_1.default.createElement("div", {
      className: "".concat(_selectorPrefix, "-title")
    }, react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
      conditional: !renderTitleLabel,
      noMatch: function () {
        return renderTitleLabel === null || renderTitleLabel === void 0 ? void 0 : renderTitleLabel();
      }
    }, function () {
      return react_1.default.createElement(adhere_ui_space_1.default.Group, {
        direction: "horizontal",
        size: 5
      }, react_1.default.createElement(icons_1.FilterOutlined, {
        className: "".concat(_selectorPrefix, "-title-icon")
      }), react_1.default.createElement("strong", {
        className: "".concat(_selectorPrefix, "-title-text")
      }, adhere_util_intl_1.default.get('advanced_search')));
    })), react_1.default.createElement("div", {
      className: "".concat(_selectorPrefix, "-collapse"),
      onClick: function () {
        return setCollapse(!collapse);
      }
    }, react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
      conditional: !renderCollapse,
      noMatch: function () {
        return renderCollapse === null || renderCollapse === void 0 ? void 0 : renderCollapse(collapse);
      }
    }, function () {
      return react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
        conditional: collapse,
        noMatch: function () {
          return react_1.default.createElement(adhere_ui_space_1.default.Group, {
            direction: "horizontal",
            size: 5
          }, react_1.default.createElement(icons_1.RightCircleOutlined, {
            className: "".concat(_selectorPrefix, "-collapse-icon")
          }), react_1.default.createElement("strong", {
            className: "".concat(_selectorPrefix, "-collapse-text")
          }, adhere_util_intl_1.default.get('expand')));
        }
      }, function () {
        return react_1.default.createElement(adhere_ui_space_1.default.Group, {
          direction: "horizontal",
          size: 5
        }, react_1.default.createElement(icons_1.LeftCircleOutlined, {
          className: "".concat(_selectorPrefix, "-collapse-icon")
        }), react_1.default.createElement("strong", {
          className: "".concat(_selectorPrefix, "-collapse-text")
        }, adhere_util_intl_1.default.get('collapse')));
      });
    }))),
    renderMain: react_1.default.createElement("div", {
      className: "".concat(_selectorPrefix, "-main")
    }, react_1.default.createElement("div", {
      className: "".concat(_selectorPrefix, "-scroll")
    }, react_1.default.createElement(ScrollLayout, {
      scrollY: true,
      className: "".concat(_selectorPrefix, "-scroll-inner")
    }, react_1.default.createElement(antd_1.ConfigProvider, {
      theme: {
        token: {
          zIndexPopupBase: overlayProps.zIndex
        }
      }
    },
    // @ts-ignore
    (_c = (_b = props === null || props === void 0 ? void 0 : props.children) === null || _b === void 0 ? void 0 : _b.call(props, __assign({}, props))) !== null && _c !== void 0 ? _c : react_1.default.createElement(adhere_ui_configprovider_1.default.Context.Consumer, null, function (_a) {
      var media = _a.media;
      return renderGridSearchFormGroup(
      // @ts-ignore
      showStrategy === 'all' ? groupData : remainingGroupData, tableGridLayoutConfig, media);
    })))), react_1.default.createElement("footer", {
      className: "".concat(_selectorPrefix, "-footer")
    }, react_1.default.createElement("div", {
      className: "".concat(_selectorPrefix, "-item")
    }, (_d = renderSearch === null || renderSearch === void 0 ? void 0 : renderSearch(function () {
      return onSearch().then(function () {
        return setCollapse(false);
      });
    })) !== null && _d !== void 0 ? _d : react_1.default.createElement(antd_1.Button, {
      type: "primary",
      icon: react_1.default.createElement(icons_1.SearchOutlined, null),
      onClick: function () {
        return onSearch().then(function () {
          return setCollapse(false);
        });
      }
    }, adhere_util_intl_1.default.get('confirm'))), react_1.default.createElement("div", {
      className: "".concat(_selectorPrefix, "-item")
    }, (_e = renderReset === null || renderReset === void 0 ? void 0 : renderReset(function () {
      return onReset().then(function () {
        return setCollapse(false);
      });
    })) !== null && _e !== void 0 ? _e : react_1.default.createElement(antd_1.Button, {
      icon: react_1.default.createElement(icons_1.ReloadOutlined, null),
      onClick: function () {
        return onReset().then(function () {
          return setCollapse(false);
        });
      }
    }, adhere_util_intl_1.default.get('reset')))))
  })), getPopupContainer());
});
// @ts-ignore
AdvancedSearchPanel.defaultProps = {
  groupData: [],
  tableGridLayoutConfig: {
    layout: 'horizontal',
    bordered: false
  },
  remainingGroupData: [],
  advancedSearchConfig: {
    // 显示少行 'auto' | number
    // auto - 为自动
    // number - 指定行数 超出行会在高级筛选中显示
    rowCount: 'auto',
    // 剩余的条件的显示方式 'all' | 'remaining'
    // all - 全部显示
    // remaining - 显示剩余
    showStrategy: 'all',
    // 高级搜索
    advancedSearch: {
      // 外围样式
      className: '',
      // 外围style
      style: {},
      // 宽度
      width: '30%',
      // 是否有遮罩
      mask: true,
      // 层级
      zIndex: 19999,
      // 过度时间
      time: 300,
      // 方向
      direction: 'right',
      // 默认不展开
      collapse: false,
      onBeforeShow: function () {},
      onBeforeClose: function () {},
      onAfterShow: function () {},
      onAfterClose: function () {},
      getPopupContainer: function () {
        return document.body;
      }
    }
  }
};
AdvancedSearchPanel.displayName = 'AdvancedSearchPanel';
exports.default = AdvancedSearchPanel;