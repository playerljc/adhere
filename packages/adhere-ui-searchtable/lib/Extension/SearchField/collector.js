"use strict";

var __rest = void 0 && (void 0).__rest || function (s, e) {
  var t = {};
  for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0) t[p] = s[p];
  if (s != null && typeof Object.getOwnPropertySymbols === "function") for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
    if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i])) t[p[i]] = s[p[i]];
  }
  return t;
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.collectSearchFieldConfigs = collectSearchFieldConfigs;
/**
 * collectSearchFieldConfigs
 * @description 收集所有可见查询项配置
 */
function collectSearchFieldConfigs(_a) {
  var columns = _a.columns,
    assignSearchConfig = _a.assignSearchConfig,
    hasAuthority = _a.hasAuthority;
  var result = [];
  var loop = function (columnList) {
    columnList.filter(function (column) {
      var _a;
      return '$search' in column && !!((_a = column.$search) === null || _a === void 0 ? void 0 : _a.visible);
    }).forEach(function (columnItem) {
      var _a;
      var $search = columnItem.$search,
        column = __rest(columnItem, ["$search"]);
      var searchConfig = assignSearchConfig($search, column);
      var dataIndex = String(searchConfig.dataIndex || columnItem.dataIndex || '');
      if (hasAuthority && !hasAuthority(searchConfig.authority)) {
        return;
      }
      result.push({
        searchConfig: searchConfig,
        column: column,
        dataIndex: dataIndex
      });
      if ((_a = columnItem.children) === null || _a === void 0 ? void 0 : _a.length) {
        loop(columnItem.children);
      }
    });
  };
  loop(columns);
  return result;
}