import { useState } from 'react';
import {
  CROP_YIELD_PROGRESSION,
  EFFICIENCY_PROGRESSION,
  ENERGY_COMPARISON_SERIES,
  JV_CURVE_DATA,
  type CellMode,
} from '../../lib/agroSolarMath';

export function JvCharacteristicChart() {
  const [mode, setMode] = useState<CellMode>('compare');
  const [hoverIdx, setHoverIdx] = useState<number>(4);

  const W = 520;
  const H = 250;
  const padL = 48;
  const padR = 18;
  const padT = 20;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxJ = 25;

  const xPos = (i: number) =>
    padL + (i / (JV_CURVE_DATA.length - 1)) * plotW;
  const yPos = (j: number) =>
    padT + plotH - (Math.min(maxJ, Math.max(0, j)) / maxJ) * plotH;

  const nanoPath = JV_CURVE_DATA.map(
    (p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.nanoCurrent).toFixed(1)}`
  ).join(' ');
  const convPath = JV_CURVE_DATA.map(
    (p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.convCurrent).toFixed(1)}`
  ).join(' ');

  const active = JV_CURVE_DATA[hoverIdx] ?? JV_CURVE_DATA[4];

  return (
    <div className="space-y-3" data-testid="jv-chart">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-display font-bold text-[#0D3B26]">
            J–V Performance Curve (Current Density vs. Voltage)
          </h3>
          <p className="text-xs text-slate-600">
            Hover across voltage points to compare conventional vs. nano-coated output
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#EDF3EC] p-1 border border-[#C8D7C8]">
          {(
            [
              { id: 'compare', label: 'Compare Both' },
              { id: 'nano', label: 'Nano (24.2%)' },
              { id: 'conventional', label: 'Standard (16%)' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                mode === item.id
                  ? 'bg-[#0D3B26] text-white'
                  : 'text-[#123E29] hover:bg-white/70'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-[#F7FAF6] border border-[#DCE7DC] rounded-lg px-3 py-1.5">
        <span>
          Voltage: <strong className="font-mono tabular-nums text-[#0D3B26]">{active.voltage.toFixed(1)} V</strong>
        </span>
        <div className="flex items-center gap-4">
          {mode !== 'conventional' && (
            <span className="font-mono tabular-nums text-[#0D3B26] font-semibold">
              Nano Cell: {active.nanoCurrent.toFixed(1)} mA/cm²
            </span>
          )}
          {mode !== 'nano' && (
            <span className="font-mono tabular-nums text-slate-600 font-semibold">
              Conventional: {active.convCurrent.toFixed(1)} mA/cm²
            </span>
          )}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" role="img" aria-label="J-V Curve Chart">
        {[0, 5, 10, 15, 20, 25].map((tick) => {
          const y = yPos(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke="#D6E2D6"
                strokeDasharray={tick === 0 ? undefined : '3 3'}
              />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-slate-600 text-[10px] font-mono">
                {tick}
              </text>
            </g>
          );
        })}

        {mode !== 'nano' && (
          <path
            d={convPath}
            fill="none"
            stroke="#64748B"
            strokeWidth={2.25}
            strokeDasharray="5 4"
          />
        )}
        {mode !== 'conventional' && (
          <path
            d={nanoPath}
            fill="none"
            stroke="#15803D"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        <line
          x1={xPos(hoverIdx)}
          y1={padT}
          x2={xPos(hoverIdx)}
          y2={padT + plotH}
          stroke="#0D3B26"
          strokeOpacity={0.35}
        />

        {mode !== 'conventional' && (
          <circle
            cx={xPos(hoverIdx)}
            cy={yPos(active.nanoCurrent)}
            r={4.5}
            fill="#15803D"
            stroke="#FFFFFF"
            strokeWidth={2}
          />
        )}
        {mode !== 'nano' && (
          <circle
            cx={xPos(hoverIdx)}
            cy={yPos(active.convCurrent)}
            r={4}
            fill="#64748B"
            stroke="#FFFFFF"
            strokeWidth={2}
          />
        )}

        {JV_CURVE_DATA.map((pt, i) => (
          <text
            key={pt.voltage}
            x={xPos(i)}
            y={H - 12}
            textAnchor="middle"
            className={`text-[10px] font-mono ${i === hoverIdx ? 'fill-[#0D3B26] font-bold' : 'fill-slate-500'}`}
          >
            {pt.voltage.toFixed(1)}V
          </text>
        ))}

        {JV_CURVE_DATA.map((pt, i) => {
          const stepW = plotW / (JV_CURVE_DATA.length - 1);
          return (
            <rect
              key={`jv-hit-${pt.voltage}`}
              x={xPos(i) - stepW / 2}
              y={padT}
              width={stepW}
              height={plotH + 18}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
              onClick={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>
    </div>
  );
}

export function ProgressionBarCharts() {
  const [selectedMetric, setSelectedMetric] = useState<'efficiency' | 'yield'>('efficiency');
  const data = selectedMetric === 'efficiency' ? EFFICIENCY_PROGRESSION : CROP_YIELD_PROGRESSION;
  const maxVal = selectedMetric === 'efficiency' ? 28 : 20;
  const unit = selectedMetric === 'efficiency' ? '%' : 't/ha';

  return (
    <div className="space-y-4" data-testid="progression-bar-chart">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-display font-bold text-[#0D3B26]">
            Experimental Progression (2018–2026)
          </h3>
          <p className="text-xs text-slate-600">
            Measured gains from green nano-coatings &amp; agrivoltaic field integration
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#EDF3EC] p-1 border border-[#C8D7C8]">
          <button
            type="button"
            onClick={() => setSelectedMetric('efficiency')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedMetric === 'efficiency'
                ? 'bg-[#0D3B26] text-white'
                : 'text-[#123E29] hover:bg-white/70'
            }`}
          >
            Solar Efficiency (%)
          </button>
          <button
            type="button"
            onClick={() => setSelectedMetric('yield')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedMetric === 'yield'
                ? 'bg-[#0D3B26] text-white'
                : 'text-[#123E29] hover:bg-white/70'
            }`}
          >
            Crop Yield (tons/ha)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 items-end h-48 pt-4 px-2 border-b border-[#C8D7C8]">
        {data.map((item, idx) => {
          const heightPct = Math.round((item.value / maxVal) * 100);
          const barShades = ['#A7C4A0', '#70A86B', '#2F855A', '#0D3B26'];
          return (
            <div key={item.year} className="flex flex-col items-center h-full justify-end gap-1.5">
              <span className="text-xs font-mono font-bold tabular-nums text-[#0D3B26]">
                {item.value} {unit}
              </span>
              <div
                className="w-full max-w-[64px] rounded-t-md transition-all duration-300"
                style={{
                  height: `${heightPct}%`,
                  backgroundColor: barShades[idx] ?? '#15803D',
                }}
              />
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-4 gap-3 text-center">
        {data.map((item) => (
          <div key={`lbl-${item.year}`}>
            <div className="text-xs font-mono font-semibold text-[#0D3B26]">{item.year}</div>
            <div className="text-[11px] text-slate-600 leading-tight mt-0.5">{item.note}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EnergyComparisonGroupedChart() {
  const [hoverPeriod, setHoverPeriod] = useState<string>('Jul');
  const active =
    ENERGY_COMPARISON_SERIES.find((d) => d.period === hoverPeriod) ??
    ENERGY_COMPARISON_SERIES[3];

  return (
    <div className="space-y-4" data-testid="seasonal-comparison-chart">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-display font-bold text-[#0D3B26]">
            Seasonal Power Output vs. Dye-Sensitized Gain
          </h3>
          <p className="text-xs text-slate-600">
            Hover or click any month to inspect conventional vs. nano-coated output
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#0D3B26] inline-block" />
            Power Output
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#6BBF59] inline-block" />
            Dye-Sensitized Boost
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs bg-[#F7FAF6] border border-[#DCE7DC] rounded-lg px-3 py-1.5">
        <span className="font-semibold text-[#0D3B26]">Month: {active.period}</span>
        <span className="font-mono tabular-nums text-slate-700">
          Base: <strong>{active.powerOutput} kWh/m²</strong> · Nano-Enhanced:{' '}
          <strong className="text-[#15803D]">{active.dyeGain} kWh/m²</strong>
        </span>
      </div>

      <div className="grid grid-cols-5 gap-3 items-end h-44 pt-4 px-2 border-b border-[#C8D7C8]">
        {ENERGY_COMPARISON_SERIES.map((row) => {
          const baseH = Math.round((row.powerOutput / 38) * 100);
          const gainH = Math.round((row.dyeGain / 38) * 100);
          const isSelected = row.period === hoverPeriod;
          return (
            <button
              key={row.period}
              type="button"
              onMouseEnter={() => setHoverPeriod(row.period)}
              onClick={() => setHoverPeriod(row.period)}
              className={`flex flex-col items-center h-full justify-end gap-1 rounded-t-lg px-1 pt-2 transition-colors ${
                isSelected ? 'bg-[#E6EFE6]/70' : 'hover:bg-[#F7FAF6]'
              }`}
            >
              <div className="flex items-end justify-center gap-1.5 w-full h-full">
                <div
                  className="w-5 sm:w-6 rounded-t bg-[#0D3B26] transition-all duration-300"
                  style={{ height: `${baseH}%` }}
                />
                <div
                  className="w-5 sm:w-6 rounded-t bg-[#6BBF59] transition-all duration-300"
                  style={{ height: `${gainH}%` }}
                />
              </div>
              <span className="text-xs font-mono font-semibold text-[#0D3B26] pb-1">
                {row.period}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
