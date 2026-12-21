import React, { useMemo } from 'react';
import { formatMUsd, getCountryRecords, type CountrySummary } from '../utils/analytics';
import { REGION_COLORS } from '../utils/theme';
import { X, ArrowUpRight, Globe2 } from 'lucide-react';

interface CountryDrawerProps {
  country: CountrySummary | null;
  onClose: () => void;
}

export const CountryDrawer: React.FC<CountryDrawerProps> = ({ country, onClose }) => {
  const records = useMemo(
    () => (country ? getCountryRecords(country.country_code) : []),
    [country]
  );

  if (!country) return null;

  const regionColor = REGION_COLORS[country.region];
  const maxDebt = records[0]?.debt || 1;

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
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Identity */}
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
                GLOBAL RANK #{country.rank} / 124
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-3">
              <h2 className="text-3xl font-display font-semibold text-white tracking-tight">
                {country.country_name}
              </h2>
              <span className="font-mono text-sm text-[#6c7687]">{country.country_code}</span>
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
            </div>
            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.07]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#7f8a9a]">
                Global Pool Share
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#00e5a3]">
                {country.sharePercent}%
              </div>
            </div>
          </div>

          {/* Indicator Breakdown */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
                Active Debt Indicators ({records.length})
              </span>
              <span className="font-mono text-[10px] text-[#6c7687]">SORTED BY VOLUME</span>
            </div>

            <div className="space-y-2.5">
              {records.map((rec) => {
                const widthPct = Math.max(2, (rec.debt / maxDebt) * 100);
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
                      <div className="font-mono text-xs font-medium text-white whitespace-nowrap">
                        {formatMUsd(rec.debt)}
                      </div>
                    </div>
                    <div className="mt-2.5 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${widthPct}%`,
                          background: `linear-gradient(90deg, ${regionColor}, #38bdf8)`,
                        }}
                      />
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
