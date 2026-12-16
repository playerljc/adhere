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
var classnames_1 = __importDefault(require("classnames"));
var react_1 = __importStar(require("react"));
var adhere_ui_conditionalrender_1 = __importDefault(require("@baifendian/adhere-ui-conditionalrender"));
var adhere_util_intl_1 = __importDefault(require("@baifendian/adhere-util-intl"));
var SearchTable_1 = require("../../../SearchTable");
var EditableRow_1 = require("../EditableRow");
/**
 * EditableRowControl
 * @description 编辑行的控制器
 * @param record
 * @param renderCancel
 * @param onEditor
 * @param onSave
 * @param editorRowIds
 * @param rowKey
 * @param className
 * @param styles
 * @param renderEditableRow
 * @param renderSave
 * @constructor
 */
var EditableRowControl = function (_a) {
  var className = _a.className,
    styles = _a.styles,
    renderEditorRow = _a.renderEditorRow,
    renderSave = _a.renderSave,
    renderCancel = _a.renderCancel,
    record = _a.record,
    rowKey = _a.rowKey,
    editorRowIds = _a.editorRowIds,
    _b = _a.isShowCancel,
    isShowCancel = _b === void 0 ? true : _b,
    onEditor = _a.onEditor,
    onSave = _a.onSave;
  var context = (0, react_1.useContext)(SearchTable_1.SearchTableContext);
  var form = (0, react_1.useContext)(EditableRow_1.EditableContext);
  var renderDefaultSave = (0, react_1.useCallback)(function () {
    return react_1.default.createElement("a", null, adhere_util_intl_1.default.get('save'));
  }, []);
  var renderDefaultCancel = (0, react_1.useCallback)(function () {
    return react_1.default.createElement("a", null, adhere_util_intl_1.default.get('cancel'));
  }, []);
  var renderDefaultEditorRow = (0, react_1.useCallback)(function () {
    return react_1.default.createElement("a", null, adhere_util_intl_1.default.get('edit_row'));
  }, []);
  var validateFieldsSuccess = (0, react_1.useCallback)(function (values) {
    if (onSave) {
      return onSave(values).then(function () {
        return updateEditorCellRowData(values);
      });
    }
    return updateEditorCellRowData(values);
  }, []);
  var _onEditor = (0, react_1.useCallback)(function () {
    var _a;
    if (onEditor) {
      (_a = onEditor === null || onEditor === void 0 ? void 0 : onEditor(record[rowKey])) === null || _a === void 0 ? void 0 : _a.then(function () {
        return updateRowEdit();
      });
      return;
    }
    updateRowEdit();
  }, []);
  var updateEditorCellRowData = function (values) {
    var _a, _b;
    // @ts-ignore
    return (_b = (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.updateEditorCellRowData({
      values: values,
      record: record
    })) === null || _b === void 0 ? void 0 : _b.then(function () {
      return reset();
    });
  };
  var reset = function () {
    var _a;
    var rowId = record[rowKey];
    // @ts-ignore
    (_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.setState(function (prev) {
      var _a;
      return {
        editorRowIds: ((_a = prev === null || prev === void 0 ? void 0 : prev.editorRowIds) !== null && _a !== void 0 ? _a : []).filter(function (id) {
          return id !== rowId;
        })
      };
    });
  };
  var updateRowEdit = function () {
    var _a, _b, _c, _d, _e;
    var rowId = record[rowKey];
    // @ts-ignore
    var isUseExclusive =
    // @ts-ignore
    typeof ((_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.isUseExclusiveEditorRow) === 'function' && (
    // @ts-ignore
    (_c = (_b = context === null || context === void 0 ? void 0 : context.context) === null || _b === void 0 ? void 0 : _b.isUseExclusiveEditorRow) === null || _c === void 0 ? void 0 : _c.call(_b));
    if (isUseExclusive) {
      // @ts-ignore
      (_d = context === null || context === void 0 ? void 0 : context.context) === null || _d === void 0 ? void 0 : _d.setState({
        editorRowIds: [rowId]
      });
    } else {
      // @ts-ignore
      (_e = context === null || context === void 0 ? void 0 : context.context) === null || _e === void 0 ? void 0 : _e.setState(function (prev) {
        var _a;
        var ids = (_a = prev === null || prev === void 0 ? void 0 : prev.editorRowIds) !== null && _a !== void 0 ? _a : [];
        return {
          editorRowIds: Array.from(new Set(__spreadArray(__spreadArray([], ids, true), [rowId], false)))
        };
      });
    }
  };
  console.log('editorRowIds===', !editorRowIds.includes(record[rowKey]));
  console.log('record===', record, rowKey, record[rowKey]);
  return react_1.default.createElement("div", {
    className: (0, classnames_1.default)("".concat(SearchTable_1.selectorPrefix, "-editor-row-control"), className),
    style: styles !== null && styles !== void 0 ? styles : {}
  }, react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
    conditional: !editorRowIds.includes(record[rowKey]),
    noMatch: function () {
      return react_1.default.createElement("div", {
        className: "".concat(SearchTable_1.selectorPrefix, "-editor-row-control-save-cancel")
      }, react_1.default.createElement("div", {
        className: "".concat(SearchTable_1.selectorPrefix, "-editor-row-control-save-cancel-item"),
        onClick: function () {
          return form === null || form === void 0 ? void 0 : form.validateFields().then(function (values) {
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
      })), isShowCancel && react_1.default.createElement("div", {
        className: "".concat(SearchTable_1.selectorPrefix, "-editor-row-control-save-cancel-item"),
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
      className: "".concat(SearchTable_1.selectorPrefix, "-editor-row-control-edit"),
      onClick: _onEditor
    }, react_1.default.createElement(adhere_ui_conditionalrender_1.default, {
      conditional: !renderEditorRow,
      noMatch: function () {
        return renderEditorRow === null || renderEditorRow === void 0 ? void 0 : renderEditorRow();
      }
    }, function () {
      return renderDefaultEditorRow();
    }));
  }));
};
EditableRowControl.displayName = 'EditableRowControl';
exports.default = EditableRowControl;