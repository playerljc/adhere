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
var classnames_1 = __importDefault(require("classnames"));
var react_1 = __importStar(require("react"));
var icons_1 = require("@ant-design/icons");
var Constant_1 = require("../../../../Constant");
var DragSortRowContext_1 = __importDefault(require("../DragSortRowContext"));
var selectorPrefix = 'adhere-ui-search-table-drag-handler';
/**
 * DragHandler
 * @param className
 * @param value
 * @param record
 * @param rowIndex
 * @param render
 */
function DragHandler(_a) {
  var className = _a.className,
    value = _a.value,
    record = _a.record,
    rowIndex = _a.rowIndex,
    render = _a.render;
  var _b = (0, react_1.useContext)(DragSortRowContext_1.default),
    dragResult = _b.dragResult,
    dropResult = _b.dropResult,
    setCanDrag = _b.setCanDrag;
  // if (render) {
  //   return (
  //     <span ref={dragResult[1]} className={classNames(selectorPrefix, className)}>
  //       {render({ value, record, rowIndex, dragResult })}
  //     </span>
  //   );
  // }
  //
  // return (
  //   <span ref={dragResult[1]} className={classNames(selectorPrefix, className)}>
  //     <HolderOutlined />
  //   </span>
  // );
  function onMouseEnter() {
    setCanDrag(true);
  }
  function onMouseLeave() {
    setCanDrag(false);
  }
  return react_1.default.createElement("span", {
    className: (0, classnames_1.default)(selectorPrefix, className),
    onMouseEnter: onMouseEnter,
    onMouseLeave: onMouseLeave
  }, render ? render({
    value: value,
    record: record,
    rowIndex: rowIndex,
    dragResult: dragResult
  }) : react_1.default.createElement(icons_1.HolderOutlined, null));
}
/**
 * DragSortColumn
 * @constructor
 * @param columnConfig
 */
function DragSortColumn(columnConfig) {
  var _a = columnConfig !== null && columnConfig !== void 0 ? columnConfig : {},
    _b = _a.width,
    width = _b === void 0 ? 80 : _b,
    render = _a.render,
    className = _a.className,
    rest = __rest(_a, ["width", "render", "className"]);
  var key = Constant_1.DRAG_SORT_ROW_COLUMN_KEY;
  return __assign({
    key: key,
    dataIndex: key,
    width: width,
    $search: {
      visible: false,
      showColumnHeader: false
    },
    // @ts-ignore
    render: function () {
      var params = [];
      for (var _i = 0; _i < arguments.length; _i++) {
        params[_i] = arguments[_i];
      }
      return react_1.default.createElement(DragHandler, __assign({
        render: render,
        className: className
      }, params));
    }
  }, rest);
}
exports.default = DragSortColumn;