import React, { useMemo, useState } from 'react';
import { executeSql, PRESET_QUERIES, type PresetQuery } from '../engine/sqlRunner';
import { Download, Play, RotateCcw, Terminal, CheckCircle2, AlertTriangle, BarChart3, Table2 } from 'lucide-react';

interface SqlWorkbenchProps {
  onSelectCountryCode?: (code: string) => void;
}

export const SqlWorkbench: React.FC<SqlWorkbenchProps> = ({ onSelectCountryCode }) => {
  const [activePresetId, setActivePresetId] = useState<string>(PRESET_QUERIES[2].id);
  const [sqlText, setSqlText] = useState<string>(PRESET_QUERIES[2].sql);
  const [executedSql, setExecutedSql] = useState<string>(PRESET_QUERIES[2].sql);
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table');

  const result = useMemo(() => executeSql(executedSql), [executedSql]);

  const handleSelectPreset = (preset: PresetQuery) => {
    setActivePresetId(preset.id);
    setSqlText(preset.sql);
    setExecutedSql(preset.sql);
  };

  const handleRun = () => {
    setExecutedSql(sqlText);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
    }
  };

  const handleExportCsv = () => {
    if (result.rows.length === 0) return;
    const header = result.columns.join(',');
    const body = result.rows
      .map((row) =>
        result.columns
          .map((col) => {
            const val = String(row[col] ?? '');
            return val.includes(',') ? `"${val.replace(/"/g, '""')}"` : val;
          })
          .join(',')
      )
      .join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debt_audit_${activePresetId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Find max numeric value per column for inline proportional bars
  const numericColMax = useMemo(() => {
    const map = new Map<string, number>();
    for (const col of result.columns) {
      let max = 0;
      let isNum = true;
      for (const row of result.rows) {
        const val = row[col];
        if (typeof val !== 'number') {
          isNum = false;
          break;
        }
        if (val > max) max = val;
      }
      if (isNum && max > 0 && result.rows.length > 1) {
        map.set(col, max);
      }
    }
    return map;
  }, [result]);

  const chartConfig = useMemo(() => {
    if (result.rows.length <= 1) return null;
    const labelCol = result.columns.find((c) => typeof result.rows[0][c] === 'string');
    const valueCol = [...result.columns]
      .reverse()
      .find((c) => typeof result.rows[0][c] === 'number');
    if (!labelCol || !valueCol) return null;
    const maxVal = Math.max(...result.rows.map((r) => Number(r[valueCol]) || 0), 1);
    return { labelCol, valueCol, maxVal };
  }, [result]);

  return (
    <section id="sql-workbench" className="glass-surface rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-white/[0.07] bg-white/[0.015]">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4 h-4 text-[#00e5a3]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#eef0f4]">
            PostgreSQL Audit Workbench
          </span>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#00e5a3]/10 text-[#00e5a3] border border-[#00e5a3]/25">
            LIVE ENGINE
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            disabled={result.rows.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[11px] text-[#9aa3b2] hover:text-white border border-white/[0.08] hover:border-white/20 disabled:opacity-40 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-mono text-[11px] font-medium bg-[#00e5a3] text-[#050608] hover:bg-[#19f0b0] transition-all cursor-pointer shadow-[0_0_20px_rgba(0,229,163,0.28)]"
          >
            <Play className="w-3 h-3 fill-current" />
            Run Query (Ctrl+↵)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Preset Pipeline Rail */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/[0.07] p-4 space-y-2 bg-[#07090d]/60">
          <div className="px-1 pb-1 text-[10px] font-mono uppercase tracking-[0.18em] text-[#6c7687]">
            Analytical Pipeline Presets
          </div>
          {PRESET_QUERIES.map((preset) => {
            const active = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#00e5a3]/[0.08] border-[#00e5a3]/40 shadow-[inset_0_1px_0_rgba(0,229,163,0.12)]'
                    : 'bg-white/[0.015] border-white/[0.05] hover:border-white/15 hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono text-xs font-medium ${active ? 'text-[#00e5a3]' : 'text-[#eef0f4]'}`}>
                    {preset.label}
                  </span>
                  <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/[0.05] text-[#8b95a5]">
                    {preset.tag}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#7f8a9a]">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right SQL Editor & Live Result Output */}
        <div className="lg:col-span-8 flex flex-col">
          {/* SQL Editor */}
          <div className="relative border-b border-white/[0.07] bg-[#040507]">
            <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.04] text-[10px] font-mono text-[#6c7687]">
              <span>TABLE: international_debt (country_name, country_code, region, indicator_code, indicator_name, debt)</span>
              <button
                onClick={() => {
                  const preset = PRESET_QUERIES.find((p) => p.id === activePresetId);
                  if (preset) handleSelectPreset(preset);
                }}
                className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                title="Reset to preset SQL"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
            <textarea
              value={sqlText}
              onChange={(e) => setSqlText(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              rows={8}
              className="w-full bg-transparent px-4 py-3.5 font-mono text-xs sm:text-[13px] leading-relaxed text-[#d7e2f0] focus:outline-none resize-y"
              aria-label="PostgreSQL query editor"
            />
          </div>

          {/* Execution Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-white/[0.06] bg-white/[0.015] font-mono text-[11px]">
            {result.error ? (
              <span className="inline-flex items-center gap-1.5 text-rose-400">
                <AlertTriangle className="w-3.5 h-3.5" />
                {result.error}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#00e5a3]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Returned {result.rows.length} row{result.rows.length === 1 ? '' : 's'}
              </span>
            )}
            <div className="flex items-center gap-3">
              {chartConfig && (
                <div className="inline-flex items-center rounded-lg bg-white/[0.03] border border-white/[0.07] p-0.5">
                  <button
                    onClick={() => setViewMode('table')}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] transition-all cursor-pointer ${
                      viewMode === 'table' ? 'bg-white/[0.12] text-white' : 'text-[#7f8a9a] hover:text-white'
                    }`}
                  >
                    <Table2 className="w-3 h-3" />
                    Table
                  </button>
                  <button
                    onClick={() => setViewMode('chart')}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] transition-all cursor-pointer ${
                      viewMode === 'chart'
                        ? 'bg-[#00e5a3]/20 text-[#00e5a3]'
                        : 'text-[#7f8a9a] hover:text-white'
                    }`}
                  >
                    <BarChart3 className="w-3 h-3" />
                    Chart
                  </button>
                </div>
              )}
              <span className="text-[#6c7687]">
                Scanned {result.scannedRows.toLocaleString()} records in {result.executionMs} ms
              </span>
            </div>
          </div>

          {/* Result Table or Chart */}
          <div className="overflow-x-auto max-h-[340px]">
            {result.rows.length > 0 && viewMode === 'chart' && chartConfig ? (
              <div className="p-4 space-y-2.5">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#6c7687] pb-1">
                  <span>{chartConfig.labelCol}</span>
                  <span>{chartConfig.valueCol}</span>
                </div>
                {result.rows.map((row, idx) => {
                  const label = String(row[chartConfig.labelCol] ?? '');
                  const val = Number(row[chartConfig.valueCol]) || 0;
                  const pct = Math.max(2, (val / chartConfig.maxVal) * 100);
                  const rowCountryCode = typeof row.country_code === 'string' ? row.country_code : null;
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (rowCountryCode && onSelectCountryCode) {
                          onSelectCountryCode(rowCountryCode);
                        }
                      }}
                      className={`group rounded-lg p-2 transition-colors ${
                        rowCountryCode ? 'hover:bg-[#00e5a3]/[0.06] cursor-pointer' : 'hover:bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono mb-1.5 gap-3">
                        <span className="text-[#dce3ee] truncate max-w-[65%] group-hover:text-white">
                          <span className="text-[#556070] mr-2">#{idx + 1}</span>
                          {label}
                        </span>
                        <span className="text-[#00e5a3] font-medium">
                          {val.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#00e5a3] via-[#38bdf8] to-[#a78bfa] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : result.rows.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-[#0b0e14] border-b border-white/[0.08]">
                  <tr>
                    {result.columns.map((col) => (
                      <th
                        key={col}
                        className="px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7f8a9a] font-medium whitespace-nowrap"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] text-xs">
                  {result.rows.map((row, idx) => {
                    const rowCountryCode = typeof row.country_code === 'string' ? row.country_code : null;
                    return (
                      <tr
                        key={idx}
                        onClick={() => {
                          if (rowCountryCode && onSelectCountryCode) {
                            onSelectCountryCode(rowCountryCode);
                          }
                        }}
                        className={`transition-colors ${
                          rowCountryCode
                            ? 'hover:bg-[#00e5a3]/[0.05] cursor-pointer'
                            : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        {result.columns.map((col) => {
                          const val = row[col];
                          const maxVal = numericColMax.get(col);
                          const pct =
                            typeof val === 'number' && maxVal ? Math.min(100, (val / maxVal) * 100) : null;

                          return (
                            <td key={col} className="px-4 py-2.5 font-mono text-[#dce3ee] whitespace-nowrap">
                              {typeof val === 'number' ? (
                                <div className="flex items-center gap-3">
                                  <span className="min-w-[92px] text-right">
                                    {val.toLocaleString('en-US', {
                                      maximumFractionDigits: 2,
                                    })}
                                  </span>
                                  {pct !== null && (
                                    <div className="w-20 h-1.5 rounded-full bg-white/[0.06] overflow-hidden hidden sm:block">
                                      <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#00e5a3] to-[#38bdf8]"
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="max-w-[300px] truncate block" title={String(val)}>
                                  {String(val)}
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              !result.error && (
                <div className="p-8 text-center font-mono text-xs text-[#6c7687]">
                  No rows matched this query.
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
