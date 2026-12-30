'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.service = void 0;
exports.useIntl = useIntl;
const react_1 = require("react");
const adhere_util_intl_1 = __importDefault(require("@baifendian/adhere-util-intl"));
// Native Node ESM exposes the CommonJS module object as its default export.
exports.service = adhere_util_intl_1.default.default ?? adhere_util_intl_1.default;
const pending = { get: () => '' };
/** The host initializes the shared catalog. A reload also updates portals and memoized children. */
function useIntl() {
    (0, react_1.useSyncExternalStore)(exports.service.subscribe, exports.service.getRevision, exports.service.getRevision);
    return exports.service.isInit() ? exports.service : pending;
}
