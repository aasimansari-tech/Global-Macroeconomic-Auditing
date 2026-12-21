import React, { useEffect, useMemo, useState } from 'react';
import { formatMUsd, type CountrySummary } from '../utils/analytics';
import { Search, X, ArrowRight } from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  countries: CountrySummary[];
  onSelectCountry: (country: CountrySummary) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  countries,
  onSelectCountry,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries.slice(0, 10);
    return countries
      .filter(
        (c) =>
          c.country_name.toLowerCase().includes(q) ||
          c.country_code.toLowerCase().includes(q) ||
          c.region.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [countries, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl glass-surface rounded-2xl overflow-hidden border border-white/[0.14]">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08]">
          <Search className="w-4 h-4 text-[#00e5a3]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any of 124 developing nations, ISO-3 code, or region..."
            className="w-full bg-transparent text-sm text-white placeholder-[#6c7687] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-[#6c7687] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto divide-y divide-white/[0.04]">
          {matches.map((c) => (
            <button
              key={c.country_code}
              onClick={() => {
                onSelectCountry(c);
                onClose();
              }}
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#00e5a3]/[0.07] transition-colors cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-[#6c7687]">#{c.rank}</span>
                  <span className="text-sm font-medium text-white">{c.country_name}</span>
                  <span className="font-mono text-[11px] text-[#00e5a3]">{c.country_code}</span>
                </div>
                <div className="text-[11px] text-[#7f8a9a] mt-0.5">{c.region}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[#dce3ee]">
                  {formatMUsd(c.totalDebtMUsd, true)}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#556070]" />
              </div>
            </button>
          ))}
          {matches.length === 0 && (
            <div className="p-8 text-center font-mono text-xs text-[#6c7687]">
              No matching sovereign nation found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
