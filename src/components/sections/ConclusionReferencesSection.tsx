import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  COMPETITION_GUIDELINES,
  FUTURE_MILESTONES,
  PAPER_META,
  PAPER_REFERENCES,
  type ReferenceTag,
} from '../../data/paperContent';
import { filterReferences } from '../../lib/scienceMath';

const REF_TAGS: Array<ReferenceTag | 'All'> = [
  'All',
  'Synthesis',
  'Adsorption',
  'Photocatalysis',
  'Core-Shell',
  'Antimicrobial',
];

interface ConclusionReferencesSectionProps {
  onOpenRulesModal: () => void;
}

export function ConclusionReferencesSection({ onOpenRulesModal }: ConclusionReferencesSectionProps) {
  const [activeTag, setActiveTag] = useState<ReferenceTag | 'All'>('All');
  const [refQuery, setRefQuery] = useState('');

  const visibleRefs = useMemo(
    () => filterReferences(PAPER_REFERENCES, activeTag, refQuery),
    [activeTag, refQuery]
  );

  return (
    <section id="references" className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section 5: Conclusion & 3 Future Milestones */}
        <div className="space-y-6">
          <div>
            <span className="text-xs font-mono text-emerald-400">05 · Conclusion, Future Milestones &amp; Bibliography</span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold text-white">
              Conclusion &amp; Industrial Translation Roadmap
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-6 space-y-4">
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-300">
              Plant-mediated green nanotechnology unites sustainable phytochemistry with nanoscale solid-state physics to
              overcome the cost, energy, and secondary-sludge limitations of conventional wastewater treatment [1, 2].
              Verified empirical evidence demonstrates that agricultural biomass and indigenous extracts—including{' '}
              <em>Azadirachta indica</em>, <em>Camellia sinensis</em>, <em>Jatropha curcas</em>, and{' '}
              <em>Moringa oleifera</em>—produce crystalline, surface-functionalized nanomaterials capable of high-capacity
              heavy metal chemisorption (up to 288.18 mg/g Pb²⁺) [11], visible-light-active bandgap-narrowed
              photocatalysis (Eg = 2.95 eV; 82.26% tannery COD removal in solar PTRs) [3, 8], and trihalomethane-free
              pathogen disinfection (62.5 μg/mL CuO MIC) [12].
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FUTURE_MILESTONES.map((m) => (
              <div key={m.index} className="rounded-xl border border-slate-800 bg-[#0B0F17] p-5 space-y-2">
                <div className="text-xs font-mono text-emerald-400">Milestone {m.index}</div>
                <h3 className="text-base font-semibold text-white">{m.title}</h3>
                <p className="text-xs leading-relaxed text-slate-300">{m.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* PMAS-AAUR Poster Competition Compliance Summary */}
        <div className="rounded-xl border border-emerald-800/40 bg-gradient-to-br from-[#0D3B26]/35 via-[#0B0F17] to-[#0B0F17] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-900/40 pb-4">
            <div>
              <div className="text-xs font-mono text-emerald-400">{PAPER_META.symposium}</div>
              <h3 className="mt-1 text-lg font-semibold text-white">
                PMAS-Arid Agriculture University Rawalpindi — Poster Competition Alignment
              </h3>
              <p className="mt-0.5 text-xs text-slate-300">{PAPER_META.symposiumTheme}</p>
            </div>
            <button
              type="button"
              onClick={onOpenRulesModal}
              className="rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-4 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
            >
              View Full Symposium Rules
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-300">
            {COMPETITION_GUIDELINES.slice(0, 4).map((rule, i) => (
              <div key={i} className="rounded-lg border border-slate-800/80 bg-[#05070A]/80 p-3">
                <span className="font-mono text-emerald-400">Rule 0{i + 1}</span>
                <p className="mt-1 leading-relaxed">{rule}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Complete 12-Reference Interactive Bibliography */}
        <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold text-white">
                Peer-Reviewed Bibliography ({visibleRefs.length} / {PAPER_REFERENCES.length} Citations)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Filter citations by research domain or search by author, year, or DOI
              </p>
            </div>
            <div className="w-full lg:w-64">
              <label htmlFor="ref-search" className="sr-only">
                Search bibliography references
              </label>
              <input
                id="ref-search"
                type="search"
                value={refQuery}
                onChange={(e) => setRefQuery(e.target.value)}
                placeholder="Search author, year, DOI..."
                className="w-full rounded-lg border border-slate-700 bg-[#05070A] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {REF_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                  activeTag === tag
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : 'bg-[#05070A] text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {visibleRefs.length === 0 ? (
            <div className="rounded-lg border border-slate-800 bg-[#05070A] p-6 text-center text-xs text-slate-400">
              No references match "{refQuery}".{' '}
              <button
                type="button"
                onClick={() => {
                  setActiveTag('All');
                  setRefQuery('');
                }}
                className="text-emerald-400 underline ml-1"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ol className="divide-y divide-slate-800/80">
              {visibleRefs.map((ref) => (
                <li key={ref.num} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs text-emerald-400 tabular-nums mt-0.5 shrink-0">
                      [{ref.num}]
                    </span>
                    <div>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{ref.citation}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
                        <span>{ref.tags.join(' · ')}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{ref.year}</span>
                      </div>
                    </div>
                  </div>
                  <a
                    href={ref.doi}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 whitespace-nowrap shrink-0"
                  >
                    <span>DOI</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
