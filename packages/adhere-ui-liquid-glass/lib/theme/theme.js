"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.theme = void 0;
const algorithms_1 = require("./algorithms");
const context_1 = require("./context");
const dimensions_1 = require("./dimensions");
const direction_1 = require("./direction");
const resolve_1 = require("./resolve");
exports.theme = {
    useToken: context_1.useToken,
    useRem: context_1.useRem,
    useDirection: direction_1.useDirection,
    defaultDimensions: dimensions_1.defaultDimensions,
    getDesignToken: resolve_1.getDesignToken,
    defaultSeed: algorithms_1.defaultSeed,
    defaultAlgorithm: algorithms_1.defaultAlgorithm,
    darkAlgorithm: algorithms_1.darkAlgorithm,
    compactAlgorithm: algorithms_1.compactAlgorithm,
};
