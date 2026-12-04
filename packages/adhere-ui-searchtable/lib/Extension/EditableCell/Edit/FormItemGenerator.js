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
var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
// import { ColorPicker, Input, InputNumber, Rate, Slider, Switch } from 'antd';
var antd_1 = require("antd");
var react_1 = __importDefault(require("react"));
var adhere_ui_anthoc_1 = require("@baifendian/adhere-ui-anthoc");
// const { FormItemGeneratorToDict } = FieldGeneratorToDict;
var TextArea = adhere_ui_anthoc_1.Input.TextArea;
exports.default = {
  /**
   * render
   * @description 对表单控件进行渲染
   * @param type 控件类型
   // * @param renderChildren 渲染孩子
   * @param props 控件的props
   * @param dictName distName
   * @param form 表单的form实例
   * @param FieldGeneratorToDict
   */
  render: function (_a) {
    var _b;
    var type = _a.type,
      // renderChildren,
      props = _a.props,
      dictName = _a.dictName,
      searchFieldGeneratorProps = _a.searchFieldGeneratorProps,
      // form,
      // dataIndex,
      // rowIndex,
      FieldGeneratorToDict = _a.FieldGeneratorToDict;
    var defaultProps = {
      autoFocus: true,
      zIndex: 1051
    };
    var renderInput = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.Input, __assign({
        showCount: false
      }, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderTextArea = function () {
      return react_1.default.createElement(TextArea, __assign({
        showCount: false
      }, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumber = function () {
      return react_1.default.createElement(antd_1.InputNumber, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal1 = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal1, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNegativeNumberDecimal1 = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal1.InputNegativeNumberDecimal1, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputPositiveNumberDecimal1 = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal1.InputPositiveNumberDecimal1, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal1French = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal1.InputNumberDecimal1French, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal1German = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal1.InputNumberDecimal1German, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal1International = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal1.InputNumberDecimal1International, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal1US = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal1.InputNumberDecimal1US, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal2 = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal2, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNegativeNumberDecimal2 = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal2.InputNegativeNumberDecimal2, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputPositiveNumberDecimal2 = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal2.InputPositiveNumberDecimal2, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal2French = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal2.InputNumberDecimal2French, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal2German = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal2.InputNumberDecimal2German, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal2International = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal2.InputNumberDecimal2International, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberDecimal2US = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberDecimal2.InputNumberDecimal2US, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberInteger = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberInteger, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNegativeNumberInteger = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberInteger.InputNegativeNumberInteger, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputPositiveNumberInteger = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberInteger.InputPositiveNumberInteger, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberIntegerFrench = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberInteger.InputNumberIntegerFrench, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberIntegerGerman = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberInteger.InputNumberIntegerGerman, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberIntegerInternational = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberInteger.InputNumberIntegerInternational, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderInputNumberIntegerUS = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.InputNumberInteger.InputNumberIntegerUS, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderDatePicker = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.DatePicker, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderBirthdayPicker = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.DatePicker.BirthdayPicker, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderBoundedTimePicker = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.DatePicker.BoundedTimePicker, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderTimePicker = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.TimePicker, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderRangePicker = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.RangePicker, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderSlider = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.Slider, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderSliderRange = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.Slider, __assign({
        range: true
      }, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderRate = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.Rate, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderColorPicker = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.ColorPicker, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderSwitch = function () {
      return react_1.default.createElement(adhere_ui_anthoc_1.Switch, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var renderDict = function () {
      if (!dictName) return null;
      var Component = FieldGeneratorToDict.Components[dictName];
      if (searchFieldGeneratorProps) {
        Component = Component(searchFieldGeneratorProps);
      }
      // if (dictName?.indexOf('CustomFormItem') !== -1) {
      //   return (
      //     <Component {...defaultProps} {...(props ?? {})}>
      //       {(data) => renderChildren?.(data)}
      //     </Component>
      //   );
      // }
      return react_1.default.createElement(Component, __assign({}, defaultProps, props !== null && props !== void 0 ? props : {}));
    };
    var typeMap = new Map([
    // ['select', renderSelect],
    // ['multiSelect', renderMultiSelect],
    // ['checkAllMultiSelect', renderCheckAllMultiSelect],
    //
    // ['autoCompleteSelect', renderAutoCompleteSelect],
    // ['autoCompleteSelectMulti', renderAutoCompleteSelectMulti],
    // ['autoCompleteSelectCheckAllMulti', renderAutoCompleteSelectCheckAllMulti],
    //
    // ['radioHorizontal', renderRadioHorizontal],
    // ['radioButton', renderRadioButton],
    // ['radioSelect', renderRadioSelect],
    // ['radioCustom', renderRadioCustom],
    //
    // ['checkBoxHorizontal', renderCheckBoxHorizontal],
    // ['checkBoxCheckAllHorizontal', renderCheckBoxCheckAllHorizontal],
    // ['checkboxSelect', renderCheckboxSelect],
    // ['checkBoxCheckAllSelect', renderCheckBoxCheckAllSelect],
    // ['checkBoxCustom', renderCheckBoxCustom],
    // ['checkBoxCheckAllCustom', renderCheckBoxCheckAllCustom],
    //
    // ['transferSelect', renderTransferSelect],
    //
    // ['tableSelect', renderTableSelect],
    // ['tableMultiSelect', renderTableMultiSelect],
    // ['tablePagingSelect', renderTablePagingSelect],
    // ['tablePagingMultiSelect', renderTablePagingMultiSelect],
    //
    // ['listSelect', renderListSelect],
    // ['listMultiSelect', renderListMultiSelect],
    // ['listPagingSelect', renderListPagingSelect],
    // ['listPagingMultiSelect', renderListPagingMultiSelect],
    //
    // ['treeSelect', renderTreeSelect],
    // ['treeMultiSelect', renderTreeMultiSelect],
    // ['treeSelectLeaf', renderTreeSelectLeaf],
    // ['treeMultiSelectLeaf', renderTreeMultiSelectLeaf],
    //
    // ['cascaderSelect', renderCascaderSelect],
    // ['cascaderMultiSelect', renderCascaderMultiSelect],
    // ['cascaderSelectLeaf', renderCascaderSelectLeaf],
    // ['cascaderMultiSelectLeaf', renderCascaderMultiSelectLeaf],
    ['dict', renderDict], ['input', renderInput], ['textArea', renderTextArea], ['inputNumber', renderInputNumber], ['inputNumberDecimal1', renderInputNumberDecimal1], ['inputNegativeNumberDecimal1', renderInputNegativeNumberDecimal1], ['inputPositiveNumberDecimal1', renderInputPositiveNumberDecimal1], ['inputNumberDecimal1French', renderInputNumberDecimal1French], ['inputNumberDecimal1German', renderInputNumberDecimal1German], ['inputNumberDecimal1International', renderInputNumberDecimal1International], ['inputNumberDecimal1US', renderInputNumberDecimal1US], ['inputNumberDecimal2', renderInputNumberDecimal2], ['inputNegativeNumberDecimal2', renderInputNegativeNumberDecimal2], ['inputPositiveNumberDecimal2', renderInputPositiveNumberDecimal2], ['inputNumberDecimal2French', renderInputNumberDecimal2French], ['inputNumberDecimal2German', renderInputNumberDecimal2German], ['inputNumberDecimal2International', renderInputNumberDecimal2International], ['inputNumberDecimal2US', renderInputNumberDecimal2US], ['inputNumberInteger', renderInputNumberInteger], ['inputNegativeNumberInteger', renderInputNegativeNumberInteger], ['inputPositiveNumberInteger', renderInputPositiveNumberInteger], ['inputNumberIntegerFrench', renderInputNumberIntegerFrench], ['inputNumberIntegerGerman', renderInputNumberIntegerGerman], ['inputNumberIntegerInternational', renderInputNumberIntegerInternational], ['inputNumberIntegerUS', renderInputNumberIntegerUS], ['datePicker', renderDatePicker], ['birthdayPicker', renderBirthdayPicker], ['boundedTimePicker', renderBoundedTimePicker], ['timePicker', renderTimePicker], ['rangePicker', renderRangePicker], ['slider', renderSlider], ['sliderRange', renderSliderRange], ['rate', renderRate], ['switch', renderSwitch], ['colorPicker', renderColorPicker]]);
    return (_b = typeMap.get(type)) === null || _b === void 0 ? void 0 : _b();
  }
};