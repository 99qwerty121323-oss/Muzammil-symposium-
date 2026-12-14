import { useState } from 'react';
import { ADSORPTION_DATASETS, type AdsorptionDataset } from '../../data/paperContent';
import { canExciteBandgap, wavelengthToEv } from '../../lib/scienceMath';
import { KatexFormula } from '../KatexFormula';
import { AdsorptionKineticsPlot, PhotocatalysisPlots } from '../charts/ScientificPlots';
import {
  RemediationStage3D,
  type AdsorbateIon,
  type AntimicrobialMechanism,
  type PhotocatalystType,
  type RemediationModelId,
} from '../three/RemediationStage3D';

export function RemediationSection() {
  const [activeModel, setActiveModel] = useState<RemediationModelId>('adsorption');
  const [activeIon, setActiveIon] = useState<AdsorbateIon>('Pb2+');
  const [injectionCount, setInjectionCount] = useState(1);
  const [selectedDataset, setSelectedDataset] = useState<AdsorptionDataset>(ADSORPTION_DATASETS[0]);
  const [c0MgL, setC0MgL] = useState(50);

  const [wavelengthNm, setWavelengthNm] = useState(410);
  const [photocatalyst, setPhotocatalyst] = useState<PhotocatalystType>('neem_zno');
  const [antimicrobialMech, setAntimicrobialMech] = useState<AntimicrobialMechanism>(1);

  const photonEv = wavelengthToEv(wavelengthNm);
  const targetEg = photocatalyst === 'neem_zno' ? 2.95 : photocatalyst === 'jatropha_tio2' ? 3.2 : 3.37;
  const isExcited = canExciteBandgap(wavelengthNm, targetEg);

  const handleSelectIon = (ion: AdsorbateIon) => {
    setActiveIon(ion);
    setInjectionCount((c) => c + 1);
    const matching = ADSORPTION_DATASETS.find((d) =>
      ion === 'Cr6+' ? d.targetIon === 'Cr⁶⁺' : ion === 'Cd2+' ? d.targetIon === 'Cd²⁺' : ion === 'Cu2+' ? d.targetIon === 'Cu²⁺' : d.id === 'tea_nzvi_pb'
    );
    if (matching) setSelectedDataset(matching);
  };

  return (
    <section id="remediation" className="py-16 border-b border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-emerald-400">03 · Wastewater Remediation Mechanisms</span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold text-white">
              Three Coupled 3D Remediation Pathways
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-1">
            <button
              type="button"
              onClick={() => setActiveModel('adsorption')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeModel === 'adsorption'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              3A. Adsorption &amp; Redox
            </button>
            <button
              type="button"
              onClick={() => setActiveModel('photocatalysis')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeModel === 'photocatalysis'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              3B. Urbach Photocatalysis
            </button>
            <button
              type="button"
              onClick={() => setActiveModel('antimicrobial')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeModel === 'antimicrobial'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              3C. Ag/CuO Disinfection
            </button>
          </div>
        </div>

        {/* Interactive 3D Stage + Dedicated Mechanism Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0B0F17] p-5 flex flex-col justify-between space-y-4">
            {activeModel === 'adsorption' && (
              <>
                <div className="space-y-3">
                  <div className="text-xs font-mono text-emerald-400">Model 3A · pH_pzc ≈ 5.5–6.8</div>
                  <h3 className="text-lg font-semibold text-white">
                    Surface Adsorption, Ion Exchange &amp; Coupled Redox Immobilization
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Deprotonated carboxylate (–COO⁻), phenolic hydroxyl (–OH), and amine (–NH₂) ligands drive
                    electrostatic attraction and inner-sphere bidentate complexation [7]. nZVI (E°(Fe²⁺/Fe⁰) = −0.44 V)
                    reduces toxic Cr⁶⁺ oxyanions into sparingly soluble Cr(OH)₃ and Fe(III)–Cr(III) oxyhydroxides [10].
                  </p>

                  <div>
                    <div className="text-xs text-slate-400 mb-2">Inject Contaminant Ions into 3D Reactor</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {(['Pb2+', 'Cd2+', 'Cu2+', 'Cr6+'] as AdsorbateIon[]).map((ion) => (
                        <button
                          key={ion}
                          type="button"
                          onClick={() => handleSelectIon(ion)}
                          className={`px-2.5 py-2 rounded-lg text-xs font-mono font-medium border transition-colors whitespace-nowrap shrink-0 ${
                            activeIon === ion
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                              : 'bg-[#05070A] text-slate-300 border-slate-800 hover:text-white'
                          }`}
                        >
                          Inject {ion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#05070A] p-3 space-y-2">
                  <div className="text-[11px] font-mono text-slate-400">Equations (2) &amp; (3) — Langmuir &amp; Pseudo-2nd-Order</div>
                  <KatexFormula latex="q_e = \frac{q_{\max} K_L C_e}{1 + K_L C_e}, \qquad R_L = \frac{1}{1 + K_L C_0}" displayMode />
                  <KatexFormula latex="\frac{t}{q_t} = \frac{1}{k_2 q_e^2} + \frac{t}{q_e}" displayMode />
                </div>
              </>
            )}

            {activeModel === 'photocatalysis' && (
              <>
                <div className="space-y-3">
                  <div className="text-xs font-mono text-cyan-400">Model 3B · Bandgap Engineering</div>
                  <h3 className="text-lg font-semibold text-white">
                    Defect-Engineered Semiconductor Photocatalysis
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Carbonaceous residues and oxygen vacancies from Azadirachta indica extract introduce mid-gap Urbach
                    states narrowing ZnO from 3.37 eV (UV λ &lt; 387 nm) to 2.95 eV (visible λ ≤ 420 nm) [8]. Valence
                    holes (h⁺_VB, +2.80 V vs. NHE) and CB electrons generate ·OH and ·O₂⁻ radicals that mineralize
                    methylene blue, Congo red, and reactive black 5 into CO₂, H₂O, NO₃⁻, and SO₄²⁻ [4, 6].
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'neem_zno' as PhotocatalystType, label: 'Neem ZnO (2.95 eV)' },
                      { id: 'jatropha_tio2' as PhotocatalystType, label: 'Jatropha TiO₂ (3.20 eV)' },
                      { id: 'pristine_zno' as PhotocatalystType, label: 'Pristine ZnO (3.37 eV)' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPhotocatalyst(opt.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
                          photocatalyst === opt.id
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                            : 'bg-[#05070A] text-slate-300 border-slate-800 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <label className="block pt-1">
                    <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                      <span>Incident Solar Wavelength (λ)</span>
                      <span className="font-mono text-cyan-400 tabular-nums">
                        {wavelengthNm} nm ({photonEv.toFixed(2)} eV)
                      </span>
                    </div>
                    <input
                      type="range"
                      min="280"
                      max="620"
                      step="5"
                      value={wavelengthNm}
                      onChange={(e) => setWavelengthNm(Number(e.target.value))}
                      className="nano-slider w-full"
                    />
                  </label>

                  <div
                    className={`rounded-lg border px-3 py-2 text-xs font-mono ${
                      isExcited
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                    }`}
                  >
                    {isExcited
                      ? `● Photoexcitation Active (hν = ${photonEv.toFixed(2)} eV ≥ Eg = ${targetEg.toFixed(2)} eV)`
                      : `▲ Sub-Bandgap Photon (hν = ${photonEv.toFixed(2)} eV < Eg = ${targetEg.toFixed(2)} eV)`}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#05070A] p-3">
                  <div className="text-[11px] font-mono text-slate-400">Equation (4) — Photoexcitation &amp; 1st-Order Kinetics</div>
                  <KatexFormula
                    latex="\text{NP} + h\nu \rightarrow e^-_{\text{CB}} + h^+_{\text{VB}}, \qquad \ln\left(\frac{C_0}{C_t}\right) = k_{\text{app}} t"
                    displayMode
                  />
                </div>
              </>
            )}

            {activeModel === 'antimicrobial' && (
              <>
                <div className="space-y-3">
                  <div className="text-xs font-mono text-emerald-400">Model 3C · Zero THMs / Haloacetic Acids</div>
                  <h3 className="text-lg font-semibold text-white">
                    Synergistic Ag &amp; Monoclinic CuO Antimicrobial Disinfection
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Eliminates multidrug-resistant waterborne pathogens without forming carcinogenic trihalomethanes
                    (THMs) or haloacetic acids associated with chlorination [5, 12].
                  </p>

                  <div className="space-y-1.5">
                    {[
                      {
                        id: 1 as AntimicrobialMechanism,
                        title: '1. Electrostatic Adhesion & Membrane Pits',
                        desc: 'Physical pit formation across lipopolysaccharide (LPS) outer cell envelopes.',
                      },
                      {
                        id: 2 as AntimicrobialMechanism,
                        title: '2. Ag⁺ / Cu²⁺ Dissolution & Thiol Binding',
                        desc: 'Sustained ion release binds cysteine thiol (–SH) groups in respiratory dehydrogenases, halting ATP synthesis.',
                      },
                      {
                        id: 3 as AntimicrobialMechanism,
                        title: '3. Intracellular ROS & DNA Cleavage',
                        desc: 'H₂O₂ and ·OH radicals trigger lipid peroxidation and double-strand DNA cleavage.',
                      },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setAntimicrobialMech(m.id)}
                        className={`w-full text-left rounded-lg border p-3 transition-colors ${
                          antimicrobialMech === m.id
                            ? 'border-emerald-500/50 bg-emerald-500/10 text-white'
                            : 'border-slate-800 bg-[#05070A] text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-semibold">{m.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#05070A] p-3 text-xs font-mono text-slate-300 space-y-1">
                  <div className="text-emerald-400">Camellia sinensis CuO Empirical Benchmark [12]:</div>
                  <div>Target: Escherichia coli · MIC: 62.5–500 μg/mL</div>
                  <div>Inhibition Zone: up to 29 mm (300 °C annealing)</div>
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-7 min-h-[430px]">
            <RemediationStage3D
              activeModel={activeModel}
              activeIon={activeIon}
              injectionCount={injectionCount}
              wavelengthNm={wavelengthNm}
              photocatalyst={photocatalyst}
              antimicrobialMech={antimicrobialMech}
            />
          </div>
        </div>

        {/* Synchronized Empirical Plots below the 3D Stage */}
        {activeModel === 'adsorption' && (
          <AdsorptionKineticsPlot
            dataset={selectedDataset}
            c0MgL={c0MgL}
            onSelectDataset={setSelectedDataset}
            onChangeC0={setC0MgL}
          />
        )}

        {activeModel === 'photocatalysis' && <PhotocatalysisPlots wavelengthNm={wavelengthNm} />}
      </div>
    </section>
  );
}
