import { compactAlgorithm, darkAlgorithm, defaultAlgorithm, defaultSeed } from './algorithms';
import { useRem, useToken } from './context';
import { defaultDimensions } from './dimensions';
import { getDesignToken } from './resolve';

export const theme = {
  useToken,
  useRem,
  defaultDimensions,
  getDesignToken,
  defaultSeed,
  defaultAlgorithm,
  darkAlgorithm,
  compactAlgorithm,
};
