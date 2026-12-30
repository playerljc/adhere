'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.useIntl = useIntl;
const react_1 = require("react");
const adhere_util_intl_1 = __importDefault(require("@baifendian/adhere-util-intl"));
// Native Node ESM exposes the CommonJS module object as its default export.
const service = adhere_util_intl_1.default.default ?? adhere_util_intl_1.default;
const pending = { get: () => '' };
/** The host initializes the shared catalog. A reload also updates portals and memoized children. */
function useIntl() {
    (0, react_1.useSyncExternalStore)(service.subscribe, service.getRevision, service.getRevision);
    return service.isInit() ? service : pending;
}
