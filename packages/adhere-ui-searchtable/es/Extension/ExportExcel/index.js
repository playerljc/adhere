"use strict";

var __importDefault = void 0 && (void 0).__importDefault || function (mod) {
  return mod && mod.__esModule ? mod : {
    "default": mod
  };
};
Object.defineProperty(exports, "__esModule", {
  value: true
});
var antd_1 = require("antd");
// import ExcelJS from 'exceljs';
var file_saver_1 = __importDefault(require("file-saver"));
var react_1 = __importDefault(require("react"));
var icons_1 = require("@ant-design/icons");
var adhere_ui_globalindicator_1 = __importDefault(require("@baifendian/adhere-ui-globalindicator"));
var adhere_ui_prompt_errorprompt_1 = __importDefault(require("@baifendian/adhere-ui-prompt-errorprompt"));
var adhere_ui_prompt_successprompt_1 = __importDefault(require("@baifendian/adhere-ui-prompt-successprompt"));
var adhere_util_1 = __importDefault(require("@baifendian/adhere-util"));
var adhere_util_intl_1 = __importDefault(require("@baifendian/adhere-util-intl"));
var SearchTable_1 = require("../../SearchTable");
/**
 * isLeaf
 * @param column
 */
function isLeaf(column) {
  return !('children' in column) || Array.isArray(column.children) && !column.children.length;
}
/**
 * renderTitle
 * @param worksheet
 * @param title
 * @param columnsLength
 */
function renderTitle(_a) {
  var worksheet = _a.worksheet,
    title = _a.title,
    columnsLength = _a.columnsLength;
  worksheet.mergeCells(1, 1, 1, columnsLength);
  var mergedCell = worksheet.getCell('A1');
  mergedCell.value = getTitleByTitle(title);
  mergedCell.alignment = {
    vertical: 'middle',
    horizontal: 'center'
  };
  mergedCell.font = {
    bold: true,
    size: 14
  };
  mergedCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: {
      argb: '8DB4E2'
    }
  };
  mergedCell.border = {
    top: {
      style: 'thin'
    },
    left: {
      style: 'thin'
    },
    bottom: {
      style: 'thin'
    },
    right: {
      style: 'thin'
    }
  };
}
/**
 * renderColumns
 * @description
 *   // getTreeLevel 获取Tree层级
 *   // getLeafNodes 获取所有叶子节点
 *   // 是否是叶子节点
 *   // 当前几点在第几层
 *   // 是叶子节点竖着合并
 *   // 不是叶子节点横着合并
 * @param worksheet
 * @param leafNodes
 * @param columns
 * @param level
 */
function renderColumns(_a) {
  var worksheet = _a.worksheet,
    columns = _a.columns,
    leafNodes = _a.leafNodes,
    level = _a.level;
  var startRowNumber = 1;
  function addColumnToWorksheet(_columns) {
    var _a;
    var _loop_1 = function (i) {
      var column = _columns[i];
      // 当前节点所在的层级(从1开始)
      var currentLevel = adhere_util_1.default.getNodeLevel(columns, column, 'key');
      var cell = void 0;
      var mergeCellsData = void 0;
      if (isLeaf(column)) {
        // 竖着合并
        var position = leafNodes.findIndex(function (node) {
          return node.key === column.key;
        }) + 1;
        mergeCellsData = {
          startRow: startRowNumber + currentLevel,
          startCell: position,
          endRow: startRowNumber + level,
          endCell: position
        };
      } else {
        // 横着合并
        var _leafNodes_1 = adhere_util_1.default.getLeafNodes(column.children);
        var position = leafNodes.findIndex(function (node) {
          return node.key === _leafNodes_1[0].key;
        }) + 1;
        mergeCellsData = {
          startRow: startRowNumber + currentLevel,
          startCell: position,
          endRow: startRowNumber + currentLevel,
          endCell: position + _leafNodes_1.length - 1
        };
      }
      if (mergeCellsData) {
        worksheet.mergeCells(mergeCellsData.startRow, mergeCellsData.startCell, mergeCellsData.endRow, mergeCellsData.endCell);
        cell = worksheet.getRow(mergeCellsData.startRow).getCell(mergeCellsData.startCell);
      }
      if (cell) {
        cell.value = column.title;
        cell.font = {
          bold: true,
          size: 12
        };
        cell.alignment = {
          vertical: 'middle',
          horizontal: 'center'
        };
        cell.border = {
          top: {
            style: 'thin'
          },
          left: {
            style: 'thin'
          },
          bottom: {
            style: 'thin'
          },
          right: {
            style: 'thin'
          }
        };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: {
            argb: 'C5D9F1'
          }
        };
      }
      addColumnToWorksheet((_a = column.children) !== null && _a !== void 0 ? _a : []);
    };
    for (var i = 0; i < _columns.length; i++) {
      _loop_1(i);
    }
  }
  addColumnToWorksheet(columns);
}
/**
 * renderData
 * @param worksheet
 * @param leafNodes
 * @param level
 * @param dataSource
 */
