"use strict";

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
var classnames_1 = __importDefault(require("classnames"));
var react_1 = __importStar(require("react"));
var adhere_ui_conditionalrender_1 = __importDefault(require("@baifendian/adhere-ui-conditionalrender"));
var adhere_util_intl_1 = __importDefault(require("@baifendian/adhere-util-intl"));
var SearchTable_1 = require("../../../SearchTable");
/**
 * EditableTableControl
 * @description 编辑表格的控制器
 * @param className
 * @param styles
 * @param renderEditorTable
 * @param renderSave
 * @param renderCancel
 * @param rowKey
 * @param onEditor
 * @param onSave
 */
var EditableTableControl = function (_a) {
  var className = _a.className,
    styles = _a.styles,
    renderEditorTable = _a.renderEditorTable,
    renderSave = _a.renderSave,
    renderCancel = _a.renderCancel,
    onEditor = _a.onEditor,
    onSave = _a.onSave;
  var context = (0, react_1.useContext)(SearchTable_1.SearchTableContext);
  var renderDefaultSave = (0, react_1.useCallback)(function () {
    return react_1.default.createElement("a", null, adhere_util_intl_1.default.get('save'));
  }, []);
  var renderDefaultCancel = (0, react_1.useCallback)(function () {
    return react_1.default.createElement("a", null, adhere_util_intl_1.default.get('cancel'));
  }, []);
  var renderDefaultEditorTable = (0, react_1.useCallback)(function () {
    return react_1.default.createElement("a", null, adhere_util_intl_1.default.get('edit_table'));
  }, []);
  var validateFieldsSuccess = (0, react_1.useCallback)(function (values) {
    if (onSave) {
      return onSave(values.dataSource).then(function () {
        return updateEditorCellTableData(values.dataSource);
      });
    }
    return updateEditorCellTableData(values.dataSource);
  }, []);
  var _onEditor = (0, react_1.useCallback)(function () {
    var _a;
    if (onEditor) {
      (_a = onEditor === null || onEditor === void 0 ? void 0 : onEditor()) === null || _a === void 0 ? void 0 : _a.then(function () {
        return updateTableEdit();
      });
      return;
    }
    updateTableEdit();
  }, []);
  var updateEditorCellTableData = function (changeData) {
    var _a, _b;
    // @ts-ignore
    return (_b = (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.updateEditorData(changeData)) === null || _b === void 0 ? void 0 : _b.then(function () {
      return reset();
    });
  };
  var updateTableEdit = function () {
    var _a, _b, _c, _d;
    // @ts-ignore
    (_b = (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.setFieldValues) === null || _b === void 0 ? void 0 : _b.call(_a, (_c = context === null || context === void 0 ? void 0 : context.context) === null || _c === void 0 ? void 0 : _c.getData());
    // @ts-ignore
    (_d = context === null || context === void 0 ? void 0 : context.context) === null || _d === void 0 ? void 0 : _d.setState({
      isTableEditor: true
    });
  };
  /**
   * reset
   * @description 取消
   */
  var reset = function () {
    var _a;
    // @ts-ignore
    return (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.setState({
      isTableEditor: false
    });
  };
  return react_1.default.createElement("div", {
    className: (0, classnames_1.default)("".concat(SearchTable_1.selectorPrefix, "-editor-table-control"), className),
    style: styles !== null && styles !== void 0 ? styles : {}
  }, react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
    conditional: !(context === null || context === void 0 ? void 0 : context.context.state.isTableEditor),
    noMatch: function () {
      return react_1.default.createElement("div", {
        className: "".concat(SearchTable_1.selectorPrefix, "-editor-table-control-save-cancel")
      }, react_1.default.createElement("div", {
        className: "".concat(SearchTable_1.selectorPrefix, "-editor-table-control-save-cancel-item"),
        onClick: function () {
          var _a, _b, _c, _d, _e;
          return (_e = (_d = (_c = (_b = (_a = context === null || context === void 0 ? void 0 : context.editable) === null || _a === void 0 ? void 0 : _a.tableEditable) === null || _b === void 0 ? void 0 : _b.form) === null || _c === void 0 ? void 0 : _c.validateFields()) === null || _d === void 0 ? void 0 : _d.then) === null || _e === void 0 ? void 0 : _e.call(_d, function (values) {
            return validateFieldsSuccess(values);
          });
        }
      }, react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
        conditional: !renderSave,
        noMatch: function () {
          return renderSave === null || renderSave === void 0 ? void 0 : renderSave();
        }
      }, function () {
        return renderDefaultSave();
      })), react_1.default.createElement("div", {
        className: "".concat(SearchTable_1.selectorPrefix, "-editor-table-control-save-cancel-item"),
        onClick: reset
      }, react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
        conditional: !renderCancel,
        noMatch: function () {
          return renderCancel === null || renderCancel === void 0 ? void 0 : renderCancel();
        }
      }, function () {
        return renderDefaultCancel();
      })));
    }
  }, function () {
    return react_1.default.createElement("div", {
      className: "".concat(SearchTable_1.selectorPrefix, "-editor-table-control-edit"),
      onClick: _onEditor
    }, react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
      conditional: !renderEditorTable,
      noMatch: function () {
        return renderEditorTable === null || renderEditorTable === void 0 ? void 0 : renderEditorTable();
      }
    }, function () {
      return renderDefaultEditorTable();
    }));
  }));
};
EditableTableControl.displayName = 'EditableTableControl';
exports.default = EditableTableControl;