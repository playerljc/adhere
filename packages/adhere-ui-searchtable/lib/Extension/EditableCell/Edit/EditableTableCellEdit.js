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
var react_1 = __importStar(require("react"));
var icons_1 = require("@ant-design/icons");
var adhere_ui_conditionalrender_1 = __importDefault(require("@baifendian/adhere-ui-conditionalrender"));
var adhere_util_1 = __importDefault(require("@baifendian/adhere-util"));
var SearchTable_1 = require("../../../SearchTable");
var FormItemGenerator_1 = __importDefault(require("./FormItemGenerator"));
/**
 * EditableTableCellEdit
 * @description 表格可编辑单元格的编辑状态
 */
var EditableTableCellEdit = function (props) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _j;
  var _k = props.editableConfig,
    useTrigger = _k.useTrigger,
    useKeepEdit = _k.useKeepEdit,
    renderSaveTrigger = _k.renderSaveTrigger,
    renderCancelTrigger = _k.renderCancelTrigger,
    onSave = _k.onSave,
    onBeforeCancel = _k.onBeforeCancel,
    dataIndex = _k.dataIndex,
    type = _k.type,
    render = _k.render,
    rules = _k.rules,
    formItemProps = _k.formItemProps;
  var record = props.record,
    rowIndex = props.rowIndex,
    onTriggerChange = props.onTriggerChange;
  var context = (0, react_1.useContext)(SearchTable_1.SearchTableContext);
  var nameItemPath = [(_d = (_c = (_b = (_a = context === null || context === void 0 ? void 0 : context.editable) === null || _a === void 0 ? void 0 : _a.tableEditable) === null || _b === void 0 ? void 0 : _b.formList) === null || _c === void 0 ? void 0 : _c.fields[rowIndex]) === null || _d === void 0 ? void 0 : _d.name, dataIndex];
  var namePath = __spreadArray(['dataSource'], nameItemPath, true);
  var value = antd_1.Form.useWatch(namePath, (_f = (_e = context === null || context === void 0 ? void 0 : context.editable) === null || _e === void 0 ? void 0 : _e.tableEditable) === null || _f === void 0 ? void 0 : _f.form);
  /**
   * renderDefaultSaveTrigger
   * @description 渲染缺省的保存句柄
   */
  function renderDefaultSaveTrigger() {
    return react_1.default.createElement(icons_1.CheckOutlined, null);
  }
  /**
   * renderDefaultCancelTrigger
   * @description 渲染缺省的取消句柄
   */
  function renderDefaultCancelTrigger() {
    return react_1.default.createElement(icons_1.CloseOutlined, null);
  }
  /**
   * onSaveTrigger
   * @description 点击了保存句柄
   */
  function onSaveTrigger() {
    var _a, _b, _c, _d, _e, _f;
    if (onSave) {
      // 对表单进行校验
      (_f = (_e = (_d = (_c = (_b = (_a = context === null || context === void 0 ? void 0 : context.editable) === null || _a === void 0 ? void 0 : _a.tableEditable) === null || _b === void 0 ? void 0 : _b.form) === null || _c === void 0 ? void 0 : _c.validateFields) === null || _d === void 0 ? void 0 : _d.call(_c)) === null || _e === void 0 ? void 0 : _e.then) === null || _f === void 0 ? void 0 : _f.call(_e, function (values) {
        var _a;
        (_a = onSave({
          value: value,
          values: values,
          record: record,
          dataIndex: dataIndex,
          rowIndex: rowIndex
        })) === null || _a === void 0 ? void 0 : _a.then(function () {
          return onTriggerChange === null || onTriggerChange === void 0 ? void 0 : onTriggerChange();
        });
        return;
      });
    }
    onTriggerChange === null || onTriggerChange === void 0 ? void 0 : onTriggerChange();
  }
  /**
   * onCancelTrigger
   * @description 点击了cancel句柄
   */
  function onCancelTrigger() {
    var _a;
    if (onBeforeCancel) {
      (_a = onBeforeCancel({
        value: value,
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
  function renderFormItem() {
    var _a, _b, _c, _d, _e, _f;
    var childrenProps = adhere_util_1.default.isFunction(props.editableConfig.props) ? (_a = props.editableConfig.props({
      record: record,
      dataIndex: dataIndex,
      rowIndex: rowIndex
    })) !== null && _a !== void 0 ? _a : {} : (_b = props.editableConfig.props) !== null && _b !== void 0 ? _b : {};
    return FormItemGenerator_1.default.render({
      type: type,
      props: __assign({
        autoFocus: !useKeepEdit
      }, childrenProps),
      dictName: props.editableConfig.dictName,
      // renderChildren: props.editableConfig.renderChildren,
      form: (_d = (_c = context === null || context === void 0 ? void 0 : context.editable) === null || _c === void 0 ? void 0 : _c.tableEditable) === null || _d === void 0 ? void 0 : _d.form,
      dataIndex: dataIndex,
      rowIndex: rowIndex,
      FieldGeneratorToDict: (_f = (_e = context === null || context === void 0 ? void 0 : context.context) === null || _e === void 0 ? void 0 : _e.props) === null || _f === void 0 ? void 0 : _f.FieldGeneratorToDict
    }); /*render
        ? render({
          value: record?.[dataIndex as string],
          record,
          dataIndex,
          rowIndex,
          form: context?.editable?.tableEditable?.form as FormInstance,
          children: formItemNode,
        })
        : formItemNode;*/
  }
  var targetRules = (0, react_1.useMemo)(function () {
    if (adhere_util_1.default.isFunction(rules)) {
      return rules({
        record: record,
        value: value,
        rowIndex: rowIndex,
        dataIndex: dataIndex
      });
    }
    return rules;
  }, [rules, record, value, rowIndex, dataIndex]);
  (0, react_1.useEffect)(function () {
    var _a, _b, _c, _d, _e;
    (_c = (_b = (_a = context === null || context === void 0 ? void 0 : context.editable) === null || _a === void 0 ? void 0 : _a.tableEditable) === null || _b === void 0 ? void 0 : _b.form) === null || _c === void 0 ? void 0 : _c.setFieldValue(namePath,
    // @ts-ignore
    (_e = (_d = context === null || context === void 0 ? void 0 : context.context) === null || _d === void 0 ? void 0 : _d.valueToFormItemValue) === null || _e === void 0 ? void 0 : _e.call(_d, {
      type: type,
      record: record,
      dataIndex: dataIndex
    }));
  }, [(_g = context === null || context === void 0 ? void 0 : context.context) === null || _g === void 0 ? void 0 : _g.getData()]);
  // useEffect(() => {
  //   context?.editable?.tableEditable?.form?.setFieldValue(
  //     namePath,
  //     // @ts-ignore
  //     context?.context?.valueToFormItemValue?.({
  //       type,
  //       record,
  //       dataIndex: dataIndex as string,
  //     }),
  //   );
  // }, [record?.[dataIndex as string]]);
  return react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-editable-cell-edit")
  }, react_1.default.createElement("div", {
    className: "".concat(SearchTable_1.selectorPrefix, "-editable-cell-edit-inner")
  }, react_1.default.createElement(antd_1.Form.Item
  // initialValue={record[dataIndex as string]}
  , __assign({
    // initialValue={record[dataIndex as string]}
    name: nameItemPath,
    rules: targetRules
  }, formItemProps !== null && formItemProps !== void 0 ? formItemProps : {}), type !== 'custom' ? renderFormItem() : render === null || render === void 0 ? void 0 : render({
    value: record === null || record === void 0 ? void 0 : record[dataIndex],
    record: record,
    dataIndex: dataIndex,
    rowIndex: rowIndex,
    form: (_j = (_h = context === null || context === void 0 ? void 0 : context.editable) === null || _h === void 0 ? void 0 : _h.tableEditable) === null || _j === void 0 ? void 0 : _j.form
  }))), react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
    conditional: !!useTrigger && !useKeepEdit
  }, function () {
    return react_1.default.createElement("div", {
      className: "".concat(SearchTable_1.selectorPrefix, "-editable-cell-edit-trigger")
    }, react_1.default.createElement("div", {
      className: "".concat(SearchTable_1.selectorPrefix, "-editable-cell-edit-trigger-inner")
    }, react_1.default.createElement("div", {
      className: "".concat(SearchTable_1.selectorPrefix, "-editable-cell-edit-trigger-save"),
      onClick: onSaveTrigger
    }, !!renderSaveTrigger && (renderSaveTrigger === null || renderSaveTrigger === void 0 ? void 0 : renderSaveTrigger({
      value: record === null || record === void 0 ? void 0 : record[dataIndex],
      record: record,
      dataIndex: dataIndex,
      rowIndex: rowIndex
    })), !renderSaveTrigger && renderDefaultSaveTrigger()), react_1.default.createElement("div", {
      className: "".concat(SearchTable_1.selectorPrefix, "-editable-cell-edit-trigger-cancel"),
      onClick: onCancelTrigger
    }, !!renderCancelTrigger && (renderCancelTrigger === null || renderCancelTrigger === void 0 ? void 0 : renderCancelTrigger({
      value: record === null || record === void 0 ? void 0 : record[dataIndex],
      record: record,
      dataIndex: dataIndex,
      rowIndex: rowIndex
    })), !renderCancelTrigger && renderDefaultCancelTrigger())));
  }));
};
EditableTableCellEdit.displayName = 'EditableTableCellEdit';
exports.default = EditableTableCellEdit;