import { useMemo, useState } from 'react';
import {
  ADSORPTION_DATASETS,
  FTIR_PEAKS,
  type AdsorptionDataset,
  type FtirPeak,
} from '../../data/paperContent';
import {
  calculateAbsorbanceFromTpc,
  calculateLangmuirQe,
  calculatePhotocatalyticDecay,
  calculatePseudoSecondOrder,
  calculateScherrerSize,
  calculateSeparationFactorRL,
  generateXrdPattern,
} from '../../lib/scienceMath';

export function XrdScherrerPlot() {
  const [xrdMat, setXrdMat] = useState<'zno' | 'cuo'>('zno');
  const [fwhmDeg, setFwhmDeg] = useState(0.654);
  const [twoThetaDeg, setTwoThetaDeg] = useState(36.25);

  const handleSelectMaterial = (mat: 'zno' | 'cuo') => {
    setXrdMat(mat);
    if (mat === 'zno') {
      setTwoThetaDeg(36.25);
      setFwhmDeg(0.654); // D = 12.77 nm
    } else {
      setTwoThetaDeg(38.71);
      setFwhmDeg(0.49); // ~17.2 nm inside 10.7-30.9 nm range
    }
  };

  const crystalliteD = useMemo(
    () => calculateScherrerSize(fwhmDeg, twoThetaDeg, 0.9, 0.15406),
    [fwhmDeg, twoThetaDeg]
  );

  const pattern = useMemo(() => {
    const baseFwhm = xrdMat === 'zno' ? 0.654 : 0.49;
    return generateXrdPattern(xrdMat, fwhmDeg / baseFwhm);
  }, [xrdMat, fwhmDeg]);

  const width = 520;
  const height = 210;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 34;

  const polylinePts = useMemo(() => {
    return pattern
      .map((pt) => {
        const x = padL + ((pt.twoTheta - 25) / 50) * (width - padL - padR);
        const y = height - padB - (Math.min(115, pt.intensity) / 115) * (height - padT - padB);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [pattern]);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-base font-semibold text-slate-100">XRD Diffractogram &amp; Scherrer Size Calculator</h4>
          <p className="text-xs text-slate-400">
            Cu Kα (λ = 0.15406 nm) · Shape factor K = 0.90
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-[#05070A] p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => handleSelectMaterial('zno')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              xrdMat === 'zno'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Azadirachta indica ZnO
          </button>
          <button
            type="button"
            onClick={() => handleSelectMaterial('cuo')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              xrdMat === 'cuo'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Camellia sinensis CuO
          </button>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible" role="img" aria-label="XRD Diffractogram">
        {[0, 25, 50, 75, 100].map((val) => {
          const y = height - padB - (val / 115) * (height - padT - padB);
          return (
            <g key={val}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(148,163,184,0.12)" />
              <text x={padL - 8} y={y + 3} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                {val}
              </text>
            </g>
          );
        })}
        {[25, 35, 45, 55, 65, 75].map((ang) => {
          const x = padL + ((ang - 25) / 50) * (width - padL - padR);
          return (
            <text key={ang} x={x} y={height - 12} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
              {ang}°
            </text>
          );
        })}
        <polyline
          fill="none"
          stroke={xrdMat === 'zno' ? '#10B981' : '#06B6D4'}
          strokeWidth="2"
          points={polylinePts}
        />
        {pattern
          .filter((p) => p.hkl && p.intensity > 28)
          .map((p) => {
            const x = padL + ((p.twoTheta - 25) / 50) * (width - padL - padR);
            const y = height - padB - (Math.min(115, p.intensity) / 115) * (height - padT - padB);
            return (
              <text
                key={`${p.twoTheta}-${p.hkl}`}
                x={x}
                y={y - 6}
                textAnchor="middle"
                className="fill-slate-300 text-[9px] font-mono"
              >
                {p.hkl}
              </text>
            );
          })}
        <text x={width / 2} y={height - 1} textAnchor="middle" className="fill-slate-400 text-[10px]">
          2θ Position (degrees)
        </text>
      </svg>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-800/80 pt-4">
        <label className="block">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>FWHM (β)</span>
            <span className="font-mono text-slate-200 tabular-nums">{fwhmDeg.toFixed(3)}°</span>
          </div>
          <input
            type="range"
            min="0.27"
            max="0.90"
            step="0.005"
            value={fwhmDeg}
            onChange={(e) => setFwhmDeg(Number(e.target.value))}
            className="nano-slider w-full"
          />
        </label>

        <label className="block">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>Peak 2θ</span>
            <span className="font-mono text-slate-200 tabular-nums">{twoThetaDeg.toFixed(2)}°</span>
          </div>
          <input
            type="range"
            min="28"
            max="68"
            step="0.1"
            value={twoThetaDeg}
            onChange={(e) => setTwoThetaDeg(Number(e.target.value))}
            className="nano-slider w-full"
          />
        </label>

        <div className="rounded-lg bg-[#05070A] border border-slate-800 px-3 py-2 flex flex-col justify-center">
          <span className="text-[11px] text-slate-400">Calculated Crystallite Size D</span>
          <span className="text-lg font-mono font-semibold text-emerald-400 tabular-nums">
            {crystalliteD.toFixed(2)} nm
          </span>
        </div>
      </div>
    </div>
  );
}

export function FtirSpectrumPlot() {
  const [selectedPeak, setSelectedPeak] = useState<FtirPeak>(FTIR_PEAKS[0]);

  const width = 520;
  const height = 200;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 34;

  // Generate transmittance curve (100% baseline with downward Gaussian absorbance dips)
  const curvePts = useMemo(() => {
    const pts: string[] = [];
    for (let cm = 4000; cm >= 400; cm -= 20) {
      let trans = 94;
      for (const pk of FTIR_PEAKS) {
        const sigma = pk.id === 'oh' ? 175 : pk.id === 'co_cc' ? 58 : 38;
        const diff = cm - pk.centerCm1;
        trans -= pk.intensity * 62 * Math.exp(-(diff * diff) / (2 * sigma * sigma));
      }
      const x = padL + ((4000 - cm) / 3600) * (width - padL - padR);
      const y = height - padB - (Math.max(10, trans) / 100) * (height - padT - padB);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 className="text-base font-semibold text-slate-100">FTIR Vibrational Spectrum Explorer</h4>
          <p className="text-xs text-slate-400">
            Select a diagnostic band (4000–400 cm⁻¹) to inspect phytochemical capping &amp; M–O lattice modes
          </p>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible" role="img" aria-label="FTIR Transmittance Spectrum">
        {[20, 50, 80, 100].map((val) => {
          const y = height - padB - (val / 100) * (height - padT - padB);
          return (
            <g key={val}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(148,163,184,0.12)" />
              <text x={padL - 8} y={y + 3} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                {val}%
              </text>
            </g>
          );
        })}
        {[4000, 3400, 2500, 1650, 1000, 400].map((cm) => {
          const x = padL + ((4000 - cm) / 3600) * (width - padL - padR);
          return (
            <text key={cm} x={x} y={height - 12} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
              {cm}
            </text>
          );
        })}
        <polyline fill="none" stroke="#06B6D4" strokeWidth="2" points={curvePts} />

        {FTIR_PEAKS.map((pk) => {
          const x = padL + ((4000 - pk.centerCm1) / 3600) * (width - padL - padR);
          const trans = 94 - pk.intensity * 62;
          const y = height - padB - (trans / 100) * (height - padT - padB);
          const active = selectedPeak.id === pk.id;
          return (
            <g key={pk.id} className="cursor-pointer" onClick={() => setSelectedPeak(pk)}>
              <line
                x1={x}
                y1={padT}
                x2={x}
                y2={height - padB}
                stroke={active ? '#10B981' : 'rgba(148,163,184,0.2)'}
                strokeDasharray="3 3"
              />
              <circle cx={x} cy={y} r={active ? 6 : 4} fill={active ? '#10B981' : '#06B6D4'} />
              <text x={x} y={padT - 4} textAnchor="middle" className="fill-slate-300 text-[9px] font-mono">
                {pk.centerCm1}
              </text>
            </g>
          );
        })}
        <text x={width / 2} y={height - 1} textAnchor="middle" className="fill-slate-400 text-[10px]">
          Wavenumber (cm⁻¹)
        </text>
      </svg>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {FTIR_PEAKS.map((pk) => (
          <button
            key={pk.id}
            type="button"
            onClick={() => setSelectedPeak(pk)}
            className={`px-2.5 py-1.5 rounded-md text-xs font-mono whitespace-nowrap shrink-0 transition-colors ${
              selectedPeak.id === pk.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-[#05070A] text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {pk.wavenumberRange}
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-lg border border-slate-800 bg-[#05070A] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-emerald-300">{selectedPeak.assignment}</span>
          <span className="text-xs font-mono text-slate-400">
            {selectedPeak.wavenumberRange} · Ref {selectedPeak.citation}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{selectedPeak.mechanism}</p>
      </div>
    </div>
  );
}

export function AdsorptionKineticsPlot({
  dataset,
  c0MgL,
  onSelectDataset,
  onChangeC0,
}: {
  dataset: AdsorptionDataset;
  c0MgL: number;
  onSelectDataset: (ds: AdsorptionDataset) => void;
  onChangeC0: (val: number) => void;
}) {
  const rl = useMemo(() => calculateSeparationFactorRL(dataset.kL, c0MgL), [dataset.kL, c0MgL]);

  const width = 480;
  const height = 185;
  const padL = 46;
  const padR = 16;
  const padT = 14;
  const padB = 30;

  const isothermPts = useMemo(() => {
    const pts: string[] = [];
    for (let ce = 0; ce <= 120; ce += 4) {
      const qe = calculateLangmuirQe(dataset.qMaxMgG, dataset.kL, ce);
      const x = padL + (ce / 120) * (width - padL - padR);
      const y = height - padB - (qe / dataset.qMaxMgG) * (height - padT - padB);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [dataset]);

  const kineticPts = useMemo(() => {
    const pts: string[] = [];
    for (let t = 0; t <= 120; t += 4) {
      const { qt } = calculatePseudoSecondOrder(t, dataset.qMaxMgG, dataset.k2);
      const x = padL + (t / 120) * (width - padL - padR);
      const y = height - padB - (qt / dataset.qMaxMgG) * (height - padT - padB);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [dataset]);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-100">Empirical Langmuir Isotherm &amp; Pseudo-2nd-Order Kinetics</h4>
        <span className="text-xs font-mono text-emerald-400 tabular-nums">
          q_max = {dataset.qMaxMgG.toFixed(2)} mg/g · R² = {dataset.rSquared.toFixed(3)}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {ADSORPTION_DATASETS.map((ds) => (
          <button
            key={ds.id}
            type="button"
            onClick={() => onSelectDataset(ds)}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              dataset.id === ds.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-[#05070A] text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {ds.targetIon} · {ds.qMaxMgG} mg/g
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg bg-[#05070A] border border-slate-800/80 p-3">
          <div className="text-[11px] text-slate-400 mb-1">Langmuir Equilibrium (q_e vs C_e)</div>
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
            {[0, 0.5, 1].map((frac) => {
              const y = height - padB - frac * (height - padT - padB);
              return (
                <g key={frac}>
                  <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(148,163,184,0.12)" />
                  <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                    {(frac * dataset.qMaxMgG).toFixed(0)}
                  </text>
                </g>
              );
            })}
            <polyline fill="none" stroke="#10B981" strokeWidth="2.2" points={isothermPts} />
            <text x={width / 2} y={height - 6} textAnchor="middle" className="fill-slate-400 text-[10px]">
              Equilibrium Concentration C_e (mg/L)
            </text>
          </svg>
        </div>

        <div className="rounded-lg bg-[#05070A] border border-slate-800/80 p-3">
          <div className="text-[11px] text-slate-400 mb-1">Pseudo-2nd-Order Uptake (q_t vs t min)</div>
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
            {[0, 0.5, 1].map((frac) => {
              const y = height - padB - frac * (height - padT - padB);
              return (
                <g key={frac}>
                  <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(148,163,184,0.12)" />
                  <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                    {(frac * dataset.qMaxMgG).toFixed(0)}
                  </text>
                </g>
              );
            })}
            <polyline fill="none" stroke="#06B6D4" strokeWidth="2.2" points={kineticPts} />
            <text x={width / 2} y={height - 6} textAnchor="middle" className="fill-slate-400 text-[10px]">
              Contact Time t (minutes)
            </text>
          </svg>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-3">
        <label className="flex-1 min-w-[200px]">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Initial Concentration C₀</span>
            <span className="font-mono text-slate-200 tabular-nums">{c0MgL} mg/L</span>
          </div>
          <input
            type="range"
            min="10"
            max="250"
            step="5"
            value={c0MgL}
            onChange={(e) => onChangeC0(Number(e.target.value))}
            className="nano-slider w-full"
          />
        </label>
        <div className="text-xs font-mono text-slate-300 tabular-nums">
          Separation Factor R_L = <span className="text-emerald-400 font-semibold">{rl.toFixed(4)}</span>{' '}
          <span className="text-slate-500">(0 &lt; R_L &lt; 1 favorable)</span>
        </div>
      </div>
      <p className="text-xs text-slate-400 leading-relaxed">
        <span className="text-slate-200 font-medium">{dataset.label} {dataset.citation}:</span> {dataset.notes}
      </p>
    </div>
  );
}

export function PhotocatalysisPlots({
  wavelengthNm,
}: {
  wavelengthNm: number;
}) {
  const width = 480;
  const height = 185;
  const padL = 44;
  const padR = 16;
  const padT = 14;
  const padB = 30;

  const taucSeries = useMemo(() => {
    const buildCurve = (eg: number) => {
      const pts: string[] = [];
      for (let hv = 2.0; hv <= 4.0; hv += 0.05) {
        const yVal = hv > eg ? Math.pow((hv - eg) * 1.45, 1.35) : Math.max(0, (hv - (eg - 0.25)) * 0.12);
        const x = padL + ((hv - 2.0) / 2.0) * (width - padL - padR);
        const y = height - padB - Math.min(1, yVal / 1.8) * (height - padT - padB);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };
    return {
      neemZno: buildCurve(2.95),
      tio2: buildCurve(3.2),
      pristineZno: buildCurve(3.37),
    };
  }, []);

  const decayPts = useMemo(() => {
    const buildDecay = (kApp: number) => {
      const pts: string[] = [];
      for (let t = 0; t <= 90; t += 3) {
        const ct = calculatePhotocatalyticDecay(100, kApp, t);
        const x = padL + (t / 90) * (width - padL - padR);
        const y = height - padB - (ct / 100) * (height - padT - padB);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };
    const hv = 1239.84 / wavelengthNm;
    return {
      neemZno: buildDecay(hv >= 2.95 ? 0.036 : 0.004),
      pristineZno: buildDecay(hv >= 3.37 ? 0.031 : 0.002),
    };
  }, [wavelengthNm]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-semibold text-slate-100">Tauc Plot ((αhν)² vs hν)</h4>
          <span className="text-[11px] font-mono text-emerald-400">Eg: 3.37 → 2.95 eV [8]</span>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          {[2.0, 2.5, 2.95, 3.37, 4.0].map((hv) => {
            const x = padL + ((hv - 2.0) / 2.0) * (width - padL - padR);
            return (
              <g key={hv}>
                <line x1={x} y1={padT} x2={x} y2={height - padB} stroke="rgba(148,163,184,0.12)" />
                <text x={x} y={height - 10} textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                  {hv}
                </text>
              </g>
            );
          })}
          <polyline fill="none" stroke="#10B981" strokeWidth="2.2" points={taucSeries.neemZno} />
          <polyline fill="none" stroke="#06B6D4" strokeWidth="1.8" strokeDasharray="4 3" points={taucSeries.tio2} />
          <polyline fill="none" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="2 3" points={taucSeries.pristineZno} />
          <text x={width / 2} y={height - 1} textAnchor="middle" className="fill-slate-500 text-[9px]">
            Photon Energy hν (eV) · Solid: Neem ZnO (2.95 eV) · Dashed: TiO₂ (3.20 eV) / Pristine ZnO (3.37 eV)
          </text>
        </svg>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-semibold text-slate-100">First-Order Dye Decay (C_t / C₀)</h4>
          <span className="text-[11px] font-mono text-cyan-400">λ = {wavelengthNm} nm</span>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          {[0, 50, 100].map((pct) => {
            const y = height - padB - (pct / 100) * (height - padT - padB);
            return (
              <g key={pct}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(148,163,184,0.12)" />
                <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                  {pct}%
                </text>
              </g>
            );
          })}
          <polyline fill="none" stroke="#10B981" strokeWidth="2.2" points={decayPts.neemZno} />
          <polyline fill="none" stroke="#64748B" strokeWidth="1.8" strokeDasharray="4 3" points={decayPts.pristineZno} />
          <text x={width / 2} y={height - 1} textAnchor="middle" className="fill-slate-500 text-[9px]">
            Irradiation Time (0–90 min) · Pilot Jatropha TiO₂ PTR: 82.26% COD &amp; 76.48% Cr Removal [3]
          </text>
        </svg>
      </div>
    </div>
  );
}

export function FolinCiocalteuPlot({
  targetTpc,
  onChangeTpc,
}: {
  targetTpc: number;
  onChangeTpc: (val: number) => void;
}) {
  const abs765 = calculateAbsorbanceFromTpc(targetTpc);
  const inStandardWindow = targetTpc >= 50 && targetTpc <= 100;

  const width = 480;
  const height = 165;
  const padL = 44;
  const padR = 16;
  const padT = 14;
  const padB = 28;

  const xForTpc = (tpc: number) => padL + (tpc / 140) * (width - padL - padR);
  const yForAbs = (abs: number) => height - padB - (abs / 1.3) * (height - padT - padB);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-100">Folin–Ciocalteu TPC Standardization (λ = 765 nm)</h4>
          <p className="text-xs text-slate-400">Gallic Acid Equivalent calibration stabilizing LaMer supersaturation across seasonal harvests [1, 2]</p>
        </div>
        <span className={`text-xs font-mono tabular-nums ${inStandardWindow ? 'text-emerald-400' : 'text-amber-400'}`}>
          {inStandardWindow ? '● Calibrated Batch Window (50–100 mg GAE/g)' : '▲ Outside Optimal TPC Window'}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        <rect
          x={xForTpc(50)}
          y={padT}
          width={xForTpc(100) - xForTpc(50)}
          height={height - padT - padB}
          fill="rgba(16, 185, 129, 0.10)"
        />
        <line
          x1={xForTpc(0)}
          y1={yForAbs(calculateAbsorbanceFromTpc(0))}
          x2={xForTpc(140)}
          y2={yForAbs(calculateAbsorbanceFromTpc(140))}
          stroke="#06B6D4"
          strokeWidth="2"
        />
        <circle cx={xForTpc(targetTpc)} cy={yForAbs(abs765)} r="5.5" fill="#10B981" stroke="#05070A" strokeWidth="2" />
        <text x={width / 2} y={height - 6} textAnchor="middle" className="fill-slate-400 text-[10px]">
          Total Phenolic Content (0–140 mg GAE/g extract)
        </text>
      </svg>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <label className="block">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Extract Calibration Target</span>
            <span className="font-mono text-slate-200 tabular-nums">{targetTpc} mg GAE/g</span>
          </div>
          <input
            type="range"
            min="15"
            max="135"
            step="1"
            value={targetTpc}
            onChange={(e) => onChangeTpc(Number(e.target.value))}
            className="nano-slider w-full"
          />
        </label>
        <div className="text-xs font-mono text-slate-300 tabular-nums text-right">
          Measured Abs₇₆₅ = <span className="text-cyan-400 font-semibold">{abs765.toFixed(3)} AU</span>
        </div>
      </div>
    </div>
  );
}
