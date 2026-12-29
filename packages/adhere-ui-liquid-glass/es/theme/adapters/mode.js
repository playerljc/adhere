import { FastColor } from '@ant-design/fast-color';
// 只用可计算的实色推断明暗。局部 CSS 变量需等到有宿主节点时再解析。
export function inferMode(background, text) {
    const numeric = /^(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$|(?:rgba?|hsla?)\()/i;
    if (!background || !numeric.test(background))
        return;
    const bg = new FastColor(background);
    if (!bg.a)
        return;
    if (!text || !numeric.test(text))
        return bg.isDark() ? 'dark' : 'light';
    return bg.getLuminance() < new FastColor(text).getLuminance() ? 'dark' : 'light';
}
