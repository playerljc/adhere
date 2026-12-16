"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.isStartDateField = isStartDateField;
exports.isEndDateField = isEndDateField;
exports.getDateDependenciesDisabledDate = getDateDependenciesDisabledDate;
var START_DATE_FIELD_KEYS = ['start', 'Start'];
var END_DATE_FIELD_KEYS = ['end', 'End'];
/**
 * isStartDateField
 * @description 判断字段是否为时间区间的开始字段（命名中包含 start/Start）
 */
function isStartDateField(key) {
  return START_DATE_FIELD_KEYS.some(function (token) {
    return key.includes(token);
  });
}
/**
 * isEndDateField
 * @description 判断字段是否为时间区间的结束字段（命名中包含 end/End）
 */
function isEndDateField(key) {
  return END_DATE_FIELD_KEYS.some(function (token) {
    return key.includes(token);
  });
}
function shouldDisableByDependency(current, fieldKey, depKey, depValue) {
  if (!depValue) {
    return false;
  }
  var isSelfStart = isStartDateField(fieldKey);
  var isSelfEnd = isEndDateField(fieldKey);
  var isDepStart = isStartDateField(depKey);
  var isDepEnd = isEndDateField(depKey);
  if (isSelfStart && isDepEnd) {
    return current.isAfter(depValue, 'day');
  }
  if (isSelfEnd && isDepStart) {
    return current.isBefore(depValue, 'day');
  }
  return false;
}
/**
 * getDateDependenciesDisabledDate
 * @description 根据 $search.dependencies 生成 datePicker 之间相互制约的 disabledDate
 */
function getDateDependenciesDisabledDate(fieldKey, dependencies, getFieldValue, userDisabledDate) {
  if (!(dependencies === null || dependencies === void 0 ? void 0 : dependencies.length)) {
    return userDisabledDate;
  }
  return function (current, info) {
    if (userDisabledDate === null || userDisabledDate === void 0 ? void 0 : userDisabledDate(current, info)) {
      return true;
    }
    if (!current) {
      return false;
    }
    return dependencies.some(function (depKey) {
      return shouldDisableByDependency(current, fieldKey, depKey, getFieldValue(depKey));
    });
  };
}