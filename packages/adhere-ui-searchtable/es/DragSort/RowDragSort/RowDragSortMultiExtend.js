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
var MultiExtend_1 = __importDefault(require("../../MultiExtend"));
/**
 * RowDragSortMultiExtend
 * @description 多继承
 * @param BaseClass
 * @param SuperClasses
 * @param RenderBaseClass
 * @param Methods
 * @param StaticMethods
 * @constructor
 */
function RowDragSortMultiExtend(BaseClass, SuperClasses, RenderBaseClass, Methods, StaticMethods) {
  return (0, MultiExtend_1.default)(BaseClass, SuperClasses, function (superClassesObjs) {
    this.cellConfigReducers = superClassesObjs.map(function (superClassesObj) {
      return superClassesObj.cellConfigReducers;
    }).flat();
    this.rowConfigReducers = superClassesObjs.map(function (superClassesObj) {
      return superClassesObj.rowConfigReducers;
    }).flat();
  }, function () {
    var defaultMethods = {
      onTableRowComponentReducers: function (columns) {
        var _this = this;
        var res = new Set(SuperClasses.map(function (SuperClass) {
          return SuperClass.prototype.onTableRowComponentReducers.call(_this, columns);
        }).flat());
        return __spreadArray([], Array.from(res), true);
      },
      onTableCellComponentReducers: function (columns) {
        var _this = this;
        var res = new Set(SuperClasses.map(function (SuperClass) {
          return SuperClass.prototype.onTableCellComponentReducers.call(_this, columns);
        }).flat());
        return __spreadArray([], Array.from(res), true);
      }
    };
    var res = __assign(__assign({}, defaultMethods), Methods !== null && Methods !== void 0 ? Methods : {});
    if (RenderBaseClass) {
      res.render = function () {
        var _a, _b, _c;
        return (_c = (_b = (_a = RenderBaseClass === null || RenderBaseClass === void 0 ? void 0 : RenderBaseClass.prototype) === null || _a === void 0 ? void 0 : _a.render) === null || _b === void 0 ? void 0 : _b.call) === null || _c === void 0 ? void 0 : _c.call(_b, this);
      };
    }
    return res;
  }, function () {
    return StaticMethods !== null && StaticMethods !== void 0 ? StaticMethods : {};
  });
}
exports.default = RowDragSortMultiExtend;