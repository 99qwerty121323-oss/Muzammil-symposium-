export type EnergySourceId = 'solar' | 'wind' | 'hydro' | 'bioenergy';
export type SourceFilter = 'all' | EnergySourceId;
export type Timeframe = 'daily' | 'monthly';
export type ComparisonMetric = 'capacityFactor' | 'costPerMwh' | 'outputValue';
export type SortField = 'name' | 'installedMw' | 'output' | 'capacityFactor' | 'costPerMwh' | 'co2SavedTonnes';

export interface EnergySourceMeta {
  id: EnergySourceId;
  name: string;
  shortName: string;
  color: string;
  installedMw: number;
  capacityFactorPct: number;
  costPerMwhUsd: number;
  co2FactorTonnesPerMwh: number;
  highlight: string;
}

export interface TimeSeriesPoint {
  label: string;
  solar: number;
  wind: number;
  hydro: number;
  bioenergy: number;
  total: number;
}

export interface EnergySummary {
  totalOutput: number;
  unit: 'MWh' | 'GWh';
  peakPowerMw: number;
  cleanSharePct: number;
  co2SavedTonnes: number;
  breakdown: Array<{
    id: EnergySourceId;
    name: string;
    shortName: string;
    color: string;
    output: number;
    sharePct: number;
    installedMw: number;
    capacityFactorPct: number;
    costPerMwhUsd: number;
    co2SavedTonnes: number;
  }>;
}

export interface SimulatorInput {
  solarMw: number;
  windMw: number;
  baseloadMw: number;
  weatherFactorPct: number;
}

export interface SimulatorPoint {
  hourLabel: string;
  solarMw: number;
  windMw: number;
  baseloadMw: number;
  totalMw: number;
  demandMw: number;
}

export interface SimulatorResult {
  points: SimulatorPoint[];
  dailyMwh: number;
  peakMw: number;
  homesPowered: number;
  co2AvoidedTonnesYear: number;
  demandMatchPct: number;
}

export const ENERGY_SOURCES: Record<EnergySourceId, EnergySourceMeta> = {
  solar: {
    id: 'solar',
    name: 'Solar PV',
    shortName: 'Solar',
    color: '#F59E0B',
    installedMw: 450,
    capacityFactorPct: 26,
    costPerMwhUsd: 36,
    co2FactorTonnesPerMwh: 0.45,
    highlight: 'Peak midday output with lowest unit cost',
  },
  wind: {
    id: 'wind',
    name: 'Wind Power',
    shortName: 'Wind',
    color: '#06B6D4',
    installedMw: 380,
    capacityFactorPct: 41,
    costPerMwhUsd: 39,
    co2FactorTonnesPerMwh: 0.46,
    highlight: 'Strong evening & overnight wind generation',
  },
  hydro: {
    id: 'hydro',
    name: 'Hydroelectric',
    shortName: 'Hydro',
    color: '#10B981',
    installedMw: 260,
    capacityFactorPct: 58,
    costPerMwhUsd: 48,
    co2FactorTonnesPerMwh: 0.44,
    highlight: 'Steady 24-hour baseload river turbine output',
  },
  bioenergy: {
    id: 'bioenergy',
    name: 'Bioenergy',
    shortName: 'Bioenergy',
    color: '#A78BFA',
    installedMw: 140,
    capacityFactorPct: 68,
    costPerMwhUsd: 64,
    co2FactorTonnesPerMwh: 0.39,
    highlight: 'Dispatchable waste-to-energy & biogas power',
  },
};

export const SOURCE_ORDER: EnergySourceId[] = ['solar', 'wind', 'hydro', 'bioenergy'];

// 24-hour production profile (MWh per hour)
const DAILY_RAW: Array<{ label: string; solar: number; wind: number; hydro: number; bioenergy: number }> = [
  { label: '00:00', solar: 0, wind: 195, hydro: 148, bioenergy: 92 },
  { label: '02:00', solar: 0, wind: 210, hydro: 146, bioenergy: 90 },
  { label: '04:00', solar: 0, wind: 188, hydro: 145, bioenergy: 88 },
  { label: '06:00', solar: 28, wind: 162, hydro: 150, bioenergy: 94 },
  { label: '08:00', solar: 145, wind: 140, hydro: 154, bioenergy: 96 },
  { label: '10:00', solar: 295, wind: 128, hydro: 156, bioenergy: 96 },
  { label: '12:00', solar: 392, wind: 135, hydro: 152, bioenergy: 95 },
  { label: '14:00', solar: 378, wind: 152, hydro: 150, bioenergy: 95 },
  { label: '16:00', solar: 255, wind: 178, hydro: 155, bioenergy: 98 },
  { label: '18:00', solar: 82, wind: 218, hydro: 162, bioenergy: 102 },
  { label: '20:00', solar: 4, wind: 235, hydro: 160, bioenergy: 104 },
  { label: '22:00', solar: 0, wind: 215, hydro: 152, bioenergy: 98 },
];

