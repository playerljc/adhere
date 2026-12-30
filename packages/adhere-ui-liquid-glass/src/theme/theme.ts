import { compactAlgorithm, darkAlgorithm, defaultAlgorithm, defaultSeed } from './algorithms';
import { useRem, useToken } from './context';
import { defaultDimensions } from './dimensions';
import { useDirection } from './direction';
import { getDesignToken } from './resolve';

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
