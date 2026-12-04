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
var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.DragGlobalEffect = void 0;
var classnames_1 = __importDefault(require("classnames"));
var react_1 = require("react");
var react_2 = __importStar(require("react"));
var react_dnd_1 = require("react-dnd");
var Constant_1 = require("../../../Constant");
var SearchTable_1 = require("../../../SearchTable");
var Util_1 = require("../../../Util");
var DragSortRowContext_1 = __importDefault(require("./DragSortRowContext"));
var type = 'DraggableBodyRow';
/**
 * flipRowsAround
 * @description FLIP 动画：在 action 执行前后分别测量 tbody 下所有带 data-row-drag-sort-key
 * 的 <tr>，对位置变化的行通过 transform + transition 平滑过渡。被拖动的行（dragging 类）
 * 不参与 transform，避免影响 react-dnd 的 boundingRect 计算。
 */
function flipRowsAround(tbodyEl, action) {
  var trs = Array.from(tbodyEl.querySelectorAll('tr[data-row-drag-sort-key]'));
  var oldRects = new Map();
  trs.forEach(function (tr) {
    var key = tr.dataset.rowDragSortKey;
    if (!key) return;
    oldRects.set(key, tr.getBoundingClientRect());
  });
  return action().then(function () {
    requestAnimationFrame(function () {
      var newTrs = Array.from(tbodyEl.querySelectorAll('tr[data-row-drag-sort-key]'));
      newTrs.forEach(function (tr) {
        var key = tr.dataset.rowDragSortKey;
        if (!key) return;
        var oldRect = oldRects.get(key);
        if (!oldRect) return;
        var newRect = tr.getBoundingClientRect();
        var dx = oldRect.left - newRect.left;
        var dy = oldRect.top - newRect.top;
        if (dx === 0 && dy === 0) return;
        if (tr.classList.contains("".concat(SearchTable_1.selectorPrefix, "-row-drag-sort-dragging"))) return;
        tr.style.transition = 'none';
        tr.style.transform = "translate(".concat(dx, "px, ").concat(dy, "px)");
        requestAnimationFrame(function () {
          tr.style.transition = 'transform 0.2s ease';
          tr.style.transform = '';
          var onEnd = function () {
            tr.style.transition = '';
            tr.style.transform = '';
            tr.removeEventListener('transitionend', onEnd);
          };
          tr.addEventListener('transitionend', onEnd);
        });
      });
    });
  });
}
function ProviderWrapper(_a) {
  var value = _a.value,
    children = _a.children;
  return react_2.default.createElement(DragSortRowContext_1.default.Provider, {
    value: value
  }, children);
}
/**
 * DragSortRow
 * @description 行编辑
 *
 * record: any;
 * rowIndex: number;
 * columns: any[];
 */
var DragSortRow = function (_a) {
  var _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
  var rowIndex = _a.rowIndex,
    rowConfig = _a.rowConfig,
    record = _a.record,
    columns = _a.columns;
  var context = (0, react_2.useContext)(SearchTable_1.SearchTableContext);
  var isUseHandlerDrag = (0, react_1.useMemo)(function () {
    function loop(_columns) {
      var _a;
      var result = false;
      for (var i = 0; i < _columns.length; i++) {
        var column = _columns[i];
        if (column.key === Constant_1.DRAG_SORT_ROW_COLUMN_KEY) {
          result = true;
          break;
        } else {
          if (column.children) {
            result = loop((_a = column.children) !== null && _a !== void 0 ? _a : []);
            if (result) {
              break;
            }
          }
        }
      }
      return result;
    }
    return loop(columns);
  }, [columns]);
  var _r = (0, react_1.useState)(!isUseHandlerDrag),
    canDrag = _r[0],
    setCanDrag = _r[1];
  var ref = (0, react_2.useRef)(null);
  // sort 模式下，hover 阶段实时调用 moveRow 时的异步锁，防止 dispatch / setState
  // 还未完成时被重复触发同一次换位
  var isMovingRef = (0, react_2.useRef)(false);
  var dragArr;
  var dropArr;
  var defaultRowDragSortConfig = {
    type: type,
    dropOverDownwardClassName: "".concat(SearchTable_1.selectorPrefix, "-row-drag-sort-drop-over-downward"),
    dropOverUpwardClasName: "".concat(SearchTable_1.selectorPrefix, "-row-drag-sort-drop-over-upward"),
    /**
     * dragConfig
     * @description 拖
     */
    dragConfig: function () {
      return {
        type: rowDragSortConfig.type,
        item: {
          index: rowIndex,
          record: record
        },
        collect: function (monitor) {
          return {
            isDragging: monitor.isDragging()
          };
        },
        canDrag: function () {
          return canDrag;
        }
      };
    },
    /**
     * dropConfig
     * @description 方
     */
    dropConfig: function () {
      return {
        accept: rowDragSortConfig.type,
        collect: function (monitor) {
          var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
          var dragIndex = ((_a = monitor.getItem()) !== null && _a !== void 0 ? _a : {}).index;
          // 解析有效的拖拽模式：行级 dragSortType 优先于表级 getDragSortType()，最终回退到 'swap'
          var dragSortType = (_f = (_c = (_b = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _b === void 0 ? void 0 : _b.dragSortType) !== null && _c !== void 0 ? _c :
          // @ts-ignore
          (_e = (_d = context === null || context === void 0 ? void 0 : context.context) === null || _d === void 0 ? void 0 : _d.getDragSortType) === null || _e === void 0 ? void 0 : _e.call(_d)) !== null && _f !== void 0 ? _f : 'swap';
          // sort 模式下，行已经物理位移，不再叠加上下边框线提示
          var dropClassName = dragSortType === 'sort' ? '' : dragIndex < rowIndex ? rowDragSortConfig.dropOverDownwardClassName : rowDragSortConfig.dropOverUpwardClasName;
          return __assign({
            isOver: monitor.isOver(),
            dropClassName: dropClassName
          }, (_k = (_j = (_h = (_g = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _g === void 0 ? void 0 : _g.dropHooks) === null || _h === void 0 ? void 0 : _h.collect) === null || _j === void 0 ? void 0 : _j.call(_h, monitor)) !== null && _k !== void 0 ? _k : {});
        },
        hover: function (item, monitor) {
          var _a, _b, _c, _d, _e, _f, _g;
          if (!ref.current) return;
          var dragSortType = (_e = (_b = (_a = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _a === void 0 ? void 0 : _a.dragSortType) !== null && _b !== void 0 ? _b :
          // @ts-ignore
          (_d = (_c = context === null || context === void 0 ? void 0 : context.context) === null || _c === void 0 ? void 0 : _c.getDragSortType) === null || _d === void 0 ? void 0 : _d.call(_c)) !== null && _e !== void 0 ? _e : 'swap';
          // 仅 sort 模式启用 hover 实时换位
          if (dragSortType !== 'sort') return;
          // @ts-ignore
          var dataSource = (_f = context === null || context === void 0 ? void 0 : context.context) === null || _f === void 0 ? void 0 : _f.getData();
          var rowKey = (_g = context === null || context === void 0 ? void 0 : context.context) === null || _g === void 0 ? void 0 : _g.getRowKey();
          if (!dataSource || !rowKey) return;
          // 同一行不处理
          if (item.record[rowKey] === record[rowKey]) return;
          // 仅同层级兄弟可重排
          if (!(0, Util_1.isSameLevel)({
            dataSource: dataSource,
            rowKey: rowKey,
            sourceId: record[rowKey],
            targetId: item.record[rowKey]
          })) {
            return;
          }
          // 中线检测：跨过悬停行垂直中线才触发，避免抖动
          var hoverBoundingRect = ref.current.getBoundingClientRect();
          var hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
          var clientOffset = monitor.getClientOffset();
          if (!clientOffset) return;
          var hoverClientY = clientOffset.y - hoverBoundingRect.top;
          // 计算 drag/hover 在兄弟数组中的相对索引（用于方向判断）
          var siblings = (0, Util_1.findBrother)(dataSource, rowKey, item.record[rowKey]);
          var dragIndex = siblings.findIndex(function (r) {
            return r[rowKey] === item.record[rowKey];
          });
          var hoverIndex = siblings.findIndex(function (r) {
            return r[rowKey] === record[rowKey];
          });
          if (dragIndex === -1 || hoverIndex === -1 || dragIndex === hoverIndex) return;
          if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
          if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;
          // 异步锁：防止 dispatch / setState 还未完成时重复触发
          if (isMovingRef.current) return;
          isMovingRef.current = true;
          // FLIP 动画：测量重渲染前后 tbody 中各兄弟行的位置并平滑过渡
          var tbodyEl = ref.current.parentElement;
          var move = function () {
            var _a;
            // @ts-ignore
            var r = (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.moveRow(item.record, record, 'sort');
            return r && typeof r.then === 'function' ? r : Promise.resolve();
          };
          var flipPromise = tbodyEl ? flipRowsAround(tbodyEl, move) : move();
          flipPromise.finally(function () {
            isMovingRef.current = false;
          });
        },
        drop: function (item) {
          var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
          // @ts-ignore
          var dataSource = (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.getData();
          var rowKey = (_b = context === null || context === void 0 ? void 0 : context.context) === null || _b === void 0 ? void 0 : _b.getRowKey();
          // 解析有效的拖拽模式：行级 dragSortType 优先于表级 getDragSortType()，最终回退到 'swap'
          var dragSortType = (_g = (_d = (_c = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _c === void 0 ? void 0 : _c.dragSortType) !== null && _d !== void 0 ? _d :
          // @ts-ignore
          (_f = (_e = context === null || context === void 0 ? void 0 : context.context) === null || _e === void 0 ? void 0 : _e.getDragSortType) === null || _f === void 0 ? void 0 : _f.call(_e)) !== null && _g !== void 0 ? _g : 'swap';
          // sort 模式：hover 阶段已经实时换位完成，drop 只触发用户钩子，不再调用 moveRow
          if (dragSortType === 'sort') {
            (_k = (_j = (_h = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _h === void 0 ? void 0 : _h.dropHooks) === null || _j === void 0 ? void 0 : _j.drop) === null || _k === void 0 ? void 0 : _k.call(_j, {
              sourceRecord: item.record,
              targetRecord: record,
              item: item
            });
            return;
          }
          // swap 模式：保持原逻辑
          if ((0, Util_1.isSameLevel)({
            dataSource: dataSource,
            rowKey: rowKey,
            sourceId: record[rowKey],
            targetId: item.record[rowKey]
          })) {
            if ((_m = (_l = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _l === void 0 ? void 0 : _l.dropHooks) === null || _m === void 0 ? void 0 : _m.drop) {
              (_p = (_o = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _o === void 0 ? void 0 : _o.dropHooks) === null || _p === void 0 ? void 0 : _p.drop({
                sourceRecord: item.record,
                targetRecord: record,
                item: item
              }).then(function () {
                var _a;
                // @ts-ignore
                (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.moveRow(item.record, record, dragSortType);
              });
            } else {
              // @ts-ignore
              (_q = context === null || context === void 0 ? void 0 : context.context) === null || _q === void 0 ? void 0 : _q.moveRow(item.record, record, dragSortType);
            }
          }
        }
      };
    }
  };
  var rowDragSortConfig = __assign(__assign({}, defaultRowDragSortConfig), (_c = (_b = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _b === void 0 ? void 0 : _b.override) !== null && _c !== void 0 ? _c : {});
  var defaultDragConfig = defaultRowDragSortConfig.dragConfig();
  var defaultDropConfig = defaultRowDragSortConfig.dropConfig();
  if ((_e = (_d = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _d === void 0 ? void 0 : _d.override) === null || _e === void 0 ? void 0 : _e.dragConfig) {
    rowDragSortConfig.dragConfig = Object.assign(defaultDragConfig, (_j = (_h = (_g = (_f = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _f === void 0 ? void 0 : _f.override) === null || _g === void 0 ? void 0 : _g.dragConfig) === null || _h === void 0 ? void 0 : _h.call(_g, defaultDragConfig)) !== null && _j !== void 0 ? _j : {});
  } else {
    rowDragSortConfig.dragConfig = defaultRowDragSortConfig.dragConfig();
  }
  if ((_l = (_k = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _k === void 0 ? void 0 : _k.override) === null || _l === void 0 ? void 0 : _l.dropConfig) {
    rowDragSortConfig.dropConfig = Object.assign(defaultDropConfig, (_q = (_p = (_o = (_m = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _m === void 0 ? void 0 : _m.override) === null || _o === void 0 ? void 0 : _o.dropConfig) === null || _p === void 0 ? void 0 : _p.call(_o, defaultDropConfig)) !== null && _q !== void 0 ? _q : {});
  } else {
    rowDragSortConfig.dropConfig = defaultRowDragSortConfig.dropConfig();
  }
  var drag;
  var isOver, dropClassName, drop;
  try {
    dragArr = (0, react_dnd_1.useDrag)(rowDragSortConfig.dragConfig);
    drag = dragArr[1];
    dropArr /*[{ isOver, dropClassName }, drop]*/ = (0, react_dnd_1.useDrop)(rowDragSortConfig.dropConfig);
    isOver = dropArr[0].isOver;
    dropClassName = dropArr[0].dropClassName;
    drop = dropArr[1];
    drop(drag(ref));
  } catch (e) {
    console.log(e);
  }
  return function (trREL) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    var defaultStyle = {
      cursor: 'canDrag' in rowDragSortConfig.dragConfig && !rowDragSortConfig.dragConfig.canDrag() ? 'no-drop' : 'move'
    };
    // 解析当前 sort 类型，用于 ghost / hover-target / data 属性
    var dragSortTypeForRender = (_e = (_b = (_a = rowConfig === null || rowConfig === void 0 ? void 0 : rowConfig.$rowDragSort) === null || _a === void 0 ? void 0 : _a.dragSortType) !== null && _b !== void 0 ? _b :
    // @ts-ignore
    (_d = (_c = context === null || context === void 0 ? void 0 : context.context) === null || _c === void 0 ? void 0 : _c.getDragSortType) === null || _d === void 0 ? void 0 : _d.call(_c)) !== null && _e !== void 0 ? _e : 'swap';
    var isSortMode = dragSortTypeForRender === 'sort';
    var isDragging = !!((_f = dragArr === null || dragArr === void 0 ? void 0 : dragArr[0]) === null || _f === void 0 ? void 0 : _f.isDragging);
    // FLIP 追踪用的 rowKey 标记（仅 sort 模式输出，避免影响 swap 模式）
    // @ts-ignore
    var rowKeyName = (_h = (_g = context === null || context === void 0 ? void 0 : context.context) === null || _g === void 0 ? void 0 : _g.getRowKey) === null || _h === void 0 ? void 0 : _h.call(_g);
    var dataRowKey = isSortMode && rowKeyName ? (_j = record === null || record === void 0 ? void 0 : record[rowKeyName]) !== null && _j !== void 0 ? _j : '' : undefined;
    return react_2.default.createElement(ProviderWrapper, {
      value: {
        dragResult: dragArr,
        dropResult: dropArr,
        setCanDrag: setCanDrag
      }
    }, Array.isArray(trREL.props.children) ? react_2.default.createElement("tr", __assign({
      ref: ref
    }, trREL.props, {
      "data-row-drag-sort-key": dataRowKey,
      style: __assign(__assign({}, defaultStyle), (_k = trREL.props.style) !== null && _k !== void 0 ? _k : {}),
      className: (0, classnames_1.default)(trREL.props.className, isOver ? dropClassName : '', isSortMode && isDragging && "".concat(SearchTable_1.selectorPrefix, "-row-drag-sort-dragging"), isSortMode && isOver && "".concat(SearchTable_1.selectorPrefix, "-row-drag-sort-hover-target"))
    }), trREL.props.children) : trREL.props.children);
  };
};
/**
 * DragGlobalEffect
 * @description 拖拽期间为 body 切换 grabbing className，实现全局 grabbing 光标 + 文本不可选。
 * 必须放在 DndProvider 内部使用（依赖 useDragLayer）。
 */
var DragGlobalEffect = function () {
  var isAnyDragging = (0, react_dnd_1.useDragLayer)(function (monitor) {
    return monitor.isDragging();
  });
  (0, react_1.useEffect)(function () {
    var cls = "".concat(SearchTable_1.selectorPrefix, "-row-drag-sort-grabbing");
    if (isAnyDragging) {
      document.body.classList.add(cls);
    } else {
      document.body.classList.remove(cls);
    }
    return function () {
      return document.body.classList.remove(cls);
    };
  }, [isAnyDragging]);
  return null;
};
exports.DragGlobalEffect = DragGlobalEffect;
exports.default = DragSortRow;