"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inferMode = inferMode;
const fast_color_1 = require("@ant-design/fast-color");
// 只用可计算的实色推断明暗。局部 CSS 变量需等到有宿主节点时再解析。
function inferMode(background, text) {
    const numeric = /^(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$|(?:rgba?|hsla?)\()/i;
    if (!background || !numeric.test(background))
        return;
    const bg = new fast_color_1.FastColor(background);
    if (!bg.a)
        return;
    if (!text || !numeric.test(text))
        return bg.isDark() ? 'dark' : 'light';
    return bg.getLuminance() < new fast_color_1.FastColor(text).getLuminance() ? 'dark' : 'light';
}
