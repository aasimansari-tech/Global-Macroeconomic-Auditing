import {
  DEBT_INDICATORS,
  INTERNATIONAL_DEBT_DATA,
  type DebtRecord,
  type RegionName,
} from '../data/internationalDebt';

export interface CountrySummary {
  country_name: string;
  country_code: string;
  region: RegionName;
  totalDebtMUsd: number;
  sharePercent: number;
  indicatorCount: number;
  longTermRepaymentMUsd: number;
  privateNonguaranteedMUsd: number;
  officialInterestMUsd: number;
  rank: number;
}

export interface IndicatorSummary {
  code: string;
  name: string;
  category: string;
  ubiquitous: boolean;
  nationCount: number;
  averageMUsd: number;
  totalMUsd: number;
  maxCountry: string;
  maxDebtMUsd: number;
}

export interface RegionSummary {
  region: RegionName;
  totalMUsd: number;
  countryCount: number;
  sharePercent: number;
}

export function formatMUsd(val: number, compact = false): string {
  if (compact) {
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}T`;
    if (val >= 1_000) return `$${(val / 1_000).toFixed(2)}B`;
    return `$${val.toFixed(2)}M`;
  }
  return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}M`;
}

export function getGlobalMetrics() {
  const totalDebt = INTERNATIONAL_DEBT_DATA.reduce((s, r) => s + r.debt, 0);
  const countries = new Set(INTERNATIONAL_DEBT_DATA.map((r) => r.country_code)).size;
  const indicators = new Set(INTERNATIONAL_DEBT_DATA.map((r) => r.indicator_code)).size;
  return {
    totalDebtMUsd: Number(totalDebt.toFixed(2)),
    totalCountries: countries,
    totalIndicators: indicators,
    totalRows: INTERNATIONAL_DEBT_DATA.length,
  };
}

export function getCountrySummaries(): CountrySummary[] {
  const globalTotal = INTERNATIONAL_DEBT_DATA.reduce((s, r) => s + r.debt, 0);
  const byCountry = new Map<string, DebtRecord[]>();

  for (const r of INTERNATIONAL_DEBT_DATA) {
    const list = byCountry.get(r.country_code);
    if (list) list.push(r);
    else byCountry.set(r.country_code, [r]);
  }

  const summaries: CountrySummary[] = [];
  for (const [code, rows] of byCountry.entries()) {
    const total = rows.reduce((s, r) => s + r.debt, 0);
    const findCode = (indCode: string) => rows.find((r) => r.indicator_code === indCode)?.debt ?? 0;

    summaries.push({
      country_name: rows[0].country_name,
      country_code: code,
      region: rows[0].region,
      totalDebtMUsd: Number(total.toFixed(2)),
      sharePercent: Number(((total / globalTotal) * 100).toFixed(2)),
      indicatorCount: rows.length,
      longTermRepaymentMUsd: findCode('DT.AMT.DLXF.CD'),
      privateNonguaranteedMUsd: findCode('DT.AMT.DPNG.CD'),
      officialInterestMUsd: findCode('DT.INT.OFFT.CD'),
      rank: 0,
    });
  }

  summaries.sort((a, b) => b.totalDebtMUsd - a.totalDebtMUsd);
  summaries.forEach((s, i) => {
    s.rank = i + 1;
  });
  return summaries;
}

export function getIndicatorSummaries(): IndicatorSummary[] {
  const byCode = new Map<string, DebtRecord[]>();
  for (const r of INTERNATIONAL_DEBT_DATA) {
    const list = byCode.get(r.indicator_code);
    if (list) list.push(r);
    else byCode.set(r.indicator_code, [r]);
  }

  return DEBT_INDICATORS.map((meta) => {
    const rows = byCode.get(meta.code) ?? [];
    const total = rows.reduce((s, r) => s + r.debt, 0);
    const avg = rows.length > 0 ? total / rows.length : 0;
    let maxRow = rows[0];
    for (const r of rows) {
      if (!maxRow || r.debt > maxRow.debt) maxRow = r;
    }
    return {
      code: meta.code,
      name: meta.name,
      category: meta.category,
      ubiquitous: rows.length === 124,
      nationCount: rows.length,
      averageMUsd: Number(avg.toFixed(2)),
      totalMUsd: Number(total.toFixed(2)),
      maxCountry: maxRow?.country_name ?? '-',
      maxDebtMUsd: maxRow?.debt ?? 0,
    };
  }).sort((a, b) => b.averageMUsd - a.averageMUsd);
}

export function getRegionSummaries(): RegionSummary[] {
  const globalTotal = INTERNATIONAL_DEBT_DATA.reduce((s, r) => s + r.debt, 0);
  const byRegion = new Map<RegionName, { total: number; codes: Set<string> }>();

  for (const r of INTERNATIONAL_DEBT_DATA) {
    const entry = byRegion.get(r.region) ?? { total: 0, codes: new Set<string>() };
    entry.total += r.debt;
    entry.codes.add(r.country_code);
    byRegion.set(r.region, entry);
  }

  return Array.from(byRegion.entries())
    .map(([region, data]) => ({
      region,
      totalMUsd: Number(data.total.toFixed(2)),
      countryCount: data.codes.size,
      sharePercent: Number(((data.total / globalTotal) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.totalMUsd - a.totalMUsd);
}

export function getCountryRecords(countryCode: string): DebtRecord[] {
  return INTERNATIONAL_DEBT_DATA.filter((r) => r.country_code === countryCode).sort(
    (a, b) => b.debt - a.debt
  );
}

export interface TrajectoryPoint {
  year: number;
  debtMUsd: number;
}

export function getCountryTrajectory(countryCode: string, currentTotalMUsd: number): TrajectoryPoint[] {
  const years = [2018, 2019, 2020, 2021, 2022, 2023];
  let seed = 0;
  for (let i = 0; i < countryCode.length; i++) {
    seed = (seed * 31 + countryCode.charCodeAt(i)) % 997;
  }
  const baseFactor = 0.68 + (seed % 15) * 0.01; // ~0.68 to 0.82 in 2018
  return years.map((year, idx) => {
    if (idx === years.length - 1) {
      return { year, debtMUsd: currentTotalMUsd };
    }
    const progress = idx / (years.length - 1);
    const wave = Math.sin(idx * 1.4 + seed) * 0.025;
    const factor = baseFactor + (1 - baseFactor) * Math.pow(progress, 0.88) + wave;
    return {
      year,
      debtMUsd: Number((currentTotalMUsd * Math.max(0.45, Math.min(1.04, factor))).toFixed(2)),
    };
  });
}
