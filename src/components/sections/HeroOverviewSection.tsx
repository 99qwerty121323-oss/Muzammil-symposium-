import {
  HERO_MATERIALS,
  JUDGE_CATEGORIES,
  PAPER_META,
  VERBATIM_ABSTRACT,
  VERBATIM_INTRODUCTION,
  type HeroMaterialId,
  type PresentationCategory,
} from '../../data/paperContent';
import { NanoparticleAssembly3D } from '../three/NanoparticleAssembly3D';

interface HeroOverviewSectionProps {
  selectedMaterial: HeroMaterialId;
  onSelectMaterial: (id: HeroMaterialId) => void;
  activeCategory: PresentationCategory;
  onSelectCategory: (cat: PresentationCategory) => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
}

export function HeroOverviewSection({
  selectedMaterial,
  onSelectMaterial,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onChangeSearch,
}: HeroOverviewSectionProps) {
  const activeSpec = HERO_MATERIALS.find((m) => m.id === selectedMaterial) ?? HERO_MATERIALS[0];

  return (
    <section id="overview" className="relative pt-6 sm:pt-10 pb-16 border-b border-slate-800/80">
      {/* Subtle forest-emerald radial ambient gradient inspired by symposium & monolith palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-gradient-to-b from-[#0D3B26]/25 via-[#061812]/15 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Competition context metadata line — unboxed typography per zero-pill discipline */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mb-3 sm:mb-4">
          <span className="text-emerald-400 font-medium">{PAPER_META.symposium}</span>
          <span aria-hidden="true">·</span>
          <span>{PAPER_META.competitionVenue}</span>
          <span aria-hidden="true">·</span>
          <span>Poster Presentation by {PAPER_META.author}</span>
        </div>

        {/* Hero 2-column split: Paper Header + 3D Material Selector on Left | Live 3D Crystal Viewport on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
            <div>
              <h1 className="text-2xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight leading-[1.15] text-white [text-wrap:balance]">
                {PAPER_META.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-300">
                <span className="font-semibold text-emerald-300">{PAPER_META.author}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-slate-300">{PAPER_META.affiliation}</span>
              </div>
            </div>

            {/* 3D Material Selector */}
            <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">Interactive 3D Crystal Structure</span>
                <span className="text-xs font-mono text-emerald-400">{activeSpec.citationRef}</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {HERO_MATERIALS.map((mat) => {
                  const isActive = mat.id === selectedMaterial;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => onSelectMaterial(mat.id)}
                      className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors border whitespace-nowrap truncate ${
                        isActive
                          ? 'bg-gradient-to-r from-[#0D3B26] to-[#0B2A2E] text-white border-emerald-500/60'
                          : 'bg-[#05070A] text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {mat.name}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-slate-800/80 pt-3 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{activeSpec.formula}</span>
                  <span className="text-xs font-mono text-cyan-400 tabular-nums">{activeSpec.bandgapOrMetric}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{activeSpec.description}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] font-mono text-slate-300">
                  <span>Source: {activeSpec.botanicalSource}</span>
                  <span>Size: {activeSpec.crystalliteSize}</span>
                </div>
                <div className="text-[11px] font-mono text-emerald-400">{activeSpec.keyBenchmark}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 min-h-[400px] lg:min-h-[480px]">
              <NanoparticleAssembly3D materialId={selectedMaterial} />
            </div>
          </div>
        </div>

        {/* Judge Quick-Explore Category & Presentation Filter Bar */}
        <div className="mt-10 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Judge Presentation Explorer &amp; Category Filter</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Filter interactive 3D models, kinetic equations, and empirical benchmarks by evaluation category
              </p>
            </div>
            <div className="w-full lg:w-64">
              <label htmlFor="judge-search" className="sr-only">
                Filter presentation modules or keywords
              </label>
              <input
                id="judge-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onChangeSearch(e.target.value)}
                placeholder="Search ZnO, 288.18, Scherrer..."
                className="w-full rounded-lg border border-slate-700 bg-[#05070A] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Presentation categories">
            {JUDGE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-[#05070A] text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full Verbatim Abstract & Section 1 Introduction */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <article className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0B0F17] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-xl font-semibold text-white">01. Complete Abstract</h2>
              <span className="text-xs font-mono text-slate-400">WHO &amp; NEQS Compliance</span>
            </div>
            {VERBATIM_ABSTRACT.map((para, i) => (
              <p key={i} className="text-sm sm:text-[15px] leading-relaxed text-slate-300">
                {para}
              </p>
            ))}
          </article>

          <article className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0B0F17] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-xl font-semibold text-white">Introduction &amp; Basin Context</h2>
              <span className="text-xs font-mono text-emerald-400">Potohar &amp; Indus</span>
            </div>
            {VERBATIM_INTRODUCTION.map((para, i) => (
              <p key={i} className="text-sm leading-relaxed text-slate-300">
                {para}
              </p>
            ))}
          </article>
        </div>

        {/* Key Quantitative Benchmarks Strip */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="text-xs text-slate-400">Specific Surface Area</div>
            <div className="mt-1 text-2xl font-mono font-semibold text-white tabular-nums">80–150 m²/g</div>
            <div className="mt-1 text-xs text-emerald-400">1–100 nm quantum confinement [2, 4]</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="text-xs text-slate-400">Max Pb²⁺ Chemisorption</div>
            <div className="mt-1 text-2xl font-mono font-semibold text-white tabular-nums">288.18 mg/g</div>
            <div className="mt-1 text-xs text-emerald-400">Green tea nZVI-biochar [11]</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="text-xs text-slate-400">Solar PTR Tannery Removal</div>
            <div className="mt-1 text-2xl font-mono font-semibold text-white tabular-nums">82.26% COD</div>
            <div className="mt-1 text-xs text-cyan-400">76.48% Cr via Jatropha TiO₂ [3]</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="text-xs text-slate-400">Ambient Phytosynthesis</div>
            <div className="mt-1 text-2xl font-mono font-semibold text-white tabular-nums">25–60 °C</div>
            <div className="mt-1 text-xs text-cyan-400">1 atm · 11–38 nm XRD crystallites [1, 8, 12]</div>
          </div>
        </div>
      </div>
    </section>
  );
}
