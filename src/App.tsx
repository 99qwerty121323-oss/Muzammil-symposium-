import { useState } from 'react';
import {
  EnergyComparisonGroupedChart,
  JvCharacteristicChart,
  ProgressionBarCharts,
} from './components/charts/AgroSolarCharts';
import {
  AgrivoltaicSimulatorCard,
  NanoSolarArchitectureCard,
  SynthesisMethodologyCard,
} from './components/InteractiveDiagrams';
import { PosterPreviewModal } from './components/PosterPreviewModal';
import { DEFAULT_AGRO_SIM, type AgroSimInput } from './lib/agroSolarMath';

const CONCLUSIONS = [
  {
    title: 'Enhanced Solar Generation',
    text: 'Quantum-dot and dye-sensitized green nano-coatings widen light absorption and lift efficiency from 16.0% to 24.2%.',
  },
  {
    title: 'Zero-Toxicity Green Synthesis',
    text: 'Plant leaf extracts replace harsh chemical reductants, producing eco-safe TiO₂ and ZnO nanoparticles at ambient temperature.',
  },
  {
    title: '+22% to +26% Crop Yield Boost',
    text: 'Controlled solar shading lowers heat stress while smart moisture nano-sensors and nano-fertilizers raise crop yield up to 17.5 t/ha.',
  },
  {
    title: 'Scalable Agro-Photovoltaic Farms',
    text: 'Dual-use solar-crop fields generate clean rural electricity and food security simultaneously on shared agricultural land.',
  },
];

export default function App() {
  const [simInput, setSimInput] = useState<AgroSimInput>(DEFAULT_AGRO_SIM);
  const [posterOpen, setPosterOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F1F5EE] text-[#12281D]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#0A2E1D] bg-[#0D3B26] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="text-base sm:text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            PMAS-AAUR GreenNano
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-xs font-medium text-[#D1E7D8]"
          >
            <a href="#overview" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Overview
            </a>
            <a href="#synthesis" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Synthesis
            </a>
            <a href="#solar" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Solar Power
            </a>
            <a href="#agro" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Agro-Yield
            </a>
            <a href="#results" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Results
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              className="rounded-lg border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
            >
              View Poster
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Institutional Symposium Hero */}
        <section id="overview" className="bg-[#0D3B26] text-white border-b border-[#145335]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#BCE3C8]">
              <span className="font-semibold text-white">
                PMAS-Arid Agriculture University Rawalpindi · Faculty of Sciences
              </span>
              <span aria-hidden="true">·</span>
              <span>Department of Physics &amp; Department of Chemistry</span>
              <span aria-hidden="true">·</span>
              <span>National Symposium 2026 (14–15 Dec)</span>
            </div>

            <div className="max-w-4xl space-y-2.5">
              <h1 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-white text-balance">
                Green Nanotechnology for Enhanced Solar Power Production and Sustainable Crop Yield
              </h1>
              <p className="text-sm sm:text-base text-[#D7ECDD]">
                Plant-derived TiO₂ and ZnO nanomaterials for high-efficiency agro-photovoltaics, boosting solar conversion efficiency while protecting crop growth underneath.
              </p>
            </div>

            <div className="text-xs text-[#BCE3C8]">
              Presenters: Research Team, Department of Physics &amp; Chemistry, PMAS-Arid Agriculture University Rawalpindi
            </div>
          </div>
        </section>

        {/* 4-Column Quick Metrics */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#C8D7C8] bg-white p-4 space-y-1">
              <div className="text-xs text-slate-600">Solar Efficiency Gain</div>
              <div className="text-2xl font-display font-bold tabular-nums text-[#0D3B26]">
                16.0% → 24.2%
              </div>
              <div className="text-xs text-[#15803D]">Quantum-dot &amp; dye nano-coatings</div>
            </div>

            <div className="rounded-xl border border-[#C8D7C8] bg-white p-4 space-y-1">
              <div className="text-xs text-slate-600">Crop Yield Boost</div>
              <div className="text-2xl font-display font-bold tabular-nums text-[#15803D]">
                +22% to +26%
              </div>
              <div className="text-xs text-slate-600">Microclimate shading + nano-sensors</div>
            </div>

            <div className="rounded-xl border border-[#C8D7C8] bg-white p-4 space-y-1">
              <div className="text-xs text-slate-600">Peak Harvest Density</div>
              <div className="text-2xl font-display font-bold tabular-nums text-[#0D3B26]">
                17.5 tons/ha
              </div>
              <div className="text-xs text-slate-600">Up from 4.1 t/ha baseline (2018)</div>
            </div>

            <div className="rounded-xl border border-[#C8D7C8] bg-white p-4 space-y-1">
              <div className="text-xs text-slate-600">Synthesis Method</div>
              <div className="text-2xl font-display font-bold text-[#0D3B26]">
                Zero-Toxicity
              </div>
              <div className="text-xs text-slate-600">Aqueous TiO₂ / ZnO leaf extracts</div>
            </div>
          </div>
        </section>

        {/* Introduction & Green Synthesis Methodology */}
        <section id="synthesis" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Introduction & Objectives */}
            <div className="lg:col-span-5 rounded-xl border border-[#C8D7C8] bg-white p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <h2 className="text-lg font-display font-bold text-[#0D3B26]">
                  Introduction &amp; Objectives
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Conventional solar panels reflect valuable light wavelengths and compete with farmland for open space. Using green plant extracts, we synthesize eco-safe <strong>TiO₂</strong> and <strong>ZnO</strong> nanomaterials that upgrade both electricity generation and crop productivity.
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Our goal is to unite clean energy and agriculture on the same land—capturing broader sunlight overhead while maintaining cooler, moisture-balanced soil below.
                </p>
              </div>

              {/* Clean Nexus Mini-Flow */}
              <div className="rounded-lg border border-[#DCE7DC] bg-[#F7FAF6] p-3.5">
                <div className="text-xs font-semibold text-[#0D3B26] mb-2">
                  Energy–Agriculture Nexus Pathway
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-md bg-white border border-[#DCE7DC] p-2">
                    <div className="font-semibold text-[#15803D]">Plant Extracts</div>
                    <div className="text-[11px] text-slate-600">Natural reductants</div>
                  </div>
                  <div className="rounded-md bg-white border border-[#DCE7DC] p-2">
                    <div className="font-semibold text-[#0D3B26]">TiO₂ / ZnO</div>
                    <div className="text-[11px] text-slate-600">Green nanoparticles</div>
                  </div>
                  <div className="rounded-md bg-white border border-[#DCE7DC] p-2">
                    <div className="font-semibold text-[#15803D]">Dual Yield</div>
                    <div className="text-[11px] text-slate-600">Solar + Crops</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SynthesisMethodologyCard />
            </div>
          </div>
        </section>

        {/* Nanotechnology for Power Production + J-V Efficiency Chart */}
        <section id="solar" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6">
              <NanoSolarArchitectureCard />
            </div>

            <div className="lg:col-span-6 rounded-xl border border-[#C8D7C8] bg-white p-6 flex flex-col justify-between">
              <JvCharacteristicChart />
            </div>
          </div>
        </section>

        {/* Interactive Agro-Yield & Agrivoltaic Farm Simulator */}
        <AgrivoltaicSimulatorCard simInput={simInput} onChange={setSimInput} />

        {/* Experimental Results Charts & Conclusions */}
        <section id="results" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 pb-10 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 rounded-xl border border-[#C8D7C8] bg-white p-6">
              <ProgressionBarCharts />
            </div>

            <div className="lg:col-span-6 rounded-xl border border-[#C8D7C8] bg-white p-6">
              <EnergyComparisonGroupedChart />
            </div>
          </div>

          <div className="rounded-xl border border-[#C8D7C8] bg-white p-6 space-y-4">
            <div>
              <h2 className="text-lg font-display font-bold text-[#0D3B26]">
                Conclusions &amp; Future Outlook
              </h2>
              <p className="text-xs text-slate-600">
                Key takeaways from green nano-enhanced agro-photovoltaic trials
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CONCLUSIONS.map((item, idx) => (
                <div
                  key={item.title}
                  className="rounded-lg border border-[#DCE7DC] bg-[#F7FAF6] p-4 space-y-1.5"
                >
                  <div className="text-[11px] font-mono font-semibold text-[#15803D]">
                    0{idx + 1}. Key Outcome
                  </div>
                  <h3 className="text-sm font-display font-bold text-[#0D3B26]">{item.title}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#0D3B26] text-white border-t border-[#145335] py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#BCE3C8]">
          <span>
            Presented at the National Symposium on Advances in Green Nanotechnology, 14–15 December 2026 · PMAS-AAUR
          </span>
          <button
            type="button"
            onClick={() => setPosterOpen(true)}
            className="text-white hover:underline whitespace-nowrap shrink-0 font-medium"
          >
            View Original Symposium Poster
          </button>
        </div>
      </footer>

      <PosterPreviewModal open={posterOpen} onClose={() => setPosterOpen(false)} />
    </div>
  );
}
