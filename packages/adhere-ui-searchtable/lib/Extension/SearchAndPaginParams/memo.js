"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.Memo = void 0;
var Memo = /** @class */function () {
  function Memo() {
    this.memo = [];
  }
  Memo.prototype.isEmpty = function () {
    return !this.memo.length;
  };
  Memo.prototype.add = function (path, components) {
    this.memo.push({
      path: path,
      components: components
    });
  };
  Memo.prototype.findByPath = function (path) {
    return this.memo.find(function (t) {
      return t.path === path;
    });
  };
  Memo.prototype.findIndexByPath = function (path) {
    return this.memo.findIndex(function (t) {
      return t.path === path;
    });
  };
  Memo.prototype.deleteByPath = function (_path) {
    var _this = this;
    this.memo.filter(function (_a) {
      var path = _a.path;
      return path.startsWith(_path);
    }).forEach(function (_a) {
      var path = _a.path;
      _this.deleteByIndex(_this.findIndexByPath(path));
    });
  };
  Memo.prototype.clearAll = function () {
    this.memo = [];
  };
  Memo.prototype.deleteByIndex = function (index) {
    return this.memo.splice(index, 1);
  };
  return Memo;
}();
exports.Memo = Memo;
exports.default = {
  create: function () {
    return new Memo();
  }
};