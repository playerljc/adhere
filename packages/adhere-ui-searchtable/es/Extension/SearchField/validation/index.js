"use strict";

var __awaiter = void 0 && (void 0).__awaiter || function (thisArg, _arguments, P, generator) {
  function adopt(value) {
    return value instanceof P ? value : new P(function (resolve) {
      resolve(value);
    });
  }
  return new (P || (P = Promise))(function (resolve, reject) {
    function fulfilled(value) {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    }
    function rejected(value) {
      try {
        step(generator["throw"](value));
      } catch (e) {
        reject(e);
      }
    }
    function step(result) {
      result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
    }
    step((generator = generator.apply(thisArg, _arguments || [])).next());
  });
};
var __generator = void 0 && (void 0).__generator || function (thisArg, body) {
  var _ = {
      label: 0,
      sent: function () {
        if (t[0] & 1) throw t[1];
        return t[1];
      },
      trys: [],
      ops: []
    },
    f,
    y,
    t,
    g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
  return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function () {
    return this;
  }), g;
  function verb(n) {
    return function (v) {
      return step([n, v]);
    };
  }
  function step(op) {
    if (f) throw new TypeError("Generator is already executing.");
    while (g && (g = 0, op[0] && (_ = 0)), _) try {
      if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
      if (y = 0, t) op = [op[0] & 2, t.value];
      switch (op[0]) {
        case 0:
        case 1:
          t = op;
          break;
        case 4:
          _.label++;
          return {
            value: op[1],
            done: false
          };
        case 5:
          _.label++;
          y = op[1];
          op = [0];
          continue;
        case 7:
          op = _.ops.pop();
          _.trys.pop();
          continue;
        default:
          if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) {
            _ = 0;
            continue;
          }
          if (op[0] === 3 && (!t || op[1] > t[0] && op[1] < t[3])) {
            _.label = op[1];
            break;
          }
          if (op[0] === 6 && _.label < t[1]) {
            _.label = t[1];
            t = op;
            break;
          }
          if (t && _.label < t[2]) {
            _.label = t[2];
            _.ops.push(op);
            break;
          }
          if (t[2]) _.ops.pop();
          _.trys.pop();
          continue;
      }
      op = body.call(thisArg, _);
    } catch (e) {
      op = [6, e];
      y = 0;
    } finally {
      f = t = 0;
    }
    if (op[0] & 5) throw op[1];
    return {
      value: op[0] ? op[1] : void 0,
      done: true
    };
  }
};
var __spreadArray = void 0 && (void 0).__spreadArray || function (to, from, pack) {
  if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
    if (ar || !(i in from)) {
      if (!ar) ar = Array.prototype.slice.call(from, 0, i);
      ar[i] = from[i];
    }
  }
  return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getSearchFieldTitle = getSearchFieldTitle;
exports.getRuleMessage = getRuleMessage;
exports.getSearchFieldValue = getSearchFieldValue;
exports.isSearchValueEmpty = isSearchValueEmpty;
exports.getSearchFieldRules = getSearchFieldRules;
exports.showSearchValidationError = showSearchValidationError;
exports.validateSearchField = validateSearchField;
exports.validateSearchFields = validateSearchFields;
var antd_1 = require("antd");
var Util_1 = require("../../../Util");
/**
 * getSearchFieldTitle
 * @description 获取查询项标题文本（用于 notification 等纯文本场景）
 */
function getSearchFieldTitle(searchConfig, column) {
  var _a, _b;
  var title = (_a = searchConfig.title) !== null && _a !== void 0 ? _a : column.title;
  if (typeof title === 'string' || typeof title === 'number') {
    return String(title);
  }
  var dataIndex = (_b = searchConfig.dataIndex) !== null && _b !== void 0 ? _b : column.dataIndex;
  return dataIndex != null ? String(dataIndex) : '';
}
/**
 * getRuleMessage
 * @description 从校验规则中提取错误文案
 */
function getRuleMessage(rule, fallback) {
  if ((rule === null || rule === void 0 ? void 0 : rule.message) == null) {
    return fallback;
  }
  return typeof rule.message === 'string' ? rule.message : fallback;
}
/**
 * getSearchFieldValue
 * @description 获取查询项当前值
 */
