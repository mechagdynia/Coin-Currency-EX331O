import type { AssetMode } from '../types/currency';

export const rateRefreshInterval = (mode: AssetMode): number =>
  mode === 'fiat' ? 60 * 60 * 1000 : 5 * 60 * 1000;