// 12-month production profile (GWh per month)
const MONTHLY_RAW: Array<{ label: string; solar: number; wind: number; hydro: number; bioenergy: number }> = [
  { label: 'Jan', solar: 52, wind: 126, hydro: 98, bioenergy: 68 },
  { label: 'Feb', solar: 61, wind: 118, hydro: 92, bioenergy: 62 },
  { label: 'Mar', solar: 84, wind: 122, hydro: 108, bioenergy: 66 },
  { label: 'Apr', solar: 102, wind: 112, hydro: 118, bioenergy: 64 },
  { label: 'May', solar: 122, wind: 104, hydro: 126, bioenergy: 66 },
  { label: 'Jun', solar: 134, wind: 96, hydro: 132, bioenergy: 65 },
  { label: 'Jul', solar: 138, wind: 92, hydro: 128, bioenergy: 68 },
  { label: 'Aug', solar: 128, wind: 98, hydro: 120, bioenergy: 68 },
  { label: 'Sep', solar: 104, wind: 108, hydro: 106, bioenergy: 64 },
  { label: 'Oct', solar: 82, wind: 116, hydro: 102, bioenergy: 66 },
  { label: 'Nov', solar: 58, wind: 124, hydro: 96, bioenergy: 65 },
  { label: 'Dec', solar: 48, wind: 130, hydro: 95, bioenergy: 70 },
];

export function getTimeSeries(timeframe: Timeframe, filter: SourceFilter): TimeSeriesPoint[] {
  const raw = timeframe === 'daily' ? DAILY_RAW : MONTHLY_RAW;
  // Daily entries represent 2-hour intervals; scale by 2 so sum equals actual 24h MWh
  const multiplier = timeframe === 'daily' ? 2 : 1;

  return raw.map((row) => {
    const solar = filter === 'all' || filter === 'solar' ? row.solar * multiplier : 0;
    const wind = filter === 'all' || filter === 'wind' ? row.wind * multiplier : 0;
    const hydro = filter === 'all' || filter === 'hydro' ? row.hydro * multiplier : 0;
    const bioenergy = filter === 'all' || filter === 'bioenergy' ? row.bioenergy * multiplier : 0;
    return {
      label: row.label,
      solar,
      wind,
      hydro,
      bioenergy,
      total: solar + wind + hydro + bioenergy,
    };
  });
}

export function computeEnergySummary(timeframe: Timeframe, filter: SourceFilter): EnergySummary {
  const series = getTimeSeries(timeframe, filter);
  const fullSeries = getTimeSeries(timeframe, 'all');
  const unit: 'MWh' | 'GWh' = timeframe === 'daily' ? 'MWh' : 'GWh';

  const totals: Record<EnergySourceId, number> = {
    solar: 0,
    wind: 0,
    hydro: 0,
    bioenergy: 0,
  };

  for (const pt of fullSeries) {
    totals.solar += pt.solar;
    totals.wind += pt.wind;
    totals.hydro += pt.hydro;
    totals.bioenergy += pt.bioenergy;
  }

  const grandTotalAll = SOURCE_ORDER.reduce((acc, id) => acc + totals[id], 0);
  const filteredTotal =
    filter === 'all' ? grandTotalAll : totals[filter];

  // Peak hourly MW (for daily) or peak average MW equivalent (for monthly)
  const raw = timeframe === 'daily' ? DAILY_RAW : MONTHLY_RAW;
  let peakPowerMw = 0;
  for (const row of raw) {
    const val =
      filter === 'all'
        ? row.solar + row.wind + row.hydro + row.bioenergy
        : row[filter];
    const mwEquivalent = timeframe === 'daily' ? val : Math.round((val * 1000) / 720);
    if (mwEquivalent > peakPowerMw) {
      peakPowerMw = mwEquivalent;
    }
  }

  let co2SavedTonnes = 0;
  const breakdown = SOURCE_ORDER.map((id) => {
    const meta = ENERGY_SOURCES[id];
    const output = filter === 'all' || filter === id ? totals[id] : 0;
    const mwhEquivalent = timeframe === 'daily' ? output : output * 1000;
    const saved = Math.round(mwhEquivalent * meta.co2FactorTonnesPerMwh);
    co2SavedTonnes += saved;
    const sharePct =
      filteredTotal > 0 ? Number(((output / filteredTotal) * 100).toFixed(1)) : 0;

    return {
      id,
      name: meta.name,
      shortName: meta.shortName,
      color: meta.color,
      output,
      sharePct,
      installedMw: meta.installedMw,
      capacityFactorPct: meta.capacityFactorPct,
      costPerMwhUsd: meta.costPerMwhUsd,
      co2SavedTonnes: saved,
    };
  });

  // Clean share vs baseline fossil benchmark (88%–100% renewable grid target)
  const cleanSharePct = filter === 'all' ? 91.4 : 100;

  return {
    totalOutput: filteredTotal,
    unit,
    peakPowerMw,
    cleanSharePct,
    co2SavedTonnes,
    breakdown,
  };
}

