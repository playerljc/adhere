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
var antd_1 = require("antd");
var array_move_1 = require("array-move");
var prop_types_1 = __importDefault(require("prop-types"));
var react_1 = __importStar(require("react"));
var core_1 = require("@dnd-kit/core");
var utilities_1 = require("@dnd-kit/utilities");
var sortable_1 = require("@dnd-kit/sortable");
var adhere_util_intl_1 = __importDefault(require("@baifendian/adhere-util-intl"));
var SearchTable_1 = require("../../SearchTable");
var SortableItemContext = (0, react_1.createContext)({
  attributes: {},
  listeners: {},
  setActivatorNodeRef: function () {}
});
var DragHandle = function () {
  var _a = (0, react_1.useContext)(SortableItemContext),
    attributes = _a.attributes,
    listeners = _a.listeners,
    setActivatorNodeRef = _a.setActivatorNodeRef;
  return react_1.default.createElement("img", __assign({
    ref: setActivatorNodeRef
  }, attributes, listeners, {
    src: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiBhcmlhLWhpZGRlbj0idHJ1ZSIgcm9sZT0iaW1nIiBjbGFzcz0iaWNvbmlmeSBpY29uaWZ5LS1pYyIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBtZWV0IiB2aWV3Qm94PSIwIDAgMjQgMjQiPjxwYXRoIGZpbGw9IiNjY2MiIGQ9Ik0xMSAxOGMwIDEuMS0uOSAyLTIgMnMtMi0uOS0yLTJzLjktMiAyLTJzMiAuOSAyIDJ6bS0yLThjLTEuMSAwLTIgLjktMiAycy45IDIgMiAyczItLjkgMi0ycy0uOS0yLTItMnptMC02Yy0xLjEgMC0yIC45LTIgMnMuOSAyIDIgMnMyLS45IDItMnMtLjktMi0yLTJ6bTYgNGMxLjEgMCAyLS45IDItMnMtLjktMi0yLTJzLTIgLjktMiAycy45IDIgMiAyem0wIDJjLTEuMSAwLTIgLjktMiAycy45IDIgMiAyczItLjkgMi0ycy0uOS0yLTItMnptMCA2Yy0xLjEgMC0yIC45LTIgMnMuOSAyIDIgMnMyLS45IDItMnMtLjktMi0yLTJ6Ij48L3BhdGg+PC9zdmc+DQo=",
    alt: "",
    style: {
      cursor: 'grab'
    }
  }));
};
var SortableItem = function (_a) {
  var column = _a.column,
    onDisplayColumn = _a.onDisplayColumn;
  var _b = (0, sortable_1.useSortable)({
      id: column.key
    }),
    attributes = _b.attributes,
    listeners = _b.listeners,
    setNodeRef = _b.setNodeRef,
    setActivatorNodeRef = _b.setActivatorNodeRef,
    transform = _b.transform,
    transition = _b.transition;
  var style = {
    transform: utilities_1.CSS.Transform.toString(transform),
    transition: transition
  };
  return react_1.default.createElement(SortableItemContext.Provider, {
    value: {
      attributes: attributes !== null && attributes !== void 0 ? attributes : {},
      listeners: listeners !== null && listeners !== void 0 ? listeners : {},
      setActivatorNodeRef: setActivatorNodeRef
    }
  }, react_1.default.createElement("li", {
    ref: setNodeRef,
    style: style
  }, react_1.default.createElement(DragHandle, null), react_1.default.createElement(antd_1.Checkbox, {
    checked: column.display,
    onChange: function (e) {
      onDisplayColumn(column, e.target.checked);
    }
  }, column.title)));
};
var SortableContainer = function (_a) {
  var children = _a.children,
    onSortEnd = _a.onSortEnd;
  var sensors = (0, core_1.useSensors)((0, core_1.useSensor)(core_1.PointerSensor));
  var items = (0, react_1.useMemo)(function () {
    var childArr = react_1.default.Children.toArray(children);
    return childArr.map(function (c) {
      var _a, _b;
      return (_b = (_a = c === null || c === void 0 ? void 0 : c.props) === null || _a === void 0 ? void 0 : _a.column) === null || _b === void 0 ? void 0 : _b.key;
    }).filter(function (k) {
      return k != null;
    });
  }, [children]);
  return react_1.default.createElement(core_1.DndContext, {
    sensors: sensors,
    collisionDetection: core_1.closestCenter,
    onDragEnd: function (_a) {
      var active = _a.active,
        over = _a.over;
      if (!active || !over || active.id === over.id) return;
      var oldIndex = items.indexOf(active.id);
      var newIndex = items.indexOf(over.id);
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        onSortEnd === null || onSortEnd === void 0 ? void 0 : onSortEnd({
          oldIndex: oldIndex,
          newIndex: newIndex
        });
      }
    }
  }, react_1.default.createElement(sortable_1.SortableContext, {
    items: items,
    strategy: sortable_1.verticalListSortingStrategy
  }, react_1.default.createElement("ul", null, children)));
};
/**
 * ColumnSetting
 * @param props
 * @constructor
 */
function ColumnSetting(_a) {
  var columns = _a.columns,
    onShowColumns = _a.onShowColumns,
    onReset = _a.onReset,
    onDisplayColumn = _a.onDisplayColumn,
    onSortEnd = _a.onSortEnd;
  return react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-column-setting")
  }, react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-column-setting-header")
  }, react_1.default.createElement("div", null, react_1.default.createElement(antd_1.Checkbox, {
    checked: columns.every(function (column) {
      return column.display;
    }),
    onChange: function (e) {
      onShowColumns(e.target.checked);
    }
  }, adhere_util_intl_1.default.get('column_display'))), react_1.default.createElement("div", null, react_1.default.createElement("a", {
    onClick: onReset
  }, adhere_util_intl_1.default.get('reset')))), react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-column-setting-body")
  }, react_1.default.createElement(SortableContainer, {
    onSortEnd: function (_a) {
      var oldIndex = _a.oldIndex,
        newIndex = _a.newIndex;
      var changeColumns = (0, array_move_1.arrayMoveImmutable)(__spreadArray([], columns, true), oldIndex, newIndex);
      var map = new Map();
      changeColumns.forEach(function (column, index) {
        map.set(column.key, index);
      });
      onSortEnd(map);
    }
  }, columns.map(function (column) {
    return react_1.default.createElement(SortableItem, {
      key: column.key,
      column: column,
      onDisplayColumn: onDisplayColumn
    });
  }))));
}
ColumnSetting.defaultProps = {
  columns: []
};
ColumnSetting.propTypes = {
  columns: prop_types_1.default.array,
  onShowColumns: prop_types_1.default.func,
  onReset: prop_types_1.default.func,
  onDisplayColumn: prop_types_1.default.func,
  onSortEnd: prop_types_1.default.func
};
exports.default = ColumnSetting;