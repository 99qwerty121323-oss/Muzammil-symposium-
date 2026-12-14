import {
  DEFAULT_SIMULATOR_INPUT,
  simulatePlantOutput,
  type SimulatorInput,
} from '../lib/energyMath';
import { SimulatorCurveChart } from './charts/EnergyCharts';

interface EnergySimulatorProps {
  input: SimulatorInput;
  onChange: (next: SimulatorInput) => void;
}

const PRESETS: Array<{ label: string; values: SimulatorInput }> = [
  {
    label: 'Balanced Grid',
    values: DEFAULT_SIMULATOR_INPUT,
  },
  {
    label: 'Sunny Peak',
    values: { solarMw: 780, windMw: 260, baseloadMw: 360, weatherFactorPct: 98 },
  },
  {
    label: 'Windy Night',
    values: { solarMw: 200, windMw: 720, baseloadMw: 420, weatherFactorPct: 90 },
  },
];

export function EnergySimulator({ input, onChange }: EnergySimulatorProps) {
  const result = simulatePlantOutput(input);

  return (
    <section id="simulator" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="rounded-xl border border-slate-800/80 bg-[#0B1120] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-bold text-white">
              Live Energy Output Calculator
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Adjust capacity sliders to preview 24-hour energy output and homes powered.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((preset) => {
              const isActive =
                input.solarMw === preset.values.solarMw &&
                input.windMw === preset.values.windMw &&
                input.baseloadMw === preset.values.baseloadMw &&
                input.weatherFactorPct === preset.values.weatherFactorPct;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChange(preset.values)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-800 bg-[#060913] text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0 lg:divide-x lg:divide-slate-800/80 pt-2 border-t border-slate-800/80">
          {/* Sliders */}
          <div className="lg:col-span-5 lg:pr-6 flex flex-col justify-between gap-5 pt-4">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="sim-solar" className="font-medium text-slate-200">
                    Solar Capacity
                  </label>
                  <span className="font-mono tabular-nums text-amber-400 font-semibold">
                    {input.solarMw} MW
                  </span>
                </div>
                <input
                  id="sim-solar"
                  type="range"
                  min={0}
                  max={1000}
                  step={25}
                  value={input.solarMw}
                  onChange={(e) =>
                    onChange({ ...input, solarMw: Number(e.target.value) })
                  }
                  className="nano-slider w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="sim-wind" className="font-medium text-slate-200">
                    Wind Capacity
                  </label>
                  <span className="font-mono tabular-nums text-cyan-400 font-semibold">
                    {input.windMw} MW
                  </span>
                </div>
                <input
                  id="sim-wind"
                  type="range"
                  min={0}
                  max={1000}
                  step={25}
                  value={input.windMw}
                  onChange={(e) =>
                    onChange({ ...input, windMw: Number(e.target.value) })
                  }
                  className="nano-slider w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="sim-base" className="font-medium text-slate-200">
                    Hydro &amp; Bioenergy Baseload
                  </label>
                  <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                    {input.baseloadMw} MW
                  </span>
                </div>
                <input
                  id="sim-base"
                  type="range"
                  min={50}
                  max={800}
                  step={25}
                  value={input.baseloadMw}
                  onChange={(e) =>
                    onChange({ ...input, baseloadMw: Number(e.target.value) })
                  }
                  className="nano-slider w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="sim-weather" className="font-medium text-slate-200">
                    Sun &amp; Wind Availability
                  </label>
                  <span className="font-mono tabular-nums text-slate-200 font-semibold">
                    {input.weatherFactorPct}%
                  </span>
                </div>
                <input
                  id="sim-weather"
                  type="range"
                  min={30}
                  max={115}
                  step={5}
                  value={input.weatherFactorPct}
                  onChange={(e) =>
                    onChange({ ...input, weatherFactorPct: Number(e.target.value) })
                  }
                  className="nano-slider w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800/80">
              <div>
                <div className="text-[11px] text-slate-400">Daily Energy</div>
                <div
                  className="text-base font-display font-bold tabular-nums text-white"
                  data-testid="sim-daily-mwh"
                >
                  {result.dailyMwh.toLocaleString()} MWh
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Homes Powered</div>
                <div
                  className="text-base font-display font-bold tabular-nums text-emerald-400"
                  data-testid="sim-homes"
                >
                  {result.homesPowered.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Demand Match</div>
                <div className="text-base font-display font-bold tabular-nums text-cyan-400">
                  {result.demandMatchPct}%
                </div>
              </div>
            </div>
          </div>

          {/* Live chart */}
          <div className="lg:col-span-7 lg:pl-6 pt-4 flex flex-col justify-between">
            <SimulatorCurveChart points={result.points} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
              <span>
                Peak Output:{' '}
                <strong className="font-mono tabular-nums text-white">
                  {result.peakMw.toLocaleString()} MW
                </strong>
              </span>
              <span>
                Annual CO₂ Avoided:{' '}
                <strong className="font-mono tabular-nums text-emerald-400">
                  {result.co2AvoidedTonnesYear.toLocaleString()} tonnes/yr
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
