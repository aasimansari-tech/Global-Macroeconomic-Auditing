import { useEffect, useMemo, useState } from 'react';
import {
  formatMUsd,
  getCountrySummaries,
  getGlobalMetrics,
  getIndicatorSummaries,
  getRegionSummaries,
  type CountrySummary,
} from './utils/analytics';
import { REGION_COLORS } from './utils/theme';
import { DebtConstellation } from './components/DebtConstellation';
import { SqlWorkbench } from './components/SqlWorkbench';
import { IndicatorMatrix } from './components/IndicatorMatrix';
import { CountryDrawer } from './components/CountryDrawer';
import { CommandPalette } from './components/CommandPalette';
import { ArrowUpRight, Command, Database, Search } from 'lucide-react';

export function App() {
  const global = useMemo(() => getGlobalMetrics(), []);
  const countries = useMemo(() => getCountrySummaries(), []);
  const indicators = useMemo(() => getIndicatorSummaries(), []);
  const regions = useMemo(() => getRegionSummaries(), []);

  const [selectedCountry, setSelectedCountry] = useState<CountrySummary | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const china = countries[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setSelectedCountry(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectCountryCode = (code: string) => {
    const found = countries.find((c) => c.country_code === code);
    if (found) setSelectedCountry(found);
  };

  return (
    <div className="min-h-screen observatory-bg text-[#eef0f4] relative">
      {/* Top Command Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#050608]/80 backdrop-blur-xl">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-[#00e5a3]/10 border border-[#00e5a3]/35">
              <Database className="w-3.5 h-3.5 text-[#00e5a3]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display font-semibold text-sm tracking-tight text-white">
                SOVEREIGN
              </span>
              <span className="hidden sm:inline font-mono text-[10px] text-[#6c7687] tracking-widest uppercase">
                · WORLD BANK IDS AUDIT
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 font-mono text-[11px] text-[#8b95a5]">
            <a href="#constellation" className="hover:text-white transition-colors">
              01. Constellation
            </a>
            <a href="#sql-workbench" className="hover:text-white transition-colors">
              02. SQL Workbench
            </a>
            <a href="#indicator-matrix" className="hover:text-white transition-colors">
              03. Indicators
            </a>
          </nav>

          <button
            onClick={() => setPaletteOpen(true)}
            className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/20 text-xs text-[#9aa3b2] transition-all cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#00e5a3]" />
            <span className="hidden sm:inline">Search 124 nations...</span>
            <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/[0.06] font-mono text-[10px] text-[#7f8a9a]">
              <Command className="w-2.5 h-2.5" />K
            </kbd>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1380px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Asymmetric Editorial Hero + Unified Macro-Telemetry Ledger */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00e5a3]/10 border border-[#00e5a3]/25 font-mono text-[10px] uppercase tracking-[0.2em] text-[#00e5a3]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#00e5a3]" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#00e5a3]" />
              </span>
              PostgreSQL Relational Pipeline · Live Observatory
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-display font-semibold tracking-tight leading-[1.06] text-white">
              Global Macroeconomic{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5a3] via-[#38bdf8] to-[#a78bfa]">
                Debt Auditing
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#94a0b2] max-w-2xl leading-relaxed">
              An interactive relational database observatory analyzing{' '}
              <span className="text-white font-medium">{global.totalCountries} developing nations</span>{' '}
              across <span className="text-white font-medium">{global.totalIndicators} World Bank debt indicators</span>.
              Explore sovereign concentration, run live PostgreSQL queries in-browser, and audit systemic
              repayment obligations.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => setSelectedCountry(china)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00e5a3] text-[#050608] font-mono text-xs font-semibold hover:bg-[#1ef2b3] transition-all cursor-pointer shadow-[0_0_26px_rgba(0,229,163,0.28)]"
              >
                Audit #1 Debtor: China ({formatMUsd(china.totalDebtMUsd, true)})
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <a
                href="#sql-workbench"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.1] font-mono text-xs text-[#dce3ee] transition-all"
              >
                Open SQL Workbench
              </a>
            </div>
          </div>

          {/* Unified Telemetry Strip (Non-Generic Ledger) */}
          <div className="lg:col-span-5 glass-surface rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7f8a9a]">
                Macro-Profiling Summary
              </span>
              <span className="font-mono text-[10px] text-[#00e5a3]">
                {global.totalRows.toLocaleString()} LEDGER ROWS
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#6c7687]">
                  Global Debt Pool (Σ)
                </div>
                <div className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-white">
                  {formatMUsd(global.totalDebtMUsd, true)}
                </div>
                <div className="font-mono text-[10px] text-[#7f8a9a]">
                  {formatMUsd(global.totalDebtMUsd)}
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#6c7687]">
                  Top Avg Category
                </div>
                <div className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-[#38bdf8]">
                  {formatMUsd(indicators[0].averageMUsd, true)}
                </div>
                <div className="font-mono text-[10px] text-[#7f8a9a]">
                  {indicators[0].code}
                </div>
              </div>
            </div>

            {/* Regional Distribution Stacked Bar */}
            <div className="pt-2 border-t border-white/[0.07]">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#7f8a9a] mb-2">
                <span>REGIONAL EXPOSURE</span>
                <span>6 WORLD BANK REGIONS</span>
              </div>
              <div className="h-2 w-full rounded-full overflow-hidden flex bg-white/[0.05]">
                {regions.map((r) => (
                  <div
                    key={r.region}
                    title={`${r.region}: ${r.sharePercent}% (${r.countryCount} nations)`}
                    style={{
                      width: `${r.sharePercent}%`,
                      backgroundColor: REGION_COLORS[r.region],
                    }}
                    className="h-full transition-all hover:opacity-80"
                  />
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1">
                {regions.slice(0, 4).map((r) => (
                  <div key={r.region} className="flex items-center gap-1.5 font-mono text-[10px] text-[#9aa3b2]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: REGION_COLORS[r.region] }}
                    />
                    <span>
                      {r.region.split(' ')[0]} {r.sharePercent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 01. Interactive Sovereign Orbital Constellation */}
        <div id="constellation">
          <DebtConstellation
            countries={countries}
            selectedCountryCode={selectedCountry?.country_code ?? null}
            onSelectCountry={setSelectedCountry}
          />
        </div>

        {/* 02. Live PostgreSQL Audit Workbench */}
        <SqlWorkbench onSelectCountryCode={handleSelectCountryCode} />

        {/* 03. 25-Indicator Saturation & Density Matrix */}
        <IndicatorMatrix indicators={indicators} />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] mt-12 py-6">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] text-[#6c7687]">
          <span>SOVEREIGN · Global Macroeconomic Auditing & International Debt Analysis</span>
          <span>PostgreSQL Schema + React Observatory · 124 Nations · 25 Indicators</span>
        </div>
      </footer>

      {/* Slide-over Sovereign Audit Drawer */}
      <CountryDrawer
        country={selectedCountry}
        allCountries={countries}
        onSelectCountry={setSelectedCountry}
        onClose={() => setSelectedCountry(null)}
      />

      {/* Ctrl+K Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        countries={countries}
        onSelectCountry={setSelectedCountry}
      />
    </div>
  );
}

export default App;
