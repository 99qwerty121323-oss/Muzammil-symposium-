import { useState } from 'react';
import {
  DEFAULT_AGRO_SIM,
  simulateAgroPhotovoltaic,
  SOLAR_LAYER_INFO,
  SYNTHESIS_STAGES,
  type AgroSimInput,
  type SolarLayerId,
  type SynthesisStageId,
} from '../lib/agroSolarMath';

export function SynthesisMethodologyCard() {
  const [stage, setStage] = useState<SynthesisStageId>('extract');
  const active = SYNTHESIS_STAGES[stage];

  return (
    <div className="rounded-xl border border-[#C8D7C8] bg-white p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#0D3B26]">
            Green Synthesis Methodology
          </h2>
          <p className="text-xs text-slate-600">
            Click each stage to inspect how plant extracts form solar-grade nanoparticles
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#EDF3EC] p-1 border border-[#C8D7C8]">
          {(
            [
              { id: 'extract', label: '1. Plant Extract' },
              { id: 'synthesis', label: '2. Bio-Synthesis' },
              { id: 'characterization', label: '3. XRD / UV-Vis' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStage(item.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                stage === item.id
                  ? 'bg-[#0D3B26] text-white'
                  : 'text-[#123E29] hover:bg-white/70'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Crisp Visual 3-Step Flow SVG */}
      <div className="rounded-lg border border-[#DCE7DC] bg-[#F7FAF6] p-4">
        <svg viewBox="0 0 640 150" className="w-full h-auto" role="img" aria-label="Three-step green synthesis pipeline">
          {/* Step 1: Leaf & Flask */}
          <g
            className="cursor-pointer"
            onClick={() => setStage('extract')}
            opacity={stage === 'extract' ? 1 : 0.55}
          >
            <rect
              x="14"
              y="14"
              width="172"
              height="122"
              rx="10"
              fill={stage === 'extract' ? '#FFFFFF' : '#EDF3EC'}
              stroke={stage === 'extract' ? '#0D3B26' : '#C8D7C8'}
              strokeWidth={stage === 'extract' ? 2 : 1}
            />
            {/* Flask */}
            <path d="M88 36 L112 36 L112 52 L130 92 L70 92 L88 52 Z" fill="#BCE3B4" stroke="#15803D" strokeWidth="2" />
            <path d="M77 74 L123 74 L130 92 L70 92 Z" fill="#4ADE80" opacity="0.7" />
            {/* Leaf */}
            <path d="M52 72 C42 52, 62 34, 78 46 C72 64, 60 72, 52 72 Z" fill="#15803D" />
            <text x="100" y="114" textAnchor="middle" className="fill-[#0D3B26] text-[11px] font-bold">
              Plant Extract
            </text>
            <text x="100" y="128" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
              Polyphenol Broth
            </text>
          </g>

          <path d="M196 75 L224 75" stroke="#15803D" strokeWidth="2.5" markerEnd="url(#arrow)" />

          {/* Step 2: Beaker Bio-Nanoparticles */}
          <g
            className="cursor-pointer"
            onClick={() => setStage('synthesis')}
            opacity={stage === 'synthesis' ? 1 : 0.55}
          >
            <rect
              x="234"
              y="14"
              width="172"
              height="122"
              rx="10"
              fill={stage === 'synthesis' ? '#FFFFFF' : '#EDF3EC'}
              stroke={stage === 'synthesis' ? '#0D3B26' : '#C8D7C8'}
              strokeWidth={stage === 'synthesis' ? 2 : 1}
            />
            <rect x="292" y="42" width="56" height="48" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            <circle cx="308" cy="68" r="5" fill="#15803D" />
            <circle cx="322" cy="76" r="6" fill="#0D3B26" />
            <circle cx="334" cy="64" r="4.5" fill="#22C55E" />
            <text x="320" y="114" textAnchor="middle" className="fill-[#0D3B26] text-[11px] font-bold">
              Bio-Nanoparticles
            </text>
            <text x="320" y="128" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
              TiO₂ / ZnO Formation
            </text>
          </g>

          <path d="M416 75 L444 75" stroke="#15803D" strokeWidth="2.5" />

          {/* Step 3: XRD / UV-Vis */}
          <g
            className="cursor-pointer"
            onClick={() => setStage('characterization')}
            opacity={stage === 'characterization' ? 1 : 0.55}
          >
            <rect
              x="454"
              y="14"
              width="172"
              height="122"
              rx="10"
              fill={stage === 'characterization' ? '#FFFFFF' : '#EDF3EC'}
              stroke={stage === 'characterization' ? '#0D3B26' : '#C8D7C8'}
              strokeWidth={stage === 'characterization' ? 2 : 1}
            />
            <path d="M482 88 L496 88 L504 52 L512 88 L528 88 L536 40 L544 88 L560 88 L568 62 L576 88 L596 88" fill="none" stroke="#0D3B26" strokeWidth="2" />
            <text x="540" y="114" textAnchor="middle" className="fill-[#0D3B26] text-[11px] font-bold">
              XRD, SEM &amp; UV-Vis
            </text>
            <text x="540" y="128" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
              11–38 nm Verified
            </text>
          </g>
        </svg>
      </div>

      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#15803D]">
            {active.step} · {active.title}
          </span>
          <span className="font-mono text-slate-600">{active.keyFact}</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{active.summary}</p>
      </div>
    </div>
  );
}

export function NanoSolarArchitectureCard() {
  const [layer, setLayer] = useState<SolarLayerId>('quantum');
  const active = SOLAR_LAYER_INFO[layer];

  return (
    <div className="rounded-xl border border-[#C8D7C8] bg-white p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#0D3B26]">
            Nanotechnology for Solar Power Production
          </h2>
          <p className="text-xs text-slate-600">
            Select a nano-layer to see how solar conversion jumps from 16.0% to 24.2%
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EDF3EC] p-1 border border-[#C8D7C8]">
          {(
            [
              { id: 'spectrum', label: 'Broad Sunlight' },
              { id: 'quantum', label: 'Quantum-Dot Layer' },
              { id: 'transport', label: 'Charge Transport' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLayer(item.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                layer === item.id
                  ? 'bg-[#0D3B26] text-white'
                  : 'text-[#123E29] hover:bg-white/70'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[#DCE7DC] bg-[#F7FAF6] p-4">
        <svg viewBox="0 0 560 190" className="w-full h-auto" role="img" aria-label="Quantum-dot and dye-sensitized solar cell cross section">
          {/* Sun & Light Rays */}
          <circle cx="62" cy="42" r="22" fill="#FBBF24" />
          <line
            x1="86"
            y1="52"
            x2="190"
            y2="90"
            stroke={layer === 'spectrum' ? '#D97706' : '#F59E0B'}
            strokeWidth={layer === 'spectrum' ? 4 : 2.5}
          />
          <line
            x1="82"
            y1="64"
            x2="170"
            y2="110"
            stroke="#10B981"
            strokeWidth={layer === 'spectrum' ? 3.5 : 2}
          />
          <line
            x1="70"
            y1="70"
            x2="152"
            y2="128"
            stroke="#0284C7"
            strokeWidth={layer === 'spectrum' ? 3.5 : 2}
          />

          {/* Solar Cell Stack */}
          {/* Top Glass */}
          <polygon points="150,74 370,74 405,94 185,94" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
          {/* Quantum-Dot / Dye-Sensitized Nano-Coating */}
          <polygon
            points="150,94 370,94 405,114 185,114"
            fill={layer === 'quantum' ? '#86EFAC' : '#DCFCE7'}
            stroke={layer === 'quantum' ? '#0D3B26' : '#15803D'}
            strokeWidth={layer === 'quantum' ? 2.5 : 1.5}
          />
          {/* TiO2/ZnO Charge Transport Base */}
          <polygon
            points="150,114 370,114 405,138 185,138"
            fill={layer === 'transport' ? '#FDE68A' : '#FEF3C7'}
            stroke={layer === 'transport' ? '#B45309' : '#D97706'}
            strokeWidth={layer === 'transport' ? 2.5 : 1.5}
          />

          {/* Quantum Dot spheres */}
          {[195, 230, 265, 300, 335].map((cx) => (
            <circle key={cx} cx={cx} cy="104" r="6" fill="#0D3B26" />
          ))}

          {/* Output Efficiency Badge */}
          <rect x="425" y="68" width="120" height="72" rx="10" fill="#0D3B26" />
          <text x="485" y="95" textAnchor="middle" className="fill-[#A7F3D0] text-[10px] font-semibold">
            Solar Efficiency
          </text>
          <text x="485" y="120" textAnchor="middle" className="fill-white text-[17px] font-mono font-bold">
            16% → 24.2%
          </text>

          <text x="275" y="166" textAnchor="middle" className="fill-slate-700 text-[11px] font-medium">
            Quantum-Dot + Dye-Sensitized Nano-Coating Architecture
          </text>
        </svg>
      </div>

      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#0D3B26]">{active.title}</span>
          <span className="font-mono font-semibold text-[#15803D]">{active.boost}</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{active.summary}</p>
      </div>
    </div>
  );
}

interface AgrivoltaicSimulatorCardProps {
  simInput: AgroSimInput;
  onChange: (next: AgroSimInput) => void;
}

export function AgrivoltaicSimulatorCard({
  simInput,
  onChange,
}: AgrivoltaicSimulatorCardProps) {
  const result = simulateAgroPhotovoltaic(simInput);

  return (
    <section id="agro" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
      <div className="rounded-xl border border-[#C8D7C8] bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-bold text-[#0D3B26]">
              Agro-Yield Enhancement &amp; Dual-Use Farm Simulator
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Nano-enhanced solar shading reduces crop heat stress while smart nano-sensors and nano-fertilizers boost yield by +22% to +26%.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onChange(DEFAULT_AGRO_SIM)}
            className="rounded-lg border border-[#C8D7C8] bg-[#F7FAF6] px-3 py-1.5 text-xs font-medium text-[#0D3B26] hover:bg-[#E6EFE6] whitespace-nowrap shrink-0"
          >
            Reset Farm Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Agrivoltaic Visual */}
          <div className="lg:col-span-6 rounded-lg border border-[#DCE7DC] bg-[#F7FAF6] p-4 flex flex-col justify-between gap-4">
            <svg viewBox="0 0 520 220" className="w-full h-auto" role="img" aria-label="Agrivoltaic solar panel and crops diagram">
              {/* Sky */}
              <rect x="0" y="0" width="520" height="145" rx="8" fill="#EEF6F0" />
              {/* Sun */}
              <circle cx="72" cy="46" r="24" fill="#FBBF24" />
              {/* Smart Nano-Sensor */}
              <circle cx="445" cy="48" r="10" fill="#0284C7" />
              <circle cx="445" cy="48" r="18" fill="none" stroke="#0284C7" strokeOpacity="0.35" strokeWidth="2" />
              <text x="445" y="80" textAnchor="middle" className="fill-[#0D3B26] text-[10px] font-semibold">
                Smart Nano-Sensor
              </text>

              {/* Elevated Agrivoltaic Solar Panels */}
              <line x1="185" y1="90" x2="185" y2="150" stroke="#475569" strokeWidth="5" />
              <line x1="325" y1="90" x2="325" y2="150" stroke="#475569" strokeWidth="5" />
              <polygon
                points="125,68 370,52 385,92 140,108"
                fill={simInput.nanoCoatingEnabled ? '#0D3B26' : '#334155'}
                stroke="#94A3B8"
                strokeWidth="2"
              />
              <text x="255" y="42" textAnchor="middle" className="fill-[#0D3B26] text-[10.5px] font-semibold">
                {simInput.nanoCoatingEnabled
                  ? `Nano-Enhanced Solar Array (${simInput.arrayCoveragePct}% Shade)`
                  : `Conventional Solar Array (${simInput.arrayCoveragePct}% Shade)`}
              </text>

              {/* Soil & Crops */}
              <rect x="0" y="145" width="520" height="75" rx="6" fill="#7C5C42" />
              <rect x="0" y="145" width="520" height="10" fill="#4D7C0F" />
              {[60, 115, 170, 225, 280, 335, 390, 445].map((x) => (
                <g key={x} transform={`translate(${x}, 145)`}>
                  <path
                    d={`M0 0 Q-8 -22 -14 -${simInput.nanoCoatingEnabled ? 34 : 24}`}
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M0 0 Q8 -24 14 -${simInput.nanoCoatingEnabled ? 36 : 25}`}
                    fill="none"
                    stroke="#22C55E"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>
              ))}
              <text x="260" y="192" textAnchor="middle" className="fill-amber-100 text-[11px] font-semibold">
                Nano-Fertilized Soil &amp; Agrivoltaic Photosynthesis (+{result.cropYieldBoostPct}% Yield)
              </text>
            </svg>

            <div className="grid grid-cols-3 gap-3 text-center pt-2 border-t border-[#DCE7DC]">
              <div>
                <div className="text-[11px] text-slate-600">Solar Efficiency</div>
                <div className="text-lg font-display font-bold tabular-nums text-[#0D3B26]">
                  {result.conversionEfficiencyPct}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-600">Crop Yield Boost</div>
                <div
                  className="text-lg font-display font-bold tabular-nums text-[#15803D]"
                  data-testid="agro-yield-boost"
                >
                  +{result.cropYieldBoostPct}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-600">Yield Density</div>
                <div className="text-lg font-display font-bold tabular-nums text-[#0D3B26]">
                  {result.cropYieldTonsPerHa} t/ha
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Controls & Live Outputs */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-[#DCE7DC] bg-[#F7FAF6] p-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#0D3B26]">
                    TiO₂ / ZnO Nano-Coating &amp; Smart Nano-Sensors
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Toggle green nanomaterials on/off to compare performance
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...simInput,
                      nanoCoatingEnabled: !simInput.nanoCoatingEnabled,
                    })
                  }
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    simInput.nanoCoatingEnabled
                      ? 'bg-[#0D3B26] text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  {simInput.nanoCoatingEnabled ? 'Enabled (24.2%)' : 'Disabled (16.0%)'}
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="agro-coverage" className="font-medium text-[#0D3B26]">
                    Solar Panel Shading Coverage
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#15803D]">
                    {simInput.arrayCoveragePct}%
                  </span>
                </div>
                <input
                  id="agro-coverage"
                  type="range"
                  min={15}
                  max={55}
                  step={5}
                  value={simInput.arrayCoveragePct}
                  onChange={(e) =>
                    onChange({ ...simInput, arrayCoveragePct: Number(e.target.value) })
                  }
                  className="nano-slider w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="agro-hectares" className="font-medium text-[#0D3B26]">
                    Farm Land Area (Hectares)
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#0D3B26]">
                    {simInput.farmHectares.toFixed(1)} ha
                  </span>
                </div>
                <input
                  id="agro-hectares"
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={simInput.farmHectares}
                  onChange={(e) =>
                    onChange({ ...simInput, farmHectares: Number(e.target.value) })
                  }
                  className="nano-slider w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-lg border border-[#DCE7DC] bg-[#F7FAF6] p-4">
              <div>
                <div className="text-[11px] text-slate-600">Daily Solar Energy</div>
                <div
                  className="text-lg font-display font-bold tabular-nums text-[#0D3B26]"
                  data-testid="agro-daily-kwh"
                >
                  {result.dailyKwh.toLocaleString()} kWh
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-600">Homes Powered</div>
                <div className="text-lg font-display font-bold tabular-nums text-[#15803D]">
                  {result.homesPowered.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-600">Total Harvest</div>
                <div className="text-lg font-display font-bold tabular-nums text-[#0D3B26]">
                  {result.totalFarmHarvestTons} tons
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
