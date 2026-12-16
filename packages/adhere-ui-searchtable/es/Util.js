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
var __rest = void 0 && (void 0).__rest || function (s, e) {
  var t = {};
  for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0) t[p] = s[p];
  if (s != null && typeof Object.getOwnPropertySymbols === "function") for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
    if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i])) t[p[i]] = s[p[i]];
  }
  return t;
};
var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.validator = exports.clone = exports.cloneDeep = exports.createChildren = exports.createTreeDataChildren = void 0;
exports.findRecord = findRecord;
exports.findBrother = findBrother;
exports.flatDataSource = flatDataSource;
exports.swap = swap;
exports.moveSort = moveSort;
exports.isSameLevel = isSameLevel;
exports.hasCommonPathRelation = hasCommonPathRelation;
exports.asyncLoop = asyncLoop;
var lodash_clone_1 = __importDefault(require("lodash.clone"));
var rfdc_1 = __importDefault(require("rfdc"));
/**
 * findRecord
 * @description 在dataResource中查找rowKey是id的record
 * @param {any[]} dataSource
 * @param {string} rowKey
 * @param {any} id
 * @return {any}
 */
function findRecord(dataSource, rowKey, id) {
  if (rowKey === void 0) {
    rowKey = 'id';
  }
  function find(_dataSource) {
    var record;
    for (var i = 0; i < _dataSource.length; i++) {
      if (_dataSource[i][rowKey] === id) {
        record = _dataSource[i];
        break;
      }
      var _item = _dataSource[i];
      if ('children' in _item && Array.isArray(_item.children) && !!_item.children.length) {
        record = find(_item.children);
        if (record) break;
      }
    }
    return record;
  }
  return find(dataSource);
}
/**
 * findBrother
 * @param {any[]} dataSource
 * @param {string} rowKey
 * @param {any} id
 * @return {any[]}
 */
function findBrother(dataSource, rowKey, id) {
  if (rowKey === void 0) {
    rowKey = 'id';
  }
  function find(_dataSource) {
    var res = [];
    for (var i = 0; i < _dataSource.length; i++) {
      if (_dataSource[i][rowKey] === id) {
        res = _dataSource;
        break;
      }
      var _item = _dataSource[i];
      if ('children' in _item && Array.isArray(_item.children) && !!_item.children.length) {
        res = find(_item.children);
        if (res && !!res.length) break;
      }
    }
    return res;
  }
  return find(dataSource);
}
/**
 * flatDataSource
 * @description 拉平dataSource中的的children
 * @param {any[]} dataSource
 * @return {any[]}
 */
function flatDataSource(dataSource) {
  var flatData = [];
  function loop(_dataSource) {
    for (var i = 0; i < _dataSource.length; i++) {
      var record = _dataSource[i];
      flatData.push(record);
      if ('children' in record && Array.isArray(record.children) && !!record.children) {
        loop(record.children);
      }
    }
  }
  loop(dataSource);
  return flatData;
}
/**
 * swap
 * @description 交换两个record
 * @param {any} record1
 * @param {any} record2
 */
function swap(record1, record2) {
  var temp = (0, rfdc_1.default)()(record1);
  Object.assign(record1, record2);
  Object.assign(record2, temp);
}
/**
 * moveSort
 * @description 在同一层级兄弟节点中将dragId对应的记录移动到hoverId对应记录的位置，其他兄弟节点顺序顺移。
 * 由于findBrother返回的是dataSource中真实的兄弟数组引用，对其splice将原地反映到dataSource上。
 * @param {any[]} dataSource
 * @param {string} rowKey
 * @param {any} dragId
 * @param {any} hoverId
 */
function moveSort(dataSource, rowKey, dragId, hoverId) {
  if (rowKey === void 0) {
    rowKey = 'id';
  }
  var siblings = findBrother(dataSource, rowKey, dragId);
  if (!siblings || !siblings.length) return;
  var dragIndex = siblings.findIndex(function (r) {
    return r[rowKey] === dragId;
  });
  var hoverIndex = siblings.findIndex(function (r) {
    return r[rowKey] === hoverId;
  });
  if (dragIndex === -1 || hoverIndex === -1 || dragIndex === hoverIndex) return;
  var item = siblings.splice(dragIndex, 1)[0];
  siblings.splice(hoverIndex, 0, item);
}
/**
 * isSameLevel
 * @description 是否是同一层级
 * @param {any[]} dataSource
 * @param {string} rowKey
 * @param {string} sourceId
 * @param {string} targetId
 * @return {boolean}
 */
