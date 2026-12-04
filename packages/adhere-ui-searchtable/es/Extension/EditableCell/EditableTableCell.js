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
var react_1 = __importStar(require("react"));
var SearchTable_1 = require("../../SearchTable");
var Util_1 = require("../../Util");
var EditableTableCellEdit_1 = __importDefault(require("./Edit/EditableTableCellEdit"));
var View_1 = __importDefault(require("./View"));
/**
 * EditableTableCell
 * @description 单元格编辑
 */
var EditableTableCell = function (props) {
  var _a;
  var column = props.column;
  /**
   * defaultConfig
   * @description 缺省的单元格配置
   */
  var defaultConfig = {
    editable: false,
    defaultStatus: 'view',
    type: 'input',
    props: {},
    formItemProps: {},
    useTrigger: true,
    require: true,
    dataIndex: column === null || column === void 0 ? void 0 : column.dataIndex,
    useKeepEdit: false
  };
  /**
   * editableConfig
   * @description 实际的单元格配置
   */
  var editableConfig = (0, react_1.useMemo)(function () {
    var _a;
    return __assign(__assign({}, defaultConfig), (_a = column === null || column === void 0 ? void 0 : column.$editable) !== null && _a !== void 0 ? _a : {});
  }, [column, column === null || column === void 0 ? void 0 : column.dataIndex]);
  /**
   * status
   * @description 单元格的状态
   */
  var _b = (0, react_1.useState)(editableConfig.defaultStatus),
    status = _b[0],
    setStatus = _b[1];
  var context = (0, react_1.useContext)(SearchTable_1.SearchTableContext);
  /**
   * 数据改变则切换成查看状态
   */
  (0, react_1.useEffect)(function () {
    setStatus(editableConfig === null || editableConfig === void 0 ? void 0 : editableConfig.defaultStatus);
  }, [(_a = context === null || context === void 0 ? void 0 : context.context) === null || _a === void 0 ? void 0 : _a.getData()]);
  /**
   * 缺省状态改变切换到缺省状态
   */
  (0, react_1.useEffect)(function () {
    setStatus(editableConfig === null || editableConfig === void 0 ? void 0 : editableConfig.defaultStatus);
  }, [editableConfig === null || editableConfig === void 0 ? void 0 : editableConfig.defaultStatus]);
  return function (tdREL) {
    var res = tdREL;
    // 单元格不是可编辑的单元格
    if (!editableConfig.editable) {
      res = tdREL;
    }
    // 始终保持编辑状态
    else if (editableConfig.useKeepEdit) {
      res = react_1.default.cloneElement(tdREL, tdREL.props, (0, Util_1.createChildren)(tdREL, react_1.default.createElement(EditableTableCellEdit_1.default, __assign({}, props, {
        editableConfig: editableConfig,
        onTriggerChange: function () {
          return setStatus('view');
        }
      }))));
    }
    // 查看状态
    else if (status === 'view') {
      res = react_1.default.cloneElement(tdREL, tdREL.props, react_1.default.createElement(View_1.default, __assign({}, props, {
        editableConfig: editableConfig,
        onTriggerChange: function () {
          return setStatus('edit');
        }
      })));
    }
    // 编辑状态
    else if (status === 'edit') {
      res = react_1.default.cloneElement(tdREL, tdREL.props, (0, Util_1.createChildren)(tdREL, react_1.default.createElement(EditableTableCellEdit_1.default, __assign({}, props, {
        editableConfig: editableConfig,
        onTriggerChange: function () {
          return setStatus('view');
        }
      }))));
    }
    return res;
  };
};
exports.default = EditableTableCell;