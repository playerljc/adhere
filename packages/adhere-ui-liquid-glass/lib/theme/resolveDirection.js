"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fixedDirection = fixedDirection;
exports.currentLocale = currentLocale;
exports.localeDirection = localeDirection;
exports.resolveDirection = resolveDirection;
exports.domDirection = domDirection;
const intl_1 = require("../intl");
function fixedDirection(dir) {
    return dir === 'rtl' || dir === 'ltr' ? dir : undefined;
}
function currentLocale() {
    return intl_1.service.isInit() ? intl_1.service.getInitOptions()?.currentLocale : undefined;
}
// A script subtag can override a language's usual writing direction (az-Arab, ar-Latn).
const rtlScripts = new Set('Adlm Arab Armi Avst Chrs Cprt Elym Gara Hatr Hebr Hung Khar Lydi Mand Mani Mend Merc Mero Narb Nbat Nkoo Orkh Ougr Palm Phli Phlp Phnx Prti Rohg Samr Sarb Sogd Sogo Syrc Thaa Yezi'.split(' '));
function localeDirection(code) {
    if (!code || typeof code !== 'string')
        return undefined;
    const tag = code.trim().replace(/_/g, '-');
    try {
        if (typeof globalThis.Intl?.Locale === 'function') {
            const locale = new globalThis.Intl.Locale(tag);
            if (locale.script)
                return rtlScripts.has(locale.script) ? 'rtl' : 'ltr';
            if (locale.language === 'und' || !locale.language)
                return undefined;
            const info = locale;
            const native = fixedDirection((info.getTextInfo?.() ?? info.textInfo)?.direction);
            const script = locale.maximize?.().script;
            if (native && script)
                return native;
            if (script)
                return rtlScripts.has(script) ? 'rtl' : 'ltr';
        }
        if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(tag))
            return undefined;
        const script = tag.split('-')[1];
        if (/^[a-z]{4}$/i.test(script ?? '')) {
            const title = script[0].toUpperCase() + script.slice(1).toLowerCase();
            return rtlScripts.has(title) ? 'rtl' : 'ltr';
        }
        if (/^und(-|$)/i.test(tag))
            return undefined;
        return /^(ar|arc|ckb|dv|fa|he|iw|ks|nqo|ps|sd|syr|ug|ur|yi)(-|$)/i.test(tag) ? 'rtl' : 'ltr';
    }
    catch {
        return undefined;
    }
}
function resolveDirection(policy, locale) {
    const { mode, host, lang, localeFirst } = policy;
    if (mode && mode !== 'auto')
        return mode;
    if (!mode && host && !localeFirst)
        return host;
    return localeDirection(locale) ?? localeDirection(lang) ?? (mode === 'auto' ? undefined : host);
}
function domDirection(node) {
    if (typeof document === 'undefined')
        return undefined;
    const target = node ?? document.body ?? document.documentElement;
    return target
        ? fixedDirection(target.ownerDocument.defaultView?.getComputedStyle(target).direction)
        : undefined;
}
