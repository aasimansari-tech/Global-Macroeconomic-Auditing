import React, { useState } from 'react';
import { formatMUsd, type IndicatorSummary } from '../utils/analytics';
import { Layers, ShieldCheck } from 'lucide-react';

interface IndicatorMatrixProps {
  indicators: IndicatorSummary[];
}

export const IndicatorMatrix: React.FC<IndicatorMatrixProps> = ({ indicators }) => {
  const [filterMode, setFilterMode] = useState<'ALL' | 'UBIQUITOUS' | 'SPECIALIZED'>('ALL');
  const maxAvg = indicators[0]?.averageMUsd || 1;

  const filtered = indicators.filter((ind) => {
    if (filterMode === 'UBIQUITOUS') return ind.ubiquitous;
    if (filterMode === 'SPECIALIZED') return !ind.ubiquitous;
    return true;
  });

  return (
    <section id="indicator-matrix" className="glass-surface rounded-2xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-white/[0.07] bg-white/[0.015]">
        <div className="flex items-center gap-2.5">
          <Layers className="w-4 h-4 text-[#38bdf8]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#eef0f4]">
            25-Indicator Saturation & Density Matrix
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { id: 'ALL', label: 'All (25)' },
            { id: 'UBIQUITOUS', label: 'Ubiquitous 124/124 (6)' },
            { id: 'SPECIALIZED', label: 'Specialized (19)' },
          ].map((tab) => {
            const active = filterMode === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterMode(tab.id as typeof filterMode)}
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/40'
                    : 'text-[#7f8a9a] border border-white/[0.06] hover:border-white/20 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Ledger Grid */}
      <div className="divide-y divide-white/[0.05]">
        {filtered.map((ind) => {
          const avgRatio = (ind.averageMUsd / maxAvg) * 100;
          const saturationPct = (ind.nationCount / 124) * 100;
          return (
            <div
              key={ind.code}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 px-5 py-3.5 items-center hover:bg-white/[0.02] transition-colors"
            >
              {/* Code + Badge */}
              <div className="md:col-span-3 flex items-center gap-2.5">
                <code className="font-mono text-xs font-medium text-[#eef0f4] bg-white/[0.04] px-2 py-1 rounded border border-white/[0.06]">
                  {ind.code}
                </code>
                {ind.ubiquitous && (
                  <span
                    title="Present in all 124 developing nations"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00e5a3]/12 border border-[#00e5a3]/30 font-mono text-[9px] uppercase tracking-wider text-[#00e5a3]"
                  >
                    <ShieldCheck className="w-2.5 h-2.5" />
                    124/124
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="md:col-span-4">
                <div className="text-xs text-[#dce3ee] leading-snug">{ind.name}</div>
                <div className="font-mono text-[10px] text-[#6c7687] mt-0.5">
                  {ind.category} · Peak: <span className="text-[#9aa3b2]">{ind.maxCountry}</span>
                </div>
              </div>

              {/* Saturation Bar */}
              <div className="md:col-span-2">
                <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                  <span className="text-[#7f8a9a]">SATURATION</span>
                  <span className={ind.ubiquitous ? 'text-[#00e5a3]' : 'text-[#cbd5e1]'}>
                    {ind.nationCount}/124
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      ind.ubiquitous ? 'bg-[#00e5a3]' : 'bg-[#38bdf8]/75'
                    }`}
                    style={{ width: `${saturationPct}%` }}
                  />
                </div>
              </div>

              {/* Avg & Total */}
              <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4">
                <div className="w-24 hidden lg:block">
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#a78bfa]"
                      style={{ width: `${avgRatio}%` }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs font-medium text-white">
                    {formatMUsd(ind.averageMUsd, true)}
                    <span className="text-[10px] text-[#6c7687] ml-1">avg</span>
                  </div>
                  <div className="font-mono text-[10px] text-[#6c7687]">
                    {formatMUsd(ind.totalMUsd, true)} total
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
