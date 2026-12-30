import { displaySizes } from "./displaySizes.js";
import { formSizes } from "./formSizes.js";
/** 组件自身的设计尺寸，单位为 CSS px。保持现有各档尺寸，不在这里换算。 */
export const defaultDimensions = Object.freeze({ ...formSizes, ...displaySizes });
for (const sizes of Object.values(defaultDimensions))
    Object.freeze(sizes);
export function componentDimensions(name, input) {
    const defaults = defaultDimensions[name] ?? {};
    if (!input || typeof input !== 'object')
        return defaults;
    const result = { ...defaults };
    for (const [field, n] of Object.entries(input)) {
        if (Object.hasOwn(defaults, field) && Number.isFinite(n))
            result[field] = n;
    }
    return result;
}
