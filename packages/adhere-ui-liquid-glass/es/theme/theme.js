import { compactAlgorithm, darkAlgorithm, defaultAlgorithm, defaultSeed } from "./algorithms.js";
import { useRem, useToken } from "./context.js";
import { defaultDimensions } from "./dimensions.js";
import { useDirection } from "./direction.js";
import { getDesignToken } from "./resolve.js";
export const theme = {
    useToken,
    useRem,
    useDirection,
    defaultDimensions,
    getDesignToken,
    defaultSeed,
    defaultAlgorithm,
    darkAlgorithm,
    compactAlgorithm,
};