export const DEFAULT_SIMULATOR_INPUT: SimulatorInput = {
  solarMw: 450,
  windMw: 380,
  baseloadMw: 400,
  weatherFactorPct: 85,
};

export function simulatePlantOutput(input: SimulatorInput): SimulatorResult {
  const weather = Math.max(20, Math.min(120, input.weatherFactorPct)) / 100;
  const points: SimulatorPoint[] = [];

  let dailyMwh = 0;
  let peakMw = 0;
  let matchedMwh = 0;
  let totalDemandMwh = 0;

  // 12 two-hour steps covering 24h
  const solarCurve = [0, 0, 0, 0.08, 0.36, 0.72, 0.94, 0.89, 0.61, 0.2, 0.02, 0];
  const windCurve = [0.52, 0.56, 0.5, 0.43, 0.38, 0.34, 0.36, 0.4, 0.48, 0.58, 0.63, 0.57];
  const demandCurve = [420, 390, 380, 440, 560, 650, 710, 730, 740, 780, 690, 530];
  const labels = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];

  for (let i = 0; i < 12; i++) {
    const solarOut = Math.round(input.solarMw * solarCurve[i] * weather);
    const windOut = Math.round(input.windMw * windCurve[i] * (0.6 + 0.4 * weather));
    const baseOut = Math.round(input.baseloadMw * 0.78);
    const totalMw = solarOut + windOut + baseOut;
    const demandMw = demandCurve[i];

    dailyMwh += totalMw * 2;
    totalDemandMwh += demandMw * 2;
    matchedMwh += Math.min(totalMw, demandMw) * 2;
    if (totalMw > peakMw) peakMw = totalMw;

    points.push({
      hourLabel: labels[i],
      solarMw: solarOut,
      windMw: windOut,
      baseloadMw: baseOut,
      totalMw,
      demandMw,
    });
  }

  // Avg US/global home uses ~30 kWh/day -> 33.3 homes per MWh/day
  const homesPowered = Math.round(dailyMwh * 33.3);
  // 0.44 tonnes CO2 offset per MWh * 365 days
  const co2AvoidedTonnesYear = Math.round(dailyMwh * 0.44 * 365);
  const demandMatchPct = totalDemandMwh > 0 ? Math.min(100, Math.round((matchedMwh / totalDemandMwh) * 100)) : 0;

  return {
    points,
    dailyMwh,
    peakMw,
    homesPowered,
    co2AvoidedTonnesYear,
    demandMatchPct,
  };
}

export function filterAndSortSources(
  rows: EnergySummary['breakdown'],
  query: string,
  sortField: SortField,
  sortAsc: boolean
): EnergySummary['breakdown'] {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.shortName.toLowerCase().includes(q) ||
          ENERGY_SOURCES[r.id].highlight.toLowerCase().includes(q)
      )
    : [...rows];

  filtered.sort((a, b) => {
    let diff = 0;
    if (sortField === 'name') {
      diff = a.name.localeCompare(b.name);
    } else if (sortField === 'installedMw') {
      diff = a.installedMw - b.installedMw;
    } else if (sortField === 'output') {
      diff = a.output - b.output;
    } else if (sortField === 'capacityFactor') {
      diff = a.capacityFactorPct - b.capacityFactorPct;
    } else if (sortField === 'costPerMwh') {
      diff = a.costPerMwhUsd - b.costPerMwhUsd;
    } else {
      diff = a.co2SavedTonnes - b.co2SavedTonnes;
    }
    return sortAsc ? diff : -diff;
  });

  return filtered;
}
