import { compactAlgorithm, darkAlgorithm, defaultAlgorithm, defaultSeed } from './algorithms';
import { useToken } from './context';
import { getDesignToken } from './resolve';

export const theme = {
  useToken,
  getDesignToken,
  defaultSeed,
  defaultAlgorithm,
  darkAlgorithm,
  compactAlgorithm,
};