function renderData(_a) {
  var worksheet = _a.worksheet,
    leafNodes = _a.leafNodes,
    level = _a.level,
    dataSource = _a.dataSource;
  var rowCount = 0;
  var addDataToWorksheet = function (data, currentLevel, parentRow) {
    // 数据
    data.forEach(function (record, _index) {
      var row = worksheet.getRow(1 + level + 1 + rowCount++);
      row.indent = currentLevel * 2; // 设置缩进以表示层级
      if (parentRow) {
        row.outlineLevel = currentLevel; // 创建分组以表示层次结构
      }
      leafNodes.forEach(function (_a, _columnIndex) {
        var dataIndex = _a.dataIndex;
        var cell = row.getCell(_columnIndex + 1);
        cell.value = record[dataIndex];
        cell.font = {
          bold: false,
          size: 10
        };
        cell.alignment = {
          vertical: 'middle',
          horizontal: 'center'
        };
        cell.border = {
          top: {
            style: 'thin'
          },
          left: {
            style: 'thin'
          },
          bottom: {
            style: 'thin'
          },
          right: {
            style: 'thin'
          }
        };
      });
      if ('children' in record && Array.isArray(record.children) && !!record.children.length) {
        addDataToWorksheet(record.children, currentLevel + 1, row);
      }
    });
  };
  addDataToWorksheet(dataSource, 0);
}
/**
 * columnsAdaption
 * @param worksheet
 */
function columnsAdaption(worksheet) {
  // 自适应列宽度
  worksheet.columns.forEach(function (column) {
    var _a;
    var maxLength = 0;
    (_a = column === null || column === void 0 ? void 0 : column.eachCell) === null || _a === void 0 ? void 0 : _a.call(column, {
      includeEmpty: true
    }, function (cell) {
      var length = cell.value ? cell.value.toString().length : 10;
      if (length > maxLength) {
        maxLength = length;
      }
    });
    column.width = maxLength < 10 ? 10 : maxLength + 2; // 适当增加列宽度
  });
}
/**
 * download
 * @param workbook
 * @param title
 */
function download(_a) {
  var workbook = _a.workbook,
    title = _a.title;
  return workbook.xlsx.writeBuffer().then(function (buffer) {
    (0, file_saver_1.default)(new Blob([buffer], {
      type: 'application/octet-stream'
    }), "".concat(title, ".xlsx"));
  });
}
/**
 * getTitleByTitle
 * @description 获取excel的title
 * @param title
 */
function getTitleByTitle(title) {
  if (!title) return 'excel';
  if (typeof title === 'string') return title;
  return 'excel';
}
/**
 * exportExcel
 * @param dataSource
 * @param columns
 * @param title
 */
function exportExcel(_a) {
  // const workbook = new ExcelJS.Workbook();
  //
  // const targetTitle = getTitleByTitle(title);
  //
  // const worksheet = workbook.addWorksheet(targetTitle);
  //
  // const leafNodes = Util.getLeafNodes(columns);
  // const level = Util.getTreeLevel(columns, 'key');
  //
  // // 标题
  // renderTitle({ worksheet, title: targetTitle, columnsLength: leafNodes.length });
  //
  // // 列
  // renderColumns({ worksheet, leafNodes, columns, level });
  //
  // // 数据
  // renderData({ worksheet, leafNodes, level, dataSource });
  //
  // // 列宽自适应
  // columnsAdaption(worksheet);
  //
  // // 导出
  // return download({ workbook, title: targetTitle });
  var dataSource = _a.dataSource,
    columns = _a.columns,
    title = _a.title;
  return Promise.resolve();
}
/**
 * ExportExcel
 * @description 导出excel
 * @param {String} name
 * @param {Function} getColumns
 * @constructor
 */
var ExportExcel = function (_a) {
  var _b = _a.title,
    title = _b === void 0 ? 'excel' : _b,
    getDataSource = _a.getDataSource,
    getColumns = _a.getColumns,
    renderExportExcelBtn = _a.renderExportExcelBtn;
  function onExportExcel() {
    var indicator = adhere_ui_globalindicator_1.default.show(document.body, "".concat(adhere_util_intl_1.default.get('exporting'), "..."), 19999, 'default');
    var columns = getColumns();
    var dataSource = getDataSource();
    return exportExcel({
      dataSource: dataSource,
      columns: columns,
      title: getTitleByTitle(title)
    }).then(function () {
      adhere_ui_globalindicator_1.default.hide(indicator);
      adhere_ui_prompt_successprompt_1.default.openSuccessMessage();
    }).catch(function (err) {
      adhere_ui_globalindicator_1.default.hide(indicator);
      adhere_ui_prompt_errorprompt_1.default.openErrorMessage(err);
    });
  }
  return react_1.default.createElement(antd_1.Tooltip, {
    title: "".concat(adhere_util_intl_1.default.get('export_excel'))
  }, renderExportExcelBtn && renderExportExcelBtn(onExportExcel), !renderExportExcelBtn && react_1.default.createElement(icons_1.FileExcelOutlined, {
    onClick: onExportExcel,
    className: "".concat(SearchTable_1.selectorPrefix, "-export-excel-btn")
  }));
};
ExportExcel.displayName = 'ExportExcel';
exports.default = ExportExcel;