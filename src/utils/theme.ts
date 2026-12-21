import type { RegionName } from '../data/internationalDebt';

export type RegionColorMap = Record<RegionName, string>;

export const REGION_COLORS: RegionColorMap = {
  'East Asia & Pacific': '#00e5a3',
  'Latin America & Caribbean': '#38bdf8',
  'Europe & Central Asia': '#a78bfa',
  'South Asia': '#f59e0b',
  'Middle East & North Africa': '#fb7185',
  'Sub-Saharan Africa': '#2dd4bf',
};
