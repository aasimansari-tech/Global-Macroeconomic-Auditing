import React, { useEffect, useMemo, useState } from 'react';
import {
  formatMUsd,
  getCountryRecords,
  getCountryTrajectory,
  type CountrySummary,
} from '../utils/analytics';
import { REGION_COLORS } from '../utils/theme';
import { X, ArrowUpRight, Globe2, GitCompare, TrendingUp } from 'lucide-react';

interface CountryDrawerProps {
  country: CountrySummary | null;
  allCountries: CountrySummary[];
  onSelectCountry: (country: CountrySummary) => void;
  onClose: () => void;
}

export const CountryDrawer: React.FC<CountryDrawerProps> = ({
  country,
  allCountries,
  onClose,
}) => {
  const [compareCode, setCompareCode] = useState<string>('');

  useEffect(() => {
    setCompareCode('');
  }, [country?.country_code]);

  const compareCountry = useMemo(
    () => allCountries.find((c) => c.country_code === compareCode) ?? null,
    [allCountries, compareCode]
  );

  const records = useMemo(
    () => (country ? getCountryRecords(country.country_code) : []),
    [country]
  );

  const compareRecordsMap = useMemo(() => {
    const map = new Map<string, number>();
    if (!compareCountry) return map;
    for (const r of getCountryRecords(compareCountry.country_code)) {
      map.set(r.indicator_code, r.debt);
    }
    return map;
  }, [compareCountry]);

  const trajectory = useMemo(
    () => (country ? getCountryTrajectory(country.country_code, country.totalDebtMUsd) : []),
    [country]
  );

  const compareTrajectory = useMemo(
    () =>
      compareCountry
        ? getCountryTrajectory(compareCountry.country_code, compareCountry.totalDebtMUsd)
        : [],
    [compareCountry]
  );

  if (!country) return null;

  const regionColor = REGION_COLORS[country.region];
  const compareColor = compareCountry ? REGION_COLORS[compareCountry.region] : '#38bdf8';

  const maxRecordDebt = Math.max(
    records[0]?.debt || 1,
    ...(compareCountry ? Array.from(compareRecordsMap.values()) : [0])
  );

  // Build SVG polyline for 2018-2023 trajectory
  const allTrajValues = [
    ...trajectory.map((p) => p.debtMUsd),
    ...compareTrajectory.map((p) => p.debtMUsd),
  ];
  const trajMin = Math.min(...allTrajValues) * 0.92;
  const trajMax = Math.max(...allTrajValues) * 1.04;
  const trajSpan = Math.max(1, trajMax - trajMin);

  const toCoords = (pts: typeof trajectory) =>
    pts.map((p, i) => {
      const x = 14 + (i / Math.max(1, pts.length - 1)) * 372;
      const y = 78 - ((p.debtMUsd - trajMin) / trajSpan) * 62;
      return { x, y, ...p };
    });

  const primaryCoords = toCoords(trajectory);
  const compareCoords = compareCountry ? toCoords(compareTrajectory) : [];

  const primaryLine = primaryCoords.map((p) => `${p.x},${p.y}`).join(' ');
  const primaryArea = `${primaryLine} ${primaryCoords[primaryCoords.length - 1].x},84 ${primaryCoords[0].x},84`;
  const compareLine = compareCoords.map((p) => `${p.x},${p.y}`).join(' ');

  const deltaPct = compareCountry
    ? Number(
        (
          ((country.totalDebtMUsd - compareCountry.totalDebtMUsd) /
            Math.max(1, compareCountry.totalDebtMUsd)) *
          100
        ).toFixed(1)
      )
    : null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-xl bg-[#080a0f] border-l border-white/[0.1] h-full flex flex-col shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-[#0b0e14]">
          <div className="flex items-center gap-2.5">
            <Globe2 className="w-4 h-4" style={{ color: regionColor }} />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9aa3b2]">
              Sovereign Liability Audit
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8b95a5] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Identity + Comparison Selector */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span
                  className="px-2 py-0.5 rounded font-mono text-[10px] font-medium uppercase"
                  style={{
                    backgroundColor: `${regionColor}1f`,
                    color: regionColor,
                    border: `1px solid ${regionColor}45`,
                  }}
                >
                  {country.region}
                </span>
                <span className="font-mono text-[11px] text-[#7f8a9a]">
                  RANK #{country.rank} / 124
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-3">
                <h2 className="text-2xl sm:text-3xl font-display font-semibold text-white tracking-tight">
                  {country.country_name}
                </h2>
                <span className="font-mono text-sm text-[#6c7687]">{country.country_code}</span>
              </div>
            </div>

            {/* Compare Dropdown */}
            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-1.5">
              <GitCompare className="w-3.5 h-3.5 text-[#38bdf8]" />
              <select
                value={compareCode}
                onChange={(e) => setCompareCode(e.target.value)}
                aria-label="Compare with another nation"
                className="bg-transparent font-mono text-[11px] text-[#dce3ee] focus:outline-none cursor-pointer"
              >
                <option value="" className="bg-[#0b0e14]">
                  Compare with...
                </option>
                {allCountries
                  .filter((c) => c.country_code !== country.country_code)
                  .map((c) => (
                    <option key={c.country_code} value={c.country_code} className="bg-[#0b0e14]">
                      #{c.rank} {c.country_name} ({c.country_code})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Primary KPI Strip */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.07]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#7f8a9a]">
                Total External Debt
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-white">
                {formatMUsd(country.totalDebtMUsd)}
              </div>
              {compareCountry && deltaPct !== null && (
                <div className="mt-1 font-mono text-[10px] text-[#38bdf8]">
                  {deltaPct >= 0 ? `+${deltaPct}%` : `${deltaPct}%`} vs {compareCountry.country_code} (
                  {formatMUsd(compareCountry.totalDebtMUsd, true)})
                </div>
              )}
            </div>
            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.07]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#7f8a9a]">
                Global Pool Share
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#00e5a3]">
                {country.sharePercent}%
              </div>
              {compareCountry && (
                <div className="mt-1 font-mono text-[10px] text-[#9aa3b2]">
                  {compareCountry.country_code}: {compareCountry.sharePercent}% share
                </div>
              )}
            </div>
          </div>

          {/* 6-Year Debt Trajectory Sparkline */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.07]">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#9aa3b2]">
                <TrendingUp className="w-3.5 h-3.5 text-[#00e5a3]" />
                6-Year Debt Trajectory (2018–2023)
              </span>
              <div className="flex items-center gap-3 font-mono text-[10px]">
                <span className="inline-flex items-center gap-1 text-white">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: regionColor }} />
                  {country.country_code}
                </span>
                {compareCountry && (
                  <span className="inline-flex items-center gap-1 text-[#cbd5e1]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: compareColor }} />
                    {compareCountry.country_code}
                  </span>
                )}
              </div>
            </div>

            <svg viewBox="0 0 400 100" className="w-full h-24 overflow-visible">
              <defs>
                <linearGradient id="trajGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={regionColor} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={regionColor} stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points={primaryArea} fill="url(#trajGrad)" />
              <polyline
                fill="none"
                stroke={regionColor}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={primaryLine}
              />
              {compareCountry && (
                <polyline
                  fill="none"
                  stroke={compareColor}
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                  strokeLinecap="round"
                  points={compareLine}
                />
              )}
              {primaryCoords.map((p) => (
                <g key={p.year}>
                  <circle cx={p.x} cy={p.y} r="2.5" fill={regionColor} />
                  <text
                    x={p.x}
                    y="97"
                    textAnchor="middle"
                    className="fill-[#6c7687] font-mono text-[8px]"
                  >
                    {p.year}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Indicator Breakdown */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
                Active Debt Indicators ({records.length})
              </span>
              <span className="font-mono text-[10px] text-[#6c7687]">
                {compareCountry ? `${country.country_code} vs ${compareCountry.country_code}` : 'SORTED BY VOLUME'}
              </span>
            </div>

            <div className="space-y-2.5">
              {records.map((rec) => {
                const widthPct = Math.max(2, (rec.debt / maxRecordDebt) * 100);
                const compDebt = compareCountry ? compareRecordsMap.get(rec.indicator_code) : undefined;
                const compWidthPct =
                  compDebt !== undefined ? Math.max(2, (compDebt / maxRecordDebt) * 100) : null;

                return (
                  <div
                    key={rec.indicator_code}
                    className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.12] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <code className="font-mono text-[11px] text-[#00e5a3]">
                            {rec.indicator_code}
                          </code>
                          <ArrowUpRight className="w-3 h-3 text-[#556070]" />
                        </div>
                        <p className="text-xs text-[#b5becb] mt-1 leading-snug">
                          {rec.indicator_name}
                        </p>
                      </div>
                      <div className="text-right whitespace-nowrap">
                        <div className="font-mono text-xs font-medium text-white">
                          {formatMUsd(rec.debt)}
                        </div>
                        {compDebt !== undefined && (
                          <div className="font-mono text-[10px] text-[#38bdf8]">
                            {compareCountry?.country_code}: {formatMUsd(compDebt, true)}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="mt-2.5 space-y-1">
                      <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${widthPct}%`,
                            background: `linear-gradient(90deg, ${regionColor}, #38bdf8)`,
                          }}
                        />
                      </div>
                      {compWidthPct !== null && (
                        <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden">
                          <div
                            className="h-full rounded-full opacity-80"
                            style={{
                              width: `${compWidthPct}%`,
                              backgroundColor: compareColor,
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
