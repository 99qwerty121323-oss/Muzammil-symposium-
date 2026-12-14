import { useMemo, useState } from 'react';
import { SECTION_2_PARADIGMS } from '../../data/paperContent';
import { evaluateLaMerState } from '../../lib/scienceMath';
import { KatexFormula } from '../KatexFormula';
import { LaMerSynthesis3D } from '../three/LaMerSynthesis3D';
import { FtirSpectrumPlot, XrdScherrerPlot } from '../charts/ScientificPlots';

export function SynthesisLabSection() {
  const [progress, setProgress] = useState(0.52);
  const [polyphenolConc, setPolyphenolConc] = useState(85);

  const lamer = useMemo(
    () => evaluateLaMerState(progress, polyphenolConc),
    [progress, polyphenolConc]
  );

  return (
    <section id="synthesis" className="py-16 border-b border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-emerald-400">02 · Literature Review &amp; Theoretical Framework</span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold text-white">
              3D Green Synthesis, LaMer Nucleation &amp; Characterization Lab
            </h2>
          </div>
          <div className="text-xs font-mono text-slate-400">
            E° ≈ +0.3 to +0.8 V vs. SHE · Zeta Potential −18 to −32 mV
          </div>
        </div>

        {/* 3D LaMer Nucleation & Growth Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0B0F17] p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-mono text-cyan-400">Active Thermodynamic Regime</div>
                <h3 className="mt-1 text-lg font-semibold text-white">{lamer.stageTitle}</h3>
              </div>

              <div className="space-y-3">
                <label className="block">
                  <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                    <span>Reaction Progress / Time (t)</span>
                    <span className="font-mono text-emerald-400 tabular-nums">{Math.round(progress * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="nano-slider w-full"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                    <span>Polyphenol Concentration (Gallic Acid Eq.)</span>
                    <span className="font-mono text-cyan-400 tabular-nums">{polyphenolConc} mg GAE/g</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="150"
                    step="1"
                    value={polyphenolConc}
                    onChange={(e) => setPolyphenolConc(Number(e.target.value))}
                    className="nano-slider w-full"
                  />
                </label>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#05070A] p-3.5 text-center">
                <div className="text-[11px] text-slate-400 mb-1">Gibbs-Thomson Nucleation Energy Barrier</div>
                <KatexFormula latex="\Delta G^* = \frac{16\pi\gamma^3}{3\Delta G_v^2}" displayMode />
                <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-800/80 text-xs font-mono tabular-nums">
                  <div>
                    <div className="text-slate-500 text-[10px]">Rel. Barrier ΔG*</div>
                    <div className="text-emerald-400 font-semibold">{(lamer.barrierNorm * 100).toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-[10px]">Zeta Potential</div>
                    <div className="text-cyan-400 font-semibold">{lamer.zetaPotentialMv.toFixed(1)} mV</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-[10px]">Est. Diameter</div>
                    <div className="text-white font-semibold">{lamer.predictedDiameterNm.toFixed(1)} nm</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
              <p>
                <strong className="text-white">Stage I (Activation):</strong> Precursor salts (Zn(NO₃)₂·6H₂O, FeCl₃·6H₂O,
                AgNO₃, Cu(CH₃COO)₂, TTIP) dissociate into hydrated Mⁿ⁺; vicinal –OH groups chelate Mⁿ⁺ and undergo
                enol-to-keto oxidation [1, 9].
              </p>
              <p>
                <strong className="text-white">Stage II (S &gt; S_crit):</strong> Polyphenol adsorption lowers surface
                interfacial energy γ, shrinking ΔG* and triggering uniform burst nucleation [2].
              </p>
              <p>
                <strong className="text-white">Stage III (Steric Termination):</strong> Biomolecules arrest Ostwald
                ripening on high-energy planes via −18 to −32 mV repulsion [8, 9, 12].
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[420px]">
            <LaMerSynthesis3D progress={progress} polyphenolConc={polyphenolConc} />
          </div>
        </div>

        {/* Equation 1 Banner + XRD & FTIR Characterization Plots */}
        <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-emerald-400">Equation (1) — Debye-Scherrer Crystallite Size</div>
            <p className="mt-1 text-sm text-slate-300">
              Using K = 0.90 and Cu Kα radiation (λ = 0.15406 nm), XRD confirms hexagonal wurtzite ZnO at D = 12.77 nm [8]
              and Camellia sinensis CuO at 10.7–30.9 nm [12].
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#05070A] px-6 py-2 shrink-0">
            <KatexFormula latex="D = \frac{K\lambda}{\beta\cos\theta}" displayMode />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <XrdScherrerPlot />
          <FtirSpectrumPlot />
        </div>

        {/* 2.1 Synthesis Paradigm Comparison Matrix */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">2.1 Conventional vs. Green Synthesis Paradigms</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SECTION_2_PARADIGMS.map((p) => (
              <div
                key={p.id}
                className={`rounded-xl border p-5 space-y-3 ${
                  p.id === 'green'
                    ? 'border-emerald-500/40 bg-gradient-to-b from-[#0D3B26]/35 to-[#0B0F17]'
                    : 'border-slate-800 bg-[#0B0F17]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-base font-semibold text-white">{p.title}</h4>
                  <span
                    className={`text-[11px] font-mono ${
                      p.id === 'green' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {p.ecoRating}
                  </span>
                </div>
                <div className="text-xs space-y-2 text-slate-300">
                  <div>
                    <span className="text-slate-500">Reagents / Route:</span> {p.reagents}
                  </div>
                  <div>
                    <span className="text-slate-500">Conditions:</span> {p.conditions}
                  </div>
                  <div>
                    <span className="text-slate-500">Advantages:</span> {p.pros}
                  </div>
                  <div>
                    <span className="text-slate-500">Constraints:</span> {p.cons}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
