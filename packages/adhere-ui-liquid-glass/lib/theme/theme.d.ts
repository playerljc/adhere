import { useToken } from "./context.js";
import { getDesignToken } from "./resolve.js";
export declare const theme: {
    useToken: typeof useToken;
    getDesignToken: typeof getDesignToken;
    defaultSeed: import("./types.js").SeedToken;
    defaultAlgorithm: import("./types.js").MappingAlgorithm;
    darkAlgorithm: import("./types.js").MappingAlgorithm;
    compactAlgorithm: import("./types.js").MappingAlgorithm;
};
