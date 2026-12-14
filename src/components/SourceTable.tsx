import { ArrowUpDown, Search } from 'lucide-react';
import { useState } from 'react';
import {
  ENERGY_SOURCES,
  filterAndSortSources,
  type EnergySummary,
  type SortField,
} from '../lib/energyMath';

interface SourceTableProps {
  summary: EnergySummary;
}

export function SourceTable({ summary }: SourceTableProps) {
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('output');
  const [sortAsc, setSortAsc] = useState(false);

  const rows = filterAndSortSources(summary.breakdown, query, sortField, sortAsc);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'name' || field === 'costPerMwh');
    }
  };

  return (
    <section id="sources" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-12">
      <div className="rounded-xl border border-slate-800/80 bg-[#0B1120] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-bold text-white">
              Energy Source Breakdown Table
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any column header to sort or filter by technology name
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <label htmlFor="source-search" className="sr-only">
              Search energy sources
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              id="source-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Solar, Wind, Hydro..."
              className="w-full rounded-lg border border-slate-700 bg-[#060913] pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-[#060913] py-10 text-center space-y-2">
            <p className="text-sm text-slate-400">
              No energy sources matched &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap"
                    >
                      <span>Source</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('installedMw')}
                      className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap"
                    >
                      <span>Installed (MW)</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('output')}
                      className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap"
                    >
                      <span>Output ({summary.unit})</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('capacityFactor')}
                      className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap"
                    >
                      <span>Capacity Factor</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('costPerMwh')}
                      className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap"
                    >
                      <span>Cost ($/MWh)</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-2.5 pl-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('co2SavedTonnes')}
                      className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap"
                    >
                      <span>CO₂ Avoided (t)</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: row.color }}
                        />
                        <div>
                          <div className="font-semibold text-white">{row.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {ENERGY_SOURCES[row.id].highlight}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-200">
                      {row.installedMw.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-white">
                      {row.output.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-cyan-300">
                      {row.capacityFactorPct}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-amber-300">
                      ${row.costPerMwhUsd}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums text-emerald-400">
                      {row.co2SavedTonnes.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