function isSameLevel(_a) {
  var dataSource = _a.dataSource,
    _b = _a.rowKey,
    rowKey = _b === void 0 ? 'id' : _b,
    sourceId = _a.sourceId,
    targetId = _a.targetId;
  var brother = findBrother(dataSource, rowKey, sourceId);
  return brother.some(function (t) {
    return t[rowKey] === targetId;
  });
}
/**
 * createTreeDataChildren
 * @description 创建TreeData的children
 * @param {ReactElement} tdREL 单元格
 * @param {ReactNode} subChildren
 * @return {ReactNode[]}
 */
var createTreeDataChildren = function (tdREL, subChildren) {
  return [tdREL.props.children[0], subChildren];
};
exports.createTreeDataChildren = createTreeDataChildren;
/**
 * createChildren
 * @description 创建children
 * @param {ReactElement} tdREL 单元格
 * @param {ReactNode} subChildren
 * @return {ReactNode[]}
 */
var createChildren = function (tdREL, subChildren) {
  var _a;
  // @ts-ignore
  if ((((_a = tdREL === null || tdREL === void 0 ? void 0 : tdREL.props) === null || _a === void 0 ? void 0 : _a.className) || '').split(/\s+/gim).includes('ant-table-cell-with-append')) {
    // 如果是treeData数据
    return (0, exports.createTreeDataChildren)(tdREL, subChildren);
  }
  return [subChildren];
};
exports.createChildren = createChildren;
var cloneDeep = function (obj) {
  // const targetObj = Object.keys(obj).reduce((cloneObj, prop) => {
  //   if (!prop.startsWith('_')) {
  //     cloneObj[prop] = obj[prop];
  //   }
  //   return cloneObj;
  // }, {});
  //
  // return lodashCloneDeep(targetObj);
  // return structuredClone(obj);
  if (obj === null || typeof obj !== 'object') return obj;
  var root = Array.isArray(obj) ? [] : {};
  var stack = [];
  var map = new WeakMap(); // 循环引用记录
  map.set(obj, root);
  stack.push({
    parent: root,
    key: undefined,
    data: obj
  });
  while (stack.length) {
    var _a = stack.pop(),
      parent = _a.parent,
      key = _a.key,
      data = _a.data;
    var target = key === undefined ? parent : parent[key] = Array.isArray(data) ? [] : {};
    for (var k in data) {
      if (!Object.prototype.hasOwnProperty.call(data, k)) continue;
      var val = data[k];
      if (typeof val === 'function' || typeof val === 'symbol' || typeof HTMLElement !== 'undefined' && val instanceof HTMLElement || typeof Node !== 'undefined' && val instanceof Node) {
        target[k] = val; // 保留引用
      } else if (val && typeof val === 'object') {
        if (map.has(val)) {
          target[k] = map.get(val); // 循环引用处理
        } else {
          target[k] = Array.isArray(val) ? [] : {};
          map.set(val, target[k]);
          stack.push({
            parent: target,
            key: k,
            data: val
          });
        }
      } else {
        target[k] = val; // 原始类型
      }
    }
  }
  return root;
};
exports.cloneDeep = cloneDeep;
/**
 * hasCommonPathRelation
 * @param path1
 * @param path2
 */
