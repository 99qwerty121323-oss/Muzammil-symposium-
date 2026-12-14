import { useState } from 'react';
import {
  ENERGY_SOURCES,
  SOURCE_ORDER,
  type ComparisonMetric,
  type EnergySourceId,
  type EnergySummary,
  type SimulatorPoint,
  type SourceFilter,
  type Timeframe,
  type TimeSeriesPoint,
} from '../../lib/energyMath';

interface GenerationTrendChartProps {
  data: TimeSeriesPoint[];
  timeframe: Timeframe;
  filter: SourceFilter;
}

export function GenerationTrendChart({ data, timeframe, filter }: GenerationTrendChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const activeIdx = hoverIdx !== null ? hoverIdx : Math.floor(data.length / 2);
  const activePoint = data[activeIdx] ?? data[0];
  const unit = timeframe === 'daily' ? 'MWh' : 'GWh';

  const W = 720;
  const H = 290;
  const padL = 54;
  const padR = 20;
  const padT = 22;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const visibleSources: EnergySourceId[] =
    filter === 'all' ? SOURCE_ORDER : [filter];

  const maxVal = Math.max(
    10,
    ...data.map((d) =>
      filter === 'all'
        ? Math.max(d.total, d.solar, d.wind, d.hydro, d.bioenergy)
        : d[filter]
    )
  );
  // Nice rounded ceiling
  const yMax = Math.ceil((maxVal * 1.12) / 50) * 50 || 100;

  const xPos = (i: number) =>
    padL + (i / Math.max(1, data.length - 1)) * plotW;
  const yPos = (val: number) =>
    padT + plotH - Math.min(1, Math.max(0, val / yMax)) * plotH;

  const buildPath = (key: EnergySourceId | 'total') =>
    data
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(pt[key]).toFixed(1)}`)
      .join(' ');

  const buildAreaPath = (key: EnergySourceId | 'total') => {
    if (data.length === 0) return '';
    const line = buildPath(key);
    const lastX = xPos(data.length - 1).toFixed(1);
    const firstX = xPos(0).toFixed(1);
    const baseY = (padT + plotH).toFixed(1);
    return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="space-y-3" data-testid="generation-trend-chart">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>
          Interval: <strong className="font-mono text-slate-200">{activePoint.label}</strong>
          {' · '}
          Total:{' '}
          <strong className="font-mono tabular-nums text-emerald-400">
            {activePoint.total.toLocaleString()} {unit}
          </strong>
        </span>
        <div className="flex flex-wrap items-center gap-4">
          {visibleSources.map((src) => (
            <span key={src} className="inline-flex items-center gap-1.5 text-slate-300">
              <span
                className="h-2.5 w-2.5 rounded-sm inline-block"
                style={{ backgroundColor: ENERGY_SOURCES[src].color }}
              />
              <span>{ENERGY_SOURCES[src].shortName}:</span>
              <span className="font-mono tabular-nums text-white">
                {activePoint[src].toLocaleString()}
              </span>
            </span>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label="Energy production trend chart"
      >
        <defs>
          <linearGradient id="totalAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.01" />
          </linearGradient>
          {SOURCE_ORDER.map((src) => (
            <linearGradient key={src} id={`grad-${src}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ENERGY_SOURCES[src].color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={ENERGY_SOURCES[src].color} stopOpacity="0.02" />
            </linearGradient>
          ))}
        </defs>

        {/* Horizontal gridlines + Y labels */}
        {yTicks.map((ratio) => {
          const val = Math.round(yMax * ratio);
          const y = yPos(val);
          return (
            <g key={ratio}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke="rgba(148,163,184,0.14)"
                strokeDasharray={ratio === 0 ? undefined : '3 4'}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] font-mono"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Total area if All Sources active */}
        {filter === 'all' && (
          <>
            <path d={buildAreaPath('total')} fill="url(#totalAreaGrad)" />
            <path
              d={buildPath('total')}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={1.75}
              strokeDasharray="4 4"
            />
          </>
        )}

        {/* Individual source series */}
        {visibleSources.map((src) => (
          <g key={src}>
            {filter !== 'all' && (
              <path d={buildAreaPath(src)} fill={`url(#grad-${src})`} />
            )}
            <path
              d={buildPath(src)}
              fill="none"
              stroke={ENERGY_SOURCES[src].color}
              strokeWidth={filter === 'all' ? 2.25 : 3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}

        {/* Active vertical crosshair + markers */}
        <line
          x1={xPos(activeIdx)}
          y1={padT}
          x2={xPos(activeIdx)}
          y2={padT + plotH}
          stroke="rgba(248,250,252,0.28)"
          strokeWidth={1}
        />
        {visibleSources.map((src) => (
          <circle
            key={`dot-${src}`}
            cx={xPos(activeIdx)}
            cy={yPos(activePoint[src])}
            r={4.5}
            fill={ENERGY_SOURCES[src].color}
            stroke="#060913"
            strokeWidth={2}
          />
        ))}
        {filter === 'all' && (
          <circle
            cx={xPos(activeIdx)}
            cy={yPos(activePoint.total)}
            r={4.5}
            fill="#F8FAFC"
            stroke="#060913"
            strokeWidth={2}
          />
        )}

        {/* X axis labels */}
        {data.map((pt, i) => (
          <text
            key={pt.label}
            x={xPos(i)}
            y={H - 10}
            textAnchor="middle"
            className={`text-[11px] font-mono ${
              i === activeIdx ? 'fill-emerald-400 font-semibold' : 'fill-slate-400'
            }`}
          >
            {pt.label}
          </text>
        ))}

        {/* Invisible hit targets for hover/click inspection */}
        {data.map((pt, i) => {
          const stepW = plotW / Math.max(1, data.length - 1);
          return (
            <rect
              key={`hit-${pt.label}`}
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

interface EnergyMixDonutChartProps {
  summary: EnergySummary;
  activeFilter: SourceFilter;
  onSelectSource: (source: SourceFilter) => void;
}

export function EnergyMixDonutChart({
  summary,
  activeFilter,
  onSelectSource,
}: EnergyMixDonutChartProps) {
  const [hoveredId, setHoveredId] = useState<EnergySourceId | null>(null);
  const radius = 72;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const segments = summary.breakdown
    .filter((item) => item.output > 0)
    .map((item) => {
      const length = (item.sharePct / 100) * circumference;
      const seg = {
        ...item,
        dashArray: `${Math.max(0, length - 2)} ${circumference}`,
        dashOffset: -cumulativeOffset,
      };
      cumulativeOffset += length;
      return seg;
    });

  const focusedItem =
    summary.breakdown.find((b) => b.id === (hoveredId || (activeFilter !== 'all' ? activeFilter : null))) ||
    null;

  return (
    <div className="flex flex-col items-center gap-5" data-testid="energy-mix-donut">
      <div className="relative h-48 w-48 flex items-center justify-center">
        <svg viewBox="0 0 190 190" className="h-full w-full -rotate-90">
          <circle
            cx="95"
            cy="95"
            r={radius}
            fill="none"
            stroke="rgba(148,163,184,0.12)"
            strokeWidth={strokeWidth}
          />
          {segments.map((seg) => {
            const isDimmed =
              hoveredId !== null && hoveredId !== seg.id;
            return (
              <circle
                key={seg.id}
                cx="95"
                cy="95"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={hoveredId === seg.id ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
                opacity={isDimmed ? 0.35 : 1}
                className="cursor-pointer transition-opacity duration-150"
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() =>
                  onSelectSource(activeFilter === seg.id ? 'all' : seg.id)
                }
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="text-[11px] font-medium text-slate-400">
            {focusedItem ? focusedItem.name : 'Total Output'}
          </span>
          <span className="text-xl font-display font-bold tabular-nums text-white mt-0.5">
            {focusedItem
              ? `${focusedItem.sharePct}%`
              : `${summary.totalOutput.toLocaleString()}`}
          </span>
          <span className="text-[11px] font-mono tabular-nums text-slate-400">
            {focusedItem
              ? `${focusedItem.output.toLocaleString()} ${summary.unit}`
              : summary.unit}
          </span>
        </div>
      </div>

      {/* Interactive clickable legend rows */}
      <div className="w-full space-y-2">
        {summary.breakdown.map((item) => {
          const isSelected = activeFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSource(isSelected ? 'all' : item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors border ${
                isSelected
                  ? 'border-emerald-500/60 bg-emerald-500/10 text-white'
                  : 'border-slate-800/80 bg-[#0B1120] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span
                  className="h-2.5 w-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-medium">{item.name}</span>
              </span>
              <span className="font-mono tabular-nums text-slate-200 whitespace-nowrap">
                {item.output.toLocaleString()} {summary.unit}{' '}
                <span className="text-slate-400">({item.sharePct}%)</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SourceComparisonBarChartProps {
  summary: EnergySummary;
  metric: ComparisonMetric;
  onChangeMetric: (m: ComparisonMetric) => void;
}

export function SourceComparisonBarChart({
  summary,
  metric,
  onChangeMetric,
}: SourceComparisonBarChartProps) {
  const fullSummary = summary.breakdown;

  const getValue = (item: EnergySummary['breakdown'][number]) => {
    if (metric === 'capacityFactor') return item.capacityFactorPct;
    if (metric === 'costPerMwh') return item.costPerMwhUsd;
    return item.installedMw;
  };

  const maxVal = Math.max(1, ...fullSummary.map(getValue));
  const unitLabel =
    metric === 'capacityFactor'
      ? '%'
      : metric === 'costPerMwh'
      ? '$/MWh'
      : 'MW';

  return (
    <div className="space-y-4" data-testid="source-comparison-bar">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-display font-semibold text-white">
            Source Performance Comparison
          </h3>
          <p className="text-xs text-slate-400">
            Compare reliability, generation cost, and installed capacity across sources
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#060913] p-1 border border-slate-800">
          {(
            [
              { id: 'capacityFactor', label: 'Capacity Factor' },
              { id: 'costPerMwh', label: 'Cost ($/MWh)' },
              { id: 'outputValue', label: 'Installed MW' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeMetric(opt.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                metric === opt.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 pt-1">
        {SOURCE_ORDER.map((id) => {
          const meta = ENERGY_SOURCES[id];
          const val =
            metric === 'capacityFactor'
              ? meta.capacityFactorPct
              : metric === 'costPerMwh'
              ? meta.costPerMwhUsd
              : meta.installedMw;
          const pct = Math.round((val / maxVal) * 100);

          return (
            <div key={id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  {meta.name}{' '}
                  <span className="text-slate-500 font-normal hidden sm:inline">
                    · {meta.highlight}
                  </span>
                </span>
                <span className="font-mono tabular-nums font-semibold text-white">
                  {metric === 'costPerMwh' ? `$${val}` : val.toLocaleString()}{' '}
                  <span className="text-slate-400 font-normal">{unitLabel}</span>
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-800/80 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: meta.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface SimulatorCurveChartProps {
  points: SimulatorPoint[];
}

export function SimulatorCurveChart({ points }: SimulatorCurveChartProps) {
  const W = 680;
  const H = 250;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 32;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxY = Math.max(
    800,
    ...points.map((p) => Math.max(p.totalMw, p.demandMw))
  );
  const yMax = Math.ceil((maxY * 1.12) / 100) * 100;

  const xPos = (i: number) => padL + (i / Math.max(1, points.length - 1)) * plotW;
  const yPos = (v: number) => padT + plotH - (v / yMax) * plotH;

  const genLine = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.totalMw).toFixed(1)}`)
    .join(' ');
  const genArea = `${genLine} L ${xPos(points.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xPos(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const demandLine = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.demandMw).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-2" data-testid="simulator-curve-chart">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>24-Hour Supply vs. Grid Demand (MW)</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="h-0.5 w-4 bg-emerald-400 inline-block" />
            Clean Generation
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-400 inline-block" />
            Grid Demand
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Simulated energy production versus demand">
        <defs>
          <linearGradient id="simGenGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((r) => {
          const val = Math.round(yMax * r);
          const y = yPos(val);
          return (
            <g key={r}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke="rgba(148,163,184,0.14)"
                strokeDasharray={r === 0 ? undefined : '3 4'}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] font-mono"
              >
                {val}
              </text>
            </g>
          );
        })}

        <path d={genArea} fill="url(#simGenGrad)" />
        <path
          d={genLine}
          fill="none"
          stroke="#10B981"
          strokeWidth={2.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={demandLine}
          fill="none"
          stroke="#F59E0B"
          strokeWidth={2}
          strokeDasharray="6 4"
        />

        {points.map((p, i) => (
          <text
            key={p.hourLabel}
            x={xPos(i)}
            y={H - 8}
            textAnchor="middle"
            className="fill-slate-400 text-[10px] font-mono"
          >
            {p.hourLabel}
          </text>
        ))}
      </svg>
    </div>
  );
}
