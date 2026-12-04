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
var prop_types_1 = __importDefault(require("prop-types"));
var react_1 = __importStar(require("react"));
var react_resizable_1 = require("react-resizable");
var SearchTable_1 = require("../../SearchTable");
/**
 * SearchTableResizableTitle.tsx
 * @description 重写Table组件header单元格渲染方式
 * @param props
 * @constructor
 */
function SearchTableResizableTitle(props) {
  var onResize = props.onResize,
    onResizeStart = props.onResizeStart,
    width = props.width,
    column = props.column,
    restProps = __rest(props, ["onResize", "onResizeStart", "width", "column"]);
  // Resizable 需要正数宽度；width: {} / "xxpx" / 未就绪时不能落成 0，否则首次拖动会突然变窄
  var numericWidth = function () {
    if (typeof width === 'number' && !Number.isNaN(width) && width > 0) {
      return width;
    }
    if (typeof width === 'string') {
      var value = parseFloat(width);
      if (!Number.isNaN(value) && value > 0) {
        return value;
      }
    }
    return undefined;
  }();
  var styleList = (0, react_1.useMemo)(function () {
    var _a, _b;
    if (column) {
      var textAlign = 'center';
      if ('headerCellAlign' in column) {
        textAlign = column.headerCellAlign;
      } else {
        if ('align' in column) {
          textAlign = column.align;
        }
      }
      return __assign(__assign({}, (_a = restProps.style) !== null && _a !== void 0 ? _a : {}), {
        textAlign: textAlign
      });
    }
    return (_b = restProps === null || restProps === void 0 ? void 0 : restProps.style) !== null && _b !== void 0 ? _b : {};
  }, [restProps]);
  // 没有有效宽度时先渲染普通 th，等 colgroup 实测宽度后再挂 Resizable
  if (!onResize || !numericWidth) {
    return react_1.default.createElement("th", __assign({}, restProps, {
      style: styleList
    }));
  }
  return (
    // 外包一层Resizable组件
    // 其中onResize属性调用col.onResize方法
    react_1.default.createElement(react_resizable_1.Resizable, {
      width: numericWidth,
      height: 0,
      handle: react_1.default.createElement("span", {
        className: "".concat(SearchTable_1.selectorPrefix, "-resizable-handle"),
        onClick: function (e) {
          e.stopPropagation();
        }
      }),
      draggableOpts: {
        enableUserSelectHack: false
      },
      onResizeStart: onResizeStart,
      onResize: onResize
    }, react_1.default.createElement("th", __assign({}, restProps, {
      style: styleList
    })))
  );
}
SearchTableResizableTitle.propTypes = {
  width: prop_types_1.default.oneOfType([prop_types_1.default.number, prop_types_1.default.number]),
  onResize: prop_types_1.default.func,
  onResizeStart: prop_types_1.default.func,
  column: prop_types_1.default.object
};
SearchTableResizableTitle.displayName = 'SearchTableResizableTitle';
exports.default = SearchTableResizableTitle;