function hasCommonPathRelation(path1, path2) {
  // 按斜杠分割路径并过滤空字符串
  var segments1 = path1.split(/[\\/]/).filter(function (segment) {
    return segment !== '';
  });
  var segments2 = path2.split(/[\\/]/).filter(function (segment) {
    return segment !== '';
  });
  // 获取较短路径的长度
  var minLength = Math.min(segments1.length, segments2.length);
  // 检查公共前缀的长度
  var commonLength = 0;
  while (commonLength < minLength && segments1[commonLength] === segments2[commonLength]) {
    commonLength++;
  }
  // 情况1：除最后一级外完全相同
  if (segments1.length === segments2.length && commonLength === segments1.length - 1) {
    return true;
  }
  // 情况2：一个路径是另一个的完整前缀
  return commonLength === minLength;
}
exports.clone = lodash_clone_1.default;
function asyncLoop(_a) {
  return __awaiter(this, void 0, void 0, function () {
    var _i, tasks_1, task, error_1;
    var tasks = _a.tasks,
      rest = __rest(_a, ["tasks"]);
    return __generator(this, function (_b) {
      switch (_b.label) {
        case 0:
          _i = 0, tasks_1 = tasks;
          _b.label = 1;
        case 1:
          if (!(_i < tasks_1.length)) return [3 /*break*/, 6];
          task = tasks_1[_i];
          _b.label = 2;
        case 2:
          _b.trys.push([2, 4,, 5]);
          return [4 /*yield*/, task(rest)];
        case 3:
          _b.sent();
          return [3 /*break*/, 5];
        case 4:
          error_1 = _b.sent();
          throw new Error(String(error_1));
        case 5:
          _i++;
          return [3 /*break*/, 1];
        case 6:
          return [2 /*return*/, Promise.resolve()];
      }
    });
  });
}
var validator = function (rules) {
  var isValidateEmpty = function (v) {
    return v === undefined || v === null || v === '';
  };
  var rulesImpls = {
    required: function (rule) {
      return function (_a) {
        var value = _a.value;
        if (!rule.required) return Promise.resolve();
        if (isValidateEmpty(value)) return Promise.reject(rule.message);
        return Promise.resolve();
      };
    },
    pattern: function (rule) {
      return function (_a) {
        var value = _a.value;
        if (isValidateEmpty(value)) return Promise.reject(rule.message);
        // 保持原来的“匹配即报错”语义，同时修正 value.test 的类型问题
        if (rule.pattern && rule.pattern.test(String(value))) return Promise.reject(rule.message);
        return Promise.resolve();
      };
    },
    min: function (rule) {
      return function (_a) {
        var value = _a.value;
        if (isValidateEmpty(value)) return Promise.reject(rule.message);
        if (typeof (value === null || value === void 0 ? void 0 : value.length) === 'number' && typeof rule.min === 'number' && value.length < rule.min) {
          return Promise.reject(rule.message);
        }
        return Promise.resolve();
      };
    },
    max: function (rule) {
      return function (_a) {
        var value = _a.value;
        if (isValidateEmpty(value)) return Promise.reject(rule.message);
        if (typeof (value === null || value === void 0 ? void 0 : value.length) === 'number' && typeof rule.max === 'number' && value.length > rule.max) {
          return Promise.reject(rule.message);
        }
        return Promise.resolve();
      };
    },
    whitespace: function (rule) {
      return function (_a) {
        var value = _a.value;
        if (!rule.whitespace) return Promise.resolve();
        if (isValidateEmpty(value)) return Promise.reject(rule.message);
        if (/^\s+$/.test(String(value))) return Promise.reject(rule.message);
        return Promise.resolve();
      };
    },
    validator: function (rule) {
      return function (_a) {
        var _ = _a.rule,
          value = _a.value,
          callback = _a.callback;
        return new Promise(function (resolve, reject) {
          var _a;
          var cb = function (error) {
            callback(error);
            if (error) {
              reject(error);
            } else {
              resolve();
            }
          };
          // antd rule.validator 可能不存在，但这里的分支只会在 'validator' in rule 时走到
          (_a = rule.validator) === null || _a === void 0 ? void 0 : _a.call(rule, _, value, cb);
        });
      };
    }
  };
  var isTask = function (v) {
    return typeof v === 'function';
  };
  return {
    validator: function (_, value, cb) {
      var tasks = rules.map(function (rule) {
        if ('required' in rule) {
          return rulesImpls.required(rule);
        }
        if ('pattern' in rule) {
          return rulesImpls.pattern(rule);
        }
        if ('min' in rule) {
          return rulesImpls.min(rule);
        }
        if ('max' in rule) {
          return rulesImpls.max(rule);
        }
        if ('whitespace' in rule) {
          return rulesImpls.whitespace(rule);
        }
        if ('validator' in rule) {
          return rulesImpls.validator(rule);
        }
        return false;
      }).filter(isTask);
      return asyncLoop({
        rules: _,
        value: value,
        callback: cb,
        tasks: tasks
      });
    }
  };
};
exports.validator = validator;