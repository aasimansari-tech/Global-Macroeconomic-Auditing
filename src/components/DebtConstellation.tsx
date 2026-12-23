import React, { useMemo, useState } from 'react';
import { REGION_COLORS, type RegionColorMap } from '../utils/theme';
import { formatMUsd, type CountrySummary } from '../utils/analytics';
import { type RegionName } from '../data/internationalDebt';
import { Compass, Sparkles } from 'lucide-react';

interface DebtConstellationProps {
  countries: CountrySummary[];
  selectedCountryCode: string | null;
  onSelectCountry: (country: CountrySummary) => void;
}

const REGIONS: ('ALL' | RegionName)[] = [
  'ALL',
  'East Asia & Pacific',
  'Latin America & Caribbean',
  'Europe & Central Asia',
  'South Asia',
  'Middle East & North Africa',
  'Sub-Saharan Africa',
];

export const DebtConstellation: React.FC<DebtConstellationProps> = ({
  countries,
  selectedCountryCode,
  onSelectCountry,
}) => {
  const [activeRegion, setActiveRegion] = useState<'ALL' | RegionName>('ALL');
  const [nodeLimit, setNodeLimit] = useState<24 | 48 | 124>(48);
  const [hovered, setHovered] = useState<CountrySummary | null>(null);

  const visibleNodes = useMemo(() => {
    const filtered =
      activeRegion === 'ALL'
        ? countries.slice(0, nodeLimit)
        : countries.filter((c) => c.region === activeRegion).slice(0, nodeLimit);

    const cx = 360;
    const cy = 240;
    const maxDebt = filtered[0]?.totalDebtMUsd || 1;

    return filtered.map((country, idx) => {
      // Golden-angle spiral layout so top debtors orbit closest to the core without overlap
      const angle = idx * 2.399963229728653; // ~137.508 deg
      const normRank = idx / Math.max(1, filtered.length - 1);
      const orbitRadius = idx === 0 ? 54 : 74 + Math.pow(normRank, 0.72) * 148;
      const x = cx + Math.cos(angle) * orbitRadius * 1.28;
      const y = cy + Math.sin(angle) * orbitRadius * 0.88;
      const radius = 5 + Math.sqrt(country.totalDebtMUsd / maxDebt) * 21;
      const color = (REGION_COLORS as RegionColorMap)[country.region];
      return { country, x, y, radius, color };
    });
  }, [countries, activeRegion, nodeLimit]);

  const activeTotal = useMemo(() => {
    const list = activeRegion === 'ALL' ? countries : countries.filter((c) => c.region === activeRegion);
    return list.reduce((s, c) => s + c.totalDebtMUsd, 0);
  }, [countries, activeRegion, nodeLimit]);

  const displayTarget = hovered ?? countries.find((c) => c.country_code === selectedCountryCode) ?? countries[0];

  return (
    <section className="glass-surface rounded-2xl overflow-hidden relative">
      {/* Top Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-white/[0.07] bg-white/[0.015]">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-2 w-2 rounded-full bg-[#00e5a3] shadow-[0_0_10px_#00e5a3]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9aa3b2]">
            Sovereign Orbital Constellation
          </span>
          <span className="hidden sm:inline-block font-mono text-[11px] text-[#556070]">
            · TOP {visibleNodes.length} LIABILITIES
          </span>
        </div>

        {/* Top-N Scope + Region Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full bg-white/[0.03] border border-white/[0.07] p-0.5">
            {([24, 48, 124] as const).map((limit) => (
              <button
                key={limit}
                onClick={() => setNodeLimit(limit)}
                className={`px-2 py-0.5 rounded-full font-mono text-[10px] transition-all cursor-pointer ${
                  nodeLimit === limit
                    ? 'bg-white/[0.12] text-white'
                    : 'text-[#7f8a9a] hover:text-white'
                }`}
              >
                {limit === 124 ? 'All 124' : `Top ${limit}`}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
          {REGIONS.map((reg) => {
            const isActive = activeRegion === reg;
            const shortLabel =
              reg === 'ALL'
                ? 'All Regions'
                : reg === 'Latin America & Caribbean'
                  ? 'LatAm'
                  : reg === 'Middle East & North Africa'
                    ? 'MENA'
                    : reg === 'Europe & Central Asia'
                      ? 'Europe & CA'
                      : reg === 'East Asia & Pacific'
                        ? 'East Asia'
                        : reg === 'Sub-Saharan Africa'
                          ? 'Africa'
                          : reg;
            return (
              <button
                key={reg}
                onClick={() => setActiveRegion(reg)}
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] tracking-wider uppercase transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#00e5a3]/15 text-[#00e5a3] border border-[#00e5a3]/40 shadow-[0_0_14px_rgba(0,229,163,0.15)]'
                    : 'text-[#7f8a9a] border border-white/[0.06] hover:border-white/20 hover:text-white'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
          </div>
        </div>
      </div>

      {/* Main Spatial Canvas + Live Telemetry HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 relative min-h-[420px] sm:min-h-[470px] hairline-grid flex items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 720 480"
            className="w-full h-full max-h-[480px] select-none"
            role="img"
            aria-label="Interactive Sovereign Debt Constellation"
          >
            <defs>
              <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#00e5a3" stopOpacity="0.28" />
                <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#050608" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ambient Core & Concentric Rings */}
            <circle cx="360" cy="240" r="215" fill="url(#coreGlow)" />
            {[75, 130, 185, 240].map((r) => (
              <ellipse
                key={r}
                cx="360"
                cy="240"
                rx={r * 1.28}
                ry={r * 0.88}
                fill="none"
                stroke="rgba(255,255,255,0.045)"
                strokeDasharray="3 5"
              />
            ))}

            {/* Crosshairs */}
            <line x1="60" y1="240" x2="660" y2="240" stroke="rgba(255,255,255,0.035)" />
            <line x1="360" y1="30" x2="360" y2="450" stroke="rgba(255,255,255,0.035)" />

            {/* Connection tethers to hovered/selected node */}
            {visibleNodes.map(({ country, x, y, color }) => {
              const isHighlighted =
                hovered?.country_code === country.country_code ||
                selectedCountryCode === country.country_code;
              if (!isHighlighted) return null;
              return (
                <line
                  key={`tether-${country.country_code}`}
                  x1="360"
                  y1="240"
                  x2={x}
                  y2={y}
                  stroke={color}
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
              );
            })}

            {/* Center Core Label */}
            <g className="pointer-events-none">
              <circle cx="360" cy="240" r="24" fill="#090c11" stroke="#00e5a3" strokeOpacity="0.45" />
              <text
                x="360"
                y="237"
                textAnchor="middle"
                className="fill-[#00e5a3] font-mono text-[9px] font-semibold tracking-widest"
              >
                IDS
              </text>
              <text
                x="360"
                y="249"
                textAnchor="middle"
                className="fill-[#8b95a5] font-mono text-[8px]"
              >
                CORE
              </text>
            </g>

            {/* Sovereign Nodes */}
            {visibleNodes.map(({ country, x, y, radius, color }) => {
              const isSelected = selectedCountryCode === country.country_code;
              const isHovered = hovered?.country_code === country.country_code;
              const showLabel = radius > 12.5 || isSelected || isHovered;
              return (
                <g
                  key={country.country_code}
                  className="cursor-pointer transition-transform duration-200"
                  onMouseEnter={() => setHovered(country)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => onSelectCountry(country)}
                >
                  {(isSelected || isHovered) && (
                    <circle
                      cx={x}
                      cy={y}
                      r={radius + 6}
                      fill="none"
                      stroke={color}
                      strokeWidth="1.2"
                      strokeOpacity="0.7"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={radius}
                    fill={color}
                    fillOpacity={isSelected || isHovered ? 0.32 : 0.16}
                    stroke={color}
                    strokeWidth={isSelected || isHovered ? 1.8 : 1.1}
                    strokeOpacity={isSelected || isHovered ? 1 : 0.72}
                  />
                  {showLabel && (
                    <text
                      x={x}
                      y={y + 3}
                      textAnchor="middle"
                      className="fill-white font-mono text-[9px] font-medium pointer-events-none"
                    >
                      {country.country_code}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Bottom-left Legend */}
          <div className="absolute bottom-3 left-4 flex items-center gap-2 text-[11px] font-mono text-[#788292] bg-[#07090d]/85 px-3 py-1.5 rounded-full border border-white/[0.06]">
            <Compass className="w-3.5 h-3.5 text-[#00e5a3]" />
            <span>Node radius = √(total debt) · Click any node to audit</span>
          </div>
        </div>

        {/* Right Telemetry Inspector Panel */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/[0.07] p-5 flex flex-col justify-between bg-[#080a0f]/75">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#00e5a3] flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                {hovered ? 'Live Hover Telemetry' : 'Active Sovereign Target'}
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/[0.05] text-[#aab3c2]">
                RANK #{displayTarget.rank}
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline gap-2.5">
                <h3 className="text-2xl font-display font-semibold tracking-tight text-white">
                  {displayTarget.country_name}
                </h3>
                <span className="font-mono text-xs text-[#6c7687]">{displayTarget.country_code}</span>
              </div>
              <p className="text-xs text-[#8b95a5] mt-0.5">{displayTarget.region}</p>
            </div>

            <div className="mt-5 pt-4 border-t border-white/[0.07]">
              <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#788292]">
                Combined Multi-Category Debt
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-mono font-semibold text-white tracking-tight">
                {formatMUsd(displayTarget.totalDebtMUsd)}
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-xs font-mono">
                <span className="text-[#00e5a3]">{displayTarget.sharePercent}% of global pool</span>
                <span className="text-[#556070]">•</span>
                <span className="text-[#8b95a5]">{displayTarget.indicatorCount} indicators</span>
              </div>
            </div>

            {/* Key Sub-metrics */}
            <div className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-white/[0.025] border border-white/[0.05]">
                <span className="text-[#8b95a5]">Long-Term Principal (DLXF)</span>
                <span className="font-mono text-white">
                  {formatMUsd(displayTarget.longTermRepaymentMUsd, true)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-white/[0.025] border border-white/[0.05]">
                <span className="text-[#8b95a5]">Private Nonguaranteed (DPNG)</span>
                <span className="font-mono text-white">
                  {formatMUsd(displayTarget.privateNonguaranteedMUsd, true)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-white/[0.025] border border-white/[0.05]">
                <span className="text-[#8b95a5]">Official Creditor Interest</span>
                <span className="font-mono text-white">
                  {formatMUsd(displayTarget.officialInterestMUsd, true)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.07] flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#6c7687]">
                Scope Total ({activeRegion === 'ALL' ? '124 Nations' : activeRegion})
              </div>
              <div className="font-mono text-sm text-[#eef0f4] mt-0.5">
                {formatMUsd(activeTotal, true)}
              </div>
            </div>
            <button
              onClick={() => onSelectCountry(displayTarget)}
              className="px-3.5 py-2 rounded-lg bg-[#00e5a3]/15 hover:bg-[#00e5a3]/25 text-[#00e5a3] border border-[#00e5a3]/35 font-mono text-xs font-medium transition-all cursor-pointer"
            >
              Inspect Ledger →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
