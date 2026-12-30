"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultDimensions = void 0;
exports.componentDimensions = componentDimensions;
const displaySizes_1 = require("./displaySizes");
const formSizes_1 = require("./formSizes");
/** 组件自身的设计尺寸，单位为 CSS px。保持现有各档尺寸，不在这里换算。 */
exports.defaultDimensions = Object.freeze({ ...formSizes_1.formSizes, ...displaySizes_1.displaySizes });
for (const sizes of Object.values(exports.defaultDimensions))
    Object.freeze(sizes);
function componentDimensions(name, input) {
    const defaults = exports.defaultDimensions[name] ?? {};
    if (!input || typeof input !== 'object')
        return defaults;
    const result = { ...defaults };
    for (const [field, n] of Object.entries(input)) {
        if (Object.hasOwn(defaults, field) && Number.isFinite(n))
            result[field] = n;
    }
    return result;
}
