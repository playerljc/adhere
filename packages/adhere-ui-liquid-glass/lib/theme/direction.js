'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useDirection = useDirection;
exports.DirectionScope = DirectionScope;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const intl_1 = require("../intl");
const resolveDirection_1 = require("./resolveDirection");
const DirectionContext = (0, react_1.createContext)(null);
const idle = () => () => { };
const unknown = () => undefined;
const listeners = new Set();
let observer;
// Share one observer for DOM-only fallback. Never write back a computed default to the host.
function subscribeDOM(notify) {
    listeners.add(notify);
    if (!observer && typeof MutationObserver !== 'undefined') {
        observer = new MutationObserver(() => listeners.forEach((read) => read()));
        observer.observe(document.documentElement, {
            subtree: true,
            attributes: true,
            attributeFilter: ['dir'],
        });
    }
    return () => {
        listeners.delete(notify);
        if (!listeners.size) {
            observer?.disconnect();
            observer = undefined;
        }
    };
}
function useLocale(parent) {
    const snapshot = parent ? unknown : resolveDirection_1.currentLocale;
    const locale = (0, react_1.useSyncExternalStore)(parent ? idle : intl_1.service.subscribe, snapshot, snapshot);
    return parent ? parent.locale : locale;
}
function useDOMFallback(active, ref) {
    const read = (0, react_1.useCallback)(() => (0, resolveDirection_1.domDirection)(ref?.current), [ref]);
    return (0, react_1.useSyncExternalStore)(active ? subscribeDOM : idle, active ? read : unknown, unknown);
}
/** dir is omitted when DOM inheritance is the only source, including the first server render. */
function useDirection(own, ref) {
    const scope = (0, react_1.useContext)(DirectionContext);
    const locale = useLocale(scope);
    const dir = (0, resolveDirection_1.fixedDirection)(own) ?? (scope ? scope.resolved : (0, resolveDirection_1.resolveDirection)({}, locale));
    const inherited = useDOMFallback(!dir, ref);
    const direction = dir ?? inherited ?? 'ltr';
    return (0, react_1.useMemo)(() => ({ dir, direction, isRTL: direction === 'rtl' }), [dir, direction]);
}
/** Carry the policy, not only its result: descendants can change the host/locale order. */
function DirectionScope({ dir, host, lang, priority, wrapper, children, }) {
    const parent = (0, react_1.useContext)(DirectionContext);
    const locale = useLocale(parent);
    const mode = dir === 'auto' ? dir : (0, resolveDirection_1.fixedDirection)(dir) ?? parent?.mode;
    const hostDir = host ?? parent?.host;
    const hostLang = lang ?? parent?.lang;
    const localeFirst = priority ? priority[0] === 'locale' : parent?.localeFirst;
    const value = (0, react_1.useMemo)(() => {
        const policy = { mode, host: hostDir, lang: hostLang, localeFirst };
        return { ...policy, locale, resolved: (0, resolveDirection_1.resolveDirection)(policy, locale) };
    }, [mode, hostDir, hostLang, localeFirst, locale]);
    return ((0, jsx_runtime_1.jsx)(DirectionContext.Provider, { value: value, children: wrapper ? (0, jsx_runtime_1.jsx)(DirectionWrapper, { dir: value.resolved, children: children }) : children }));
}
function DirectionWrapper({ dir, children }) {
    const ref = (0, react_1.useRef)(null);
    const parent = (0, react_1.useCallback)(() => (0, resolveDirection_1.domDirection)(ref.current?.parentElement), []);
    const inherited = (0, react_1.useSyncExternalStore)(dir ? idle : subscribeDOM, dir ? unknown : parent, unknown);
    return ((0, jsx_runtime_1.jsx)("div", { ref: ref, dir: dir ?? inherited, children: children }));
}
