"use strict";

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
var SearchTable_1 = require("../../SearchTable");
var DisabledOption = function (_a) {
  var className = _a.className,
    style = _a.style,
    children = _a.children;
  return react_1.default.createElement("div", {
    className: (0, classnames_1.default)("".concat(SearchTable_1.selectorPrefix, "-disabled-option"), className !== null && className !== void 0 ? className : ''),
    style: style !== null && style !== void 0 ? style : {}
  }, children);
};
DisabledOption.displayName = 'DisabledOption';
exports.default = DisabledOption;