"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.resolveSearchTitleNode = resolveSearchTitleNode;
exports.renderSearchRequiredMark = renderSearchRequiredMark;
exports.renderSearchLabelContent = renderSearchLabelContent;
exports.renderSearchHelp = renderSearchHelp;
var react_1 = __importDefault(require("react"));
/**
 * resolveSearchTitleNode
 * @description 将查询项 title 解析为可渲染节点
 */
function resolveSearchTitleNode(currentTitle) {
  if (typeof currentTitle === 'function') {
    return currentTitle({});
  }
  return currentTitle;
}
/**
 * renderSearchRequiredMark
 * @description 渲染查询项必填符号
 */
function renderSearchRequiredMark(searchConfig, classNamePrefix) {
  var _a, _b;
  if (!searchConfig.required) {
    return null;
  }
  var defaultMark = react_1.default.createElement("span", {
    className: "".concat(classNamePrefix, "-search-required-mark")
  }, "*");
  return (_b = (_a = searchConfig.renderRequiredMark) === null || _a === void 0 ? void 0 : _a.call(searchConfig, defaultMark)) !== null && _b !== void 0 ? _b : defaultMark;
}
/**
 * renderSearchLabelContent
 * @description 渲染查询项 label 文本（含必填符号）
 */
function renderSearchLabelContent(currentTitle, searchConfig, classNamePrefix) {
  var _a;
  var titleNode = resolveSearchTitleNode(currentTitle);
  var requiredMark = renderSearchRequiredMark(searchConfig, classNamePrefix);
  if (!requiredMark) {
    return titleNode;
  }
  var placement = (_a = searchConfig.requiredMarkPlacement) !== null && _a !== void 0 ? _a : 'before';
  return placement === 'after' ? react_1.default.createElement(react_1.default.Fragment, null, titleNode, requiredMark) : react_1.default.createElement(react_1.default.Fragment, null, requiredMark, titleNode);
}
/**
 * renderSearchHelp
 * @description 渲染查询项 help 说明
 */
function renderSearchHelp(searchConfig, classNamePrefix) {
  if (!searchConfig.help) {
    return null;
  }
  return react_1.default.createElement("div", {
    className: "".concat(classNamePrefix, "-search-help")
  }, searchConfig.help);
}