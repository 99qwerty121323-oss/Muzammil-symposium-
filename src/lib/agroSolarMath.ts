export type CellMode = 'compare' | 'nano' | 'conventional';
export type SynthesisStageId = 'extract' | 'synthesis' | 'characterization';
export type SolarLayerId = 'spectrum' | 'quantum' | 'transport';

export interface JvPoint {
  voltage: number;
  nanoCurrent: number;
  convCurrent: number;
}

export interface YearMetric {
  year: string;
  value: number;
  note: string;
}

export interface SeasonalComparison {
  period: string;
  powerOutput: number;
  dyeGain: number;
}

export interface AgroSimInput {
  arrayCoveragePct: number;
  nanoCoatingEnabled: boolean;
  farmHectares: number;
}

export interface AgroSimResult {
  conversionEfficiencyPct: number;
  dailyKwh: number;
  homesPowered: number;
  cropYieldTonsPerHa: number;
  cropYieldBoostPct: number;
  totalFarmHarvestTons: number;
}

export const JV_CURVE_DATA: JvPoint[] = [
  { voltage: 0.0, nanoCurrent: 23.6, convCurrent: 18.0 },
  { voltage: 0.2, nanoCurrent: 23.4, convCurrent: 17.8 },
  { voltage: 0.4, nanoCurrent: 23.1, convCurrent: 17.4 },
  { voltage: 0.6, nanoCurrent: 22.6, convCurrent: 16.5 },
  { voltage: 0.8, nanoCurrent: 21.8, convCurrent: 14.2 },
  { voltage: 1.0, nanoCurrent: 20.6, convCurrent: 9.8 },
  { voltage: 1.2, nanoCurrent: 18.5, convCurrent: 3.4 },
  { voltage: 1.4, nanoCurrent: 14.2, convCurrent: 0.0 },
  { voltage: 1.6, nanoCurrent: 7.4, convCurrent: 0.0 },
  { voltage: 1.8, nanoCurrent: 0.0, convCurrent: 0.0 },
];

export const EFFICIENCY_PROGRESSION: YearMetric[] = [
  { year: '2018', value: 10.0, note: 'Baseline dye extract cell' },
  { year: '2019', value: 12.0, note: 'TiO₂ plant-mediated layer' },
  { year: '2023', value: 18.3, note: 'ZnO / TiO₂ hybrid coating' },
  { year: '2026', value: 24.2, note: 'Quantum-dot + nano-coating' },
];

export const CROP_YIELD_PROGRESSION: YearMetric[] = [
  { year: '2018', value: 4.1, note: 'Open field control' },
  { year: '2019', value: 6.8, note: 'Standard solar shading' },
  { year: '2023', value: 12.6, note: 'Nano-fertilizer pilot' },
  { year: '2026', value: 17.5, note: 'Full agro-PV + smart nano-sensors' },
];

export const ENERGY_COMPARISON_SERIES: SeasonalComparison[] = [
  { period: 'Nov', powerOutput: 8, dyeGain: 13 },
  { period: 'Mar', powerOutput: 10, dyeGain: 19 },
  { period: 'May', powerOutput: 14, dyeGain: 27 },
  { period: 'Jul', powerOutput: 18, dyeGain: 34 },
  { period: 'Aug', powerOutput: 16, dyeGain: 31 },
];

export const SYNTHESIS_STAGES: Record<
  SynthesisStageId,
  {
    step: string;
    title: string;
    summary: string;
    keyFact: string;
  }
> = {
  extract: {
    step: 'Step 01',
    title: 'Plant Extract Formulation',
    summary:
      'Fresh leaves are washed and brewed in deionized water to extract natural polyphenols and flavonoids without chemical solvents.',
    keyFact: 'Zero toxic reductants · Ambient aqueous extraction',
  },
  synthesis: {
    step: 'Step 02',
    title: 'Synthesis of Bio-Nanoparticles',
    summary:
      'Plant phytochemicals reduce titanium/zinc salts into uniform TiO₂ and ZnO nanoparticles while forming a protective surface capping layer.',
    keyFact: '25–60 °C mild reaction · Self-capped TiO₂/ZnO',
  },
  characterization: {
    step: 'Step 03',
    title: 'Material Characterization (XRD, SEM, UV-Vis)',
    summary:
      'XRD verifies crystal size (11–38 nm), SEM confirms porous nanostructured morphology, and UV-Vis measures broadened visible-light absorption.',
    keyFact: 'XRD crystallinity · SEM morphology · UV-Vis bandgap',
  },
};

export const SOLAR_LAYER_INFO: Record<
  SolarLayerId,
  { title: string; summary: string; boost: string }
> = {
  spectrum: {
    title: 'Broad-Spectrum Light Harvesting',
    summary:
      'Green-synthesized nano-coatings trap both UV and visible wavelengths that pass unused through standard silicon panels.',
    boost: '+8.2% extra photon capture',
  },
  quantum: {
    title: 'Quantum-Dot & Dye-Sensitized Layer',
    summary:
      'Bio-capped quantum dots inject excited electrons directly into the TiO₂/ZnO conduction band with minimal recombination loss.',
    boost: 'Efficiency: 16.0% → 24.2%',
  },
  transport: {
    title: 'Nanostructured Charge Transport',
    summary:
      'Ordered TiO₂/ZnO electron pathways accelerate current flow across the cell junction, raising both Jsc and open-circuit voltage.',
    boost: 'Peak Jsc: 23.6 mA/cm²',
  },
};

export const DEFAULT_AGRO_SIM: AgroSimInput = {
  arrayCoveragePct: 35,
  nanoCoatingEnabled: true,
  farmHectares: 2.5,
};

export function simulateAgroPhotovoltaic(input: AgroSimInput): AgroSimResult {
  const coverage = Math.max(10, Math.min(60, input.arrayCoveragePct));
  const areaHa = Math.max(0.5, Math.min(20, input.farmHectares));

  const conversionEfficiencyPct = input.nanoCoatingEnabled ? 24.2 : 16.0;
  // 1 hectare = 10,000 m²; ~5.2 peak sun hours/day * 1 kW/m² irradiance
  const panelAreaSqM = areaHa * 10000 * (coverage / 100);
  const dailyKwh = Math.round(panelAreaSqM * 5.2 * (conversionEfficiencyPct / 100) * 0.85);
  const homesPowered = Math.round(dailyKwh / 30);

  // Agrivoltaic microclimate sweet spot peaks around 30–40% shading + nano-coatings/sensors
  const shadingDistance = Math.abs(coverage - 35);
  const shadingFactor = Math.max(0.4, 1 - shadingDistance * 0.012);
  const nanoBoost = input.nanoCoatingEnabled ? 24.5 : 11.0;
  const cropYieldBoostPct = Number((nanoBoost * shadingFactor).toFixed(1));

  // Base open-field yield ~14.0 t/ha lifted by agrivoltaic boost
  const cropYieldTonsPerHa = Number((14.0 * (1 + cropYieldBoostPct / 100)).toFixed(1));
  const totalFarmHarvestTons = Number((cropYieldTonsPerHa * areaHa).toFixed(1));

  return {
    conversionEfficiencyPct,
    dailyKwh,
    homesPowered,
    cropYieldTonsPerHa,
    cropYieldBoostPct,
    totalFarmHarvestTons,
  };
}
