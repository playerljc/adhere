import { compactAlgorithm, darkAlgorithm, defaultAlgorithm, defaultSeed } from "./algorithms.js";
import { useToken } from "./context.js";
import { getDesignToken } from "./resolve.js";
export const theme = {
    useToken,
    getDesignToken,
    defaultSeed,
    defaultAlgorithm,
    darkAlgorithm,
    compactAlgorithm,
};