function getSearchFieldValue(searchConfig, dataIndex, state) {
  if (searchConfig.type === 'rangePicker') {
    var startName = searchConfig.startName,
      endName = searchConfig.endName;
    if (!startName || !endName) {
      return [undefined, undefined];
    }
    return [state[startName], state[endName]];
  }
  return state[dataIndex];
}
/**
 * isSearchValueEmpty
 * @description 判断查询项值是否为空
 */
function isSearchValueEmpty(value, searchConfig, state) {
  if (searchConfig.type === 'rangePicker') {
    var startName = searchConfig.startName,
      endName = searchConfig.endName;
    if (!startName || !endName) {
      return true;
    }
    var start = state[startName];
    var end = state[endName];
    return !start || !end;
  }
  if (value === undefined || value === null || value === '') {
    return true;
  }
  if (Array.isArray(value) && value.length === 0) {
    return true;
  }
  return false;
}
/**
 * getSearchFieldRules
 * @description 合并 required 与 rules，生成最终校验规则
 */
function getSearchFieldRules(searchConfig, fieldTitle) {
  var _a;
  var rules = __spreadArray([], (_a = searchConfig.rules) !== null && _a !== void 0 ? _a : [], true);
  if (searchConfig.required && !rules.some(function (rule) {
    return 'required' in rule && rule.required;
  })) {
    rules.unshift({
      required: true,
      message: "".concat(fieldTitle, "\u4E0D\u80FD\u4E3A\u7A7A")
    });
  }
  return rules;
}
/**
 * showSearchValidationError
 * @description 使用 antd notification 展示查询校验错误
 */
function showSearchValidationError(fieldTitle, message) {
  antd_1.notification.error({
    message: fieldTitle,
    description: message
  });
}
/**
 * validateSearchField
 * @description 校验单个查询项，失败时触发 onError 并返回 false
 */
function validateSearchField(item, state, onError) {
  return __awaiter(this, void 0, Promise, function () {
    var searchConfig, column, dataIndex, fieldTitle, value, rules, requiredRule, error_1;
    return __generator(this, function (_a) {
      switch (_a.label) {
        case 0:
          searchConfig = item.searchConfig, column = item.column, dataIndex = item.dataIndex;
          fieldTitle = getSearchFieldTitle(searchConfig, column);
          value = getSearchFieldValue(searchConfig, dataIndex, state);
          rules = getSearchFieldRules(searchConfig, fieldTitle);
          if (!rules.length) {
            return [2 /*return*/, true];
          }
          if (searchConfig.required && isSearchValueEmpty(value, searchConfig, state)) {
            requiredRule = rules.find(function (rule) {
              return 'required' in rule && rule.required;
            });
            onError(fieldTitle, getRuleMessage(requiredRule, "".concat(fieldTitle, "\u4E0D\u80FD\u4E3A\u7A7A")));
            return [2 /*return*/, false];
          }
          _a.label = 1;
        case 1:
          _a.trys.push([1, 3,, 4]);
          return [4 /*yield*/, (0, Util_1.validator)(rules).validator(rules, value, function () {})];
        case 2:
          _a.sent();
          return [2 /*return*/, true];
        case 3:
          error_1 = _a.sent();
          onError(fieldTitle, error_1 instanceof Error ? error_1.message : String(error_1));
          return [2 /*return*/, false];
        case 4:
          return [2 /*return*/];
      }
    });
  });
}
/**
 * validateSearchFields
 * @description 校验所有查询项；遇到第一个错误即阻断
 */
function validateSearchFields(_a) {
  return __awaiter(this, arguments, Promise, function (_b) {
    var _i, fields_1, item, valid;
    var state = _b.state,
      fields = _b.fields,
      _c = _b.onError,
      onError = _c === void 0 ? showSearchValidationError : _c;
    return __generator(this, function (_d) {
      switch (_d.label) {
        case 0:
          _i = 0, fields_1 = fields;
          _d.label = 1;
        case 1:
          if (!(_i < fields_1.length)) return [3 /*break*/, 4];
          item = fields_1[_i];
          return [4 /*yield*/, validateSearchField(item, state, onError)];
        case 2:
          valid = _d.sent();
          if (!valid) {
            return [2 /*return*/, false];
          }
          _d.label = 3;
        case 3:
          _i++;
          return [3 /*break*/, 1];
        case 4:
          return [2 /*return*/, true];
      }
    });
  });
}