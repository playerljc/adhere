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
var antd_1 = require("antd");
var dayjs_1 = __importDefault(require("dayjs"));
var react_1 = __importStar(require("react"));
var icons_1 = require("@ant-design/icons");
var adhere_ui_conditionalrender_1 = __importDefault(require("@baifendian/adhere-ui-conditionalrender"));
var adhere_util_1 = __importDefault(require("@baifendian/adhere-util"));
var SearchTable_1 = require("../../../SearchTable");
var EditableRow_1 = require("../EditableRow");
var EventTypes_1 = __importDefault(require("../EventTypes"));
var FormItemGenerator_1 = __importDefault(require("./FormItemGenerator"));
/**
 * EditableCellEdit
 * @description 可编辑单元格的编辑状态
 */
var EditableCellEdit = function (props) {
  var _a;
  var _b = props.editableConfig,
    useTrigger = _b.useTrigger,
    useKeepEdit = _b.useKeepEdit,
    renderSaveTrigger = _b.renderSaveTrigger,
    renderCancelTrigger = _b.renderCancelTrigger,
    onSave = _b.onSave,
    onBeforeCancel = _b.onBeforeCancel,
    dataIndex = _b.dataIndex,
    type = _b.type,
    render = _b.render,
    rules = _b.rules,
    formItemProps = _b.formItemProps;
  var record = props.record,
    rowIndex = props.rowIndex,
    onTriggerChange = props.onTriggerChange;
  var form = (0, react_1.useContext)(EditableRow_1.EditableContext);
  var context = (0, react_1.useContext)(SearchTable_1.SearchTableContext);
  var value = antd_1.Form.useWatch(dataIndex, form);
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
    // 对表单进行校验
    if (onSave) {
      form === null || form === void 0 ? void 0 : form.validateFields().then(function (values) {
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
      });
      return;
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
  /**
   * updateEditorCellData
   * @description 更新单元格的值
   */
  function updateEditorCellData() {
    var _a, _b;
    if (dayjs_1.default.isDayjs(value)) {
      // @ts-ignore
      return (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.updateEditorCellDateData({
        record: record,
        dataIndex: dataIndex,
        value: value
      });
    }
    // @ts-ignore
    return (_b = context === null || context === void 0 ? void 0 : context.context) === null || _b === void 0 ? void 0 : _b.updateEditorCellDate({
      record: record,
      dataIndex: dataIndex,
      value: value
    });
  }
  /**
   * renderFormItem
   */
  function renderFormItem() {
    var _a, _b, _c, _d, _e;
    var childrenProps = adhere_util_1.default.isFunction(props.editableConfig.props) ? (_a = props.editableConfig.props({
      record: record,
      dataIndex: dataIndex,
      rowIndex: rowIndex
    })) !== null && _a !== void 0 ? _a : {} : (_b = props.editableConfig.props) !== null && _b !== void 0 ? _b : {};
    var formItemNodeProps = __assign(__assign({
      autoFocus: !useKeepEdit
    }, childrenProps), EventTypes_1.default.reduce(function (eventCombination, eventType) {
      eventCombination[eventType] = function (e) {
        if (childrenProps[eventType]) {
          childrenProps[eventType](e, {
            form: form,
            dataIndex: dataIndex,
            rowIndex: rowIndex,
            updateEditorCellData: function () {
              return updateEditorCellData();
            }
          });
        }
      };
      return eventCombination;
    }, {}));
    var formItemNode = FormItemGenerator_1.default.render({
      type: type,
      props: formItemNodeProps,
      dictName: props.editableConfig.dictName,
      searchFieldGeneratorProps: props.editableConfig.searchFieldGeneratorProps,
      // renderChildren: props.editableConfig.renderChildren,
      form: form,
      dataIndex: dataIndex,
      rowIndex: rowIndex,
      FieldGeneratorToDict: (_d = (_c = context === null || context === void 0 ? void 0 : context.context) === null || _c === void 0 ? void 0 : _c.props) === null || _d === void 0 ? void 0 : _d.FieldGeneratorToDict
    });
    return (_e = render === null || render === void 0 ? void 0 : render({
      value: record === null || record === void 0 ? void 0 : record[dataIndex],
      record: record,
      dataIndex: dataIndex,
      rowIndex: rowIndex,
      form: form,
      updateEditorCellData: function () {
        return updateEditorCellData();
      },
      children: formItemNode
    })) !== null && _e !== void 0 ? _e : formItemNode;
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
    var _a;
    form === null || form === void 0 ? void 0 : form.setFieldValue(dataIndex,
    // @ts-ignore
    (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.valueToFormItemValue({
      type: type,
      record: record,
      dataIndex: dataIndex
    }));
  }, [(_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.getData()]);
  // useEffect(() => {
  //   form?.setFieldValue(
  //     dataIndex as string,
  //     // @ts-ignore
  //     context?.context?.valueToFormItemValue({
  //       type,
  //       record,
  //       dataIndex,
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
    name: dataIndex,
    rules: targetRules !== null && targetRules !== void 0 ? targetRules : []
  }, formItemProps !== null && formItemProps !== void 0 ? formItemProps : {}), type !== 'custom' && renderFormItem(), type === 'custom' && (render === null || render === void 0 ? void 0 : render({
    value: record === null || record === void 0 ? void 0 : record[dataIndex],
    record: record,
    dataIndex: dataIndex,
    rowIndex: rowIndex,
    form: form,
    updateEditorCellData: function () {
      return updateEditorCellData();
    }
  })))), react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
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
EditableCellEdit.displayName = 'EditableCellEdit';
exports.default = EditableCellEdit;