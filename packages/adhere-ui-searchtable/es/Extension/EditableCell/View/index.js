"use strict";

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
var react_1 = __importDefault(require("react"));
var icons_1 = require("@ant-design/icons");
var SearchTable_1 = require("../../../SearchTable");
/**
 * EditableCellViewProps
 * @description 可编辑单元格的查看状态
 */
var EditableCellView = function (props) {
  var record = props.record,
    column = props.column,
    rowIndex = props.rowIndex,
    columns = props.columns,
    editableConfig = props.editableConfig,
    onTriggerChange = props.onTriggerChange,
    restProps = __rest(props, ["record", "column", "rowIndex", "columns", "editableConfig", "onTriggerChange"]);
  var useTrigger = editableConfig.useTrigger,
    renderToEditTrigger = editableConfig.renderToEditTrigger,
    dataIndex = editableConfig.dataIndex,
    onBeforeToEdit = editableConfig.onBeforeToEdit;
  // 不使用句柄则返回原始组件
  if (!useTrigger) {
    // @ts-ignore
    return react_1.default.createElement(react_1.default.Fragment, null, restProps === null || restProps === void 0 ? void 0 : restProps.children);
  }
  /**
   * renderTrigger
   * @description 渲染句柄
   */
  function renderTrigger() {
    return react_1.default.createElement(icons_1.EditOutlined, null);
  }
  /**
   * onTrigger
   * @description 点击了句柄
   */
  function onTrigger() {
    var _a;
    if (onBeforeToEdit) {
      (_a = onBeforeToEdit({
        value: record[dataIndex],
        record: record,
        dataIndex: dataIndex,
        rowIndex: rowIndex
      })) === null || _a === void 0 ? void 0 : _a.then(function () {
        return onTriggerChange === null || onTriggerChange === void 0 ? void 0 : onTriggerChange();
      });
      return;
    }
    onTriggerChange === null || onTriggerChange === void 0 ? void 0 : onTriggerChange();
  }
  return react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-editable-cell-view")
  }, react_1.default.createElement("div", {
    className: (0, classnames_1.default)("".concat(SearchTable_1.selectorPrefix, "-editable-cell-view-inner"), 'ellipsis' in column && column.ellipsis ? "".concat(SearchTable_1.selectorPrefix, "-editable-cell-view-inner-ellipsis") : '')
  },
  // @ts-ignore
  restProps === null || restProps === void 0 ? void 0 : restProps.children), react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-editable-cell-view-trigger")
  }, react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-editable-cell-view-trigger-inner"),
    onClick: onTrigger
  }, !!renderToEditTrigger && (renderToEditTrigger === null || renderToEditTrigger === void 0 ? void 0 : renderToEditTrigger({
    value: record === null || record === void 0 ? void 0 : record[dataIndex],
    record: record,
    dataIndex: dataIndex,
    rowIndex: rowIndex
  })), !renderToEditTrigger && renderTrigger())));
};
EditableCellView.displayName = 'EditableCellView';
exports.default = EditableCellView;