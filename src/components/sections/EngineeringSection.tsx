import { useState } from 'react';
import { ENGINEERING_MODULES } from '../../data/paperContent';
import { FolinCiocalteuPlot } from '../charts/ScientificPlots';
import { EngineeringReactors3D, type EngineeringModeId } from '../three/EngineeringReactors3D';

export function EngineeringSection() {
  const [reactorMode, setReactorMode] = useState<EngineeringModeId>('magnetic');
  const [magnetActive, setMagnetActive] = useState(true);
  const [solarIntensity, setSolarIntensity] = useState(0.82);
  const [targetTpc, setTargetTpc] = useState(75);
  const [scavengerLevel, setScavengerLevel] = useState<'clean' | 'matrix' | 'regenerated'>('clean');

  return (
    <section id="engineering" className="py-16 border-b border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-emerald-400">04 · Engineering Challenges, Magnetic Recovery &amp; Scalability</span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold text-white">
              3D Industrial Treatment Plant &amp; Reactor Sandbox
            </h2>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-1">
            <button
              type="button"
              onClick={() => setReactorMode('magnetic')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                reactorMode === 'magnetic'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              NdFeB Magnetic Separator
            </button>
            <button
              type="button"
              onClick={() => setReactorMode('solar_ptr')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                reactorMode === 'solar_ptr'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Solar PTR / CPC Collector
            </button>
          </div>
        </div>

        {/* 3D Reactor Sandbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0B0F17] p-5 flex flex-col justify-between space-y-5">
            {reactorMode === 'magnetic' ? (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-mono text-emerald-400">Fe₃O₄@ZnO Core–Shell Recovery [4, 6]</div>
                  <h3 className="mt-1 text-lg font-semibold text-white">
                    External NdFeB Magnetic Core–Shell Separator
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    Eliminates ultrafiltration membrane fouling by pairing superparamagnetic magnetite (M_s &gt; 40 emu/g
                    via VSM) with n-n / p-n heterojunction charge separation. External NdFeB magnets reclaim &gt;96% of
                    catalyst mass within minutes while keeping Zn²⁺/Fe³⁺ leaching below WHO ICP-OES limits [6].
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setMagnetActive((v) => !v)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
                    magnetActive
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-[#05070A] text-slate-200 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {magnetActive ? 'Deactivate NdFeB Magnet (Resume Flow)' : 'Activate NdFeB Magnet (>96% Capture)'}
                </button>

                {/* 5-6 Cycle Efficiency Retention Strip */}
                <div className="rounded-lg border border-slate-800 bg-[#05070A] p-3.5 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Multi-Cycle Photocatalytic Retention</span>
                    <span className="font-mono text-emerald-400 tabular-nums">85–92% (Cycles 1–6)</span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 pt-1">
                    {[98, 95, 93, 90, 88, 86].map((eff, idx) => (
                      <div key={idx} className="text-center">
                        <div className="h-14 w-full rounded bg-slate-900 flex items-end p-0.5">
                          <div
                            className="w-full rounded-sm bg-emerald-500/80"
                            style={{ height: `${eff}%` }}
                          />
                        </div>
                        <span className="mt-1 block text-[10px] font-mono text-slate-400">C{idx + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-mono text-cyan-400">Continuous-Flow Immobilized Systems [3, 4]</div>
                  <h3 className="mt-1 text-lg font-semibold text-white">
                    Solar Parabolic Trough (PTR) &amp; Compound Parabolic Collector (CPC)
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    Immobilizing green TiO₂/ZnO onto porous ceramic tiles, PVDF electrospun mats, or chitosan-alginate
                    beads prevents downstream nanoparticle escape and drives pilot-scale tannery effluent degradation
                    (82.26% COD and 76.48% total Cr removal) under natural sunlight [3, 4].
                  </p>
                </div>

                <label className="block">
                  <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                    <span>Solar Concentrator Irradiance</span>
                    <span className="font-mono text-cyan-400 tabular-nums">{Math.round(solarIntensity * 1000)} W/m²</span>
                  </div>
                  <input
                    type="range"
                    min="0.3"
                    max="1"
                    step="0.02"
                    value={solarIntensity}
                    onChange={(e) => setSolarIntensity(Number(e.target.value))}
                    className="nano-slider w-full"
                  />
                </label>

                <div className="rounded-lg border border-slate-800 bg-[#05070A] p-3 text-xs text-slate-300 space-y-1 font-mono">
                  <div className="text-cyan-400">Substrates: Ceramic Tiles · PVDF Mats · Chitosan-Alginate</div>
                  <div>Pilot Tannery COD Removal: 82.26% [3]</div>
                  <div>Pilot Total Cr Removal: 76.48% [3]</div>
                </div>
              </div>
            )}

            {/* Effluent Matrix & Sorbent Regeneration Module */}
            <div className="border-t border-slate-800 pt-4 space-y-2">
              <div className="text-xs font-semibold text-white">Real Effluent Matrix &amp; Regeneration Chemistry</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'clean' as const, label: 'Synthetic Effluent' },
                  { id: 'matrix' as const, label: 'Cl⁻/SO₄²⁻/HCO₃⁻ + NOM' },
                  { id: 'regenerated' as const, label: '0.05 M NaOH / EDTA Regen' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setScavengerLevel(st.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium border whitespace-nowrap shrink-0 transition-colors ${
                      scavengerLevel === st.id
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-[#05070A] text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {scavengerLevel === 'clean' &&
                  'Baseline aqueous kinetic rate without competing inorganic anions or natural organic matter.'}
                {scavengerLevel === 'matrix' &&
                  'Competing inorganic anions (Cl⁻, SO₄²⁻, HCO₃⁻) scavenge ·OH radicals while NOM blocks sorption mesopores.'}
                {scavengerLevel === 'regenerated' &&
                  'Mild alkaline/ethanolic desorption (0.05 M NaOH or dilute EDTA) desorbs heavy metals while preserving surface carboxylates [7, 11].'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[420px]">
            <EngineeringReactors3D
              mode={reactorMode}
              magnetActive={magnetActive}
              solarIntensity={solarIntensity}
            />
          </div>
        </div>

        {/* Folin-Ciocalteu TPC Plot + 4 Engineering Challenge Cards */}
        <FolinCiocalteuPlot targetTpc={targetTpc} onChangeTpc={setTargetTpc} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ENGINEERING_MODULES.map((mod) => (
            <div key={mod.id} className="rounded-xl border border-slate-800 bg-[#0B0F17] p-5 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-white">{mod.title}</h3>
                <span className="text-[11px] font-mono text-emerald-400">{mod.metric}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">{mod.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
