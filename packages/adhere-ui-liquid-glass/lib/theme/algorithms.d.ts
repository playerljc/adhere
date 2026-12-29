import type { AliasToken, ColorSeed, MapToken, MappingAlgorithm, SeedToken } from "./types.js";
export declare const defaultSeed: SeedToken;
export declare const colorKeys: ColorSeed[];
export declare const defaultAlgorithm: MappingAlgorithm;
export declare const darkAlgorithm: MappingAlgorithm;
export declare const compactAlgorithm: MappingAlgorithm;
export declare function aliases(map: MapToken): AliasToken;
