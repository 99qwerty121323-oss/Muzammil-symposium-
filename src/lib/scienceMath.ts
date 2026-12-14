import type { PaperReference, PresentationCategory, ReferenceTag } from '../data/paperContent';

/**
 * Debye-Scherrer crystallite diameter equation (Eq. 1):
 * D = (K * lambda) / (beta * cos(theta))
 * @param fwhmDeg Full-width at half maximum (2-theta degrees)
 * @param twoThetaDeg Diffraction peak position (2-theta degrees)
 * @param k Scherrer shape factor (default 0.90)
 * @param lambdaNm X-ray wavelength in nm (Cu K-alpha = 0.15406 nm)
 */
export function calculateScherrerSize(
  fwhmDeg: number,
  twoThetaDeg: number,
  k = 0.9,
  lambdaNm = 0.15406
): number {
  if (fwhmDeg <= 0 || twoThetaDeg <= 0 || twoThetaDeg >= 180) {
    throw new Error('Invalid diffraction peak parameters');
  }
  const betaRad = (fwhmDeg * Math.PI) / 180;
  const thetaRad = ((twoThetaDeg / 2) * Math.PI) / 180;
  return (k * lambdaNm) / (betaRad * Math.cos(thetaRad));
}

/**
 * Classical LaMer / Gibbs-Thomson nucleation energy barrier:
 * DeltaG* = (16 * pi * gamma^3) / (3 * deltaGv^2)
 * Polyphenol capping lowers surface interfacial energy gamma, reducing DeltaG*.
 */
export function calculateGibbsBarrier(gamma: number, deltaGv: number): number {
  if (gamma <= 0 || deltaGv === 0) {
    throw new Error('Surface energy must be positive and volumetric free energy non-zero');
  }
  return (16 * Math.PI * Math.pow(gamma, 3)) / (3 * Math.pow(deltaGv, 2));
}

/**
 * Computes effective interfacial energy gamma and thermodynamic stage from reaction progress (0..1)
 * and polyphenol concentration (mg GAE/g, 10..150).
 */
export function evaluateLaMerState(progress: number, polyphenolMgGae: number) {
  const p = Math.max(0, Math.min(1, progress));
  const conc = Math.max(10, Math.min(150, polyphenolMgGae));
  // Higher polyphenol concentration lowers interfacial tension gamma from 1.0 down to ~0.48 (normalized)
  const gammaNorm = 1.0 - 0.52 * ((conc - 10) / 140);
  const deltaGvNorm = 0.8 + 0.6 * ((conc - 10) / 140);
  const barrierNorm = calculateGibbsBarrier(gammaNorm, deltaGvNorm) / calculateGibbsBarrier(1.0, 0.8);

  // Classic LaMer supersaturation profile S(t)
  let supersaturation = 0;
  let stage: 1 | 2 | 3 = 1;
  let stageTitle = 'Stage I — Activation & Keto-Enol Electron Transfer';
  if (p < 0.35) {
    stage = 1;
    stageTitle = 'Stage I — Activation & Keto-Enol Electron Transfer';
    supersaturation = (p / 0.35) * 1.15;
  } else if (p < 0.68) {
    stage = 2;
    stageTitle = 'Stage II — Critical Supersaturation (S > S_crit) & Burst Nucleation';
    const local = (p - 0.35) / 0.33;
    supersaturation = 1.15 + Math.sin(local * Math.PI) * 0.65 - local * 0.25;
  } else {
    stage = 3;
    stageTitle = 'Stage III — Ostwald Ripening & Steric Termination';
    const local = (p - 0.68) / 0.32;
    supersaturation = 0.9 - local * 0.45;
  }

  // Zeta potential magnitude improves with polyphenol capping (-18 to -32 mV)
  const zetaPotentialMv = -18 - 14 * ((conc - 10) / 140);
  const predictedDiameterNm = 34 - 21 * ((conc - 10) / 140); // spans 34 nm down to ~13 nm

  return {
    stage,
    stageTitle,
    supersaturation,
    gammaNorm,
    barrierNorm,
    zetaPotentialMv,
    predictedDiameterNm,
  };
}

/**
 * Generates simulated XRD diffractogram curve points for Azadirachta indica ZnO (wurtzite)
 * or Camellia sinensis CuO (monoclinic).
 */
export function generateXrdPattern(
  material: 'zno' | 'cuo',
  fwhmMultiplier = 1.0
): Array<{ twoTheta: number; intensity: number; hkl?: string }> {
  const peaks =
    material === 'zno'
      ? [
          { pos: 31.77, amp: 64, hkl: '(100)' },
          { pos: 34.42, amp: 48, hkl: '(002)' },
          { pos: 36.25, amp: 100, hkl: '(101)' },
          { pos: 47.54, amp: 24, hkl: '(102)' },
          { pos: 56.6, amp: 36, hkl: '(110)' },
          { pos: 62.86, amp: 30, hkl: '(103)' },
          { pos: 67.96, amp: 25, hkl: '(112)' },
        ]
      : [
          { pos: 32.51, amp: 26, hkl: '(110)' },
          { pos: 35.54, amp: 96, hkl: '(-111)' },
          { pos: 38.71, amp: 100, hkl: '(111)' },
          { pos: 48.72, amp: 34, hkl: '(-202)' },
          { pos: 53.49, amp: 16, hkl: '(020)' },
          { pos: 58.26, amp: 20, hkl: '(202)' },
          { pos: 61.53, amp: 28, hkl: '(-113)' },
          { pos: 66.22, amp: 24, hkl: '(-311)' },
        ];

  const sigma = (material === 'zno' ? 0.31 : 0.28) * fwhmMultiplier;
  const points: Array<{ twoTheta: number; intensity: number; hkl?: string }> = [];

  for (let angle = 25; angle <= 75; angle += 0.25) {
    let y = 3.5; // baseline background
    let matchedHkl: string | undefined;
    for (const pk of peaks) {
      const diff = angle - pk.pos;
      y += pk.amp * Math.exp(-(diff * diff) / (2 * sigma * sigma));
      if (Math.abs(diff) < 0.2) matchedHkl = pk.hkl;
    }
    points.push({ twoTheta: Number(angle.toFixed(2)), intensity: Number(y.toFixed(2)), hkl: matchedHkl });
  }
  return points;
}

/**
 * Langmuir adsorption isotherm (Eq. 2a): q_e = (q_max * K_L * C_e) / (1 + K_L * C_e)
 */
export function calculateLangmuirQe(qMax: number, kL: number, ce: number): number {
  if (ce < 0 || qMax < 0 || kL < 0) throw new Error('Parameters must be non-negative');
  return (qMax * kL * ce) / (1 + kL * ce);
}

/**
 * Hall dimensionless separation factor (Eq. 2b): R_L = 1 / (1 + K_L * C_0)
 */
export function calculateSeparationFactorRL(kL: number, c0: number): number {
  if (kL < 0 || c0 < 0) throw new Error('Parameters must be non-negative');
  return 1 / (1 + kL * c0);
}

/**
 * Pseudo-second-order adsorption kinetics (Eq. 3):
 * q_t = (k_2 * q_e^2 * t) / (1 + k_2 * q_e * t)
 * and linearized t / q_t = 1/(k_2 * q_e^2) + t / q_e
 */
export function calculatePseudoSecondOrder(
  tMin: number,
  qe: number,
  k2: number
): { qt: number; tOverQt: number } {
  if (tMin <= 0 || qe <= 0 || k2 <= 0) {
    return { qt: 0, tOverQt: 1 / (k2 * qe * qe) };
  }
  const qt = (k2 * qe * qe * tMin) / (1 + k2 * qe * tMin);
  const tOverQt = 1 / (k2 * qe * qe) + tMin / qe;
  return { qt, tOverQt };
}

/**
 * Converts wavelength (nm) to photon energy (eV): E = 1239.84 / lambda
 */
export function wavelengthToEv(wavelengthNm: number): number {
  if (wavelengthNm <= 0) throw new Error('Wavelength must be positive');
  return 1239.84 / wavelengthNm;
}

/**
 * Checks whether incident wavelength excites electron-hole pairs across bandgap Eg (eV).
 */
export function canExciteBandgap(wavelengthNm: number, bandgapEv: number): boolean {
  return wavelengthToEv(wavelengthNm) >= bandgapEv;
}

/**
 * First-order photocatalytic degradation kinetics (Eq. 4):
 * C_t / C_0 = exp(-k_app * t), ln(C_0 / C_t) = k_app * t
 */
export function calculatePhotocatalyticDecay(c0: number, kAppPerMin: number, tMin: number): number {
  if (c0 < 0 || kAppPerMin < 0 || tMin < 0) throw new Error('Inputs must be non-negative');
  return c0 * Math.exp(-kAppPerMin * tMin);
}

/**
 * Folin–Ciocalteu Total Phenolic Content calibration at 765 nm:
 * Linear Beer-Lambert calibration: Abs_765 = 0.0085 * TPC + 0.024
 * Inverse: TPC (mg GAE/g) = (Abs_765 - 0.024) / 0.0085
 */
export function calculateTpcFromAbsorbance(abs765: number): number {
  return Math.max(0, (abs765 - 0.024) / 0.0085);
}

export function calculateAbsorbanceFromTpc(tpcMgGae: number): number {
  return 0.0085 * tpcMgGae + 0.024;
}

/**
 * Filters bibliography references by tag and search string.
 */
export function filterReferences(
  refs: PaperReference[],
  activeTag: ReferenceTag | 'All',
  query: string
): PaperReference[] {
  const q = query.trim().toLowerCase();
  return refs.filter((ref) => {
    const tagMatch = activeTag === 'All' || ref.tags.includes(activeTag);
    const textMatch =
      !q ||
      ref.citation.toLowerCase().includes(q) ||
      ref.doi.toLowerCase().includes(q) ||
      String(ref.year).includes(q) ||
      `[${ref.num}]`.includes(q);
    return tagMatch && textMatch;
  });
}

export interface ModuleItem {
  id: string;
  sectionNumber: string;
  category: Exclude<PresentationCategory, 'all'>;
  title: string;
}

export function isSectionVisibleForCategory(
  sectionCategory: Exclude<PresentationCategory, 'all'>,
  activeCategory: PresentationCategory
): boolean {
  return activeCategory === 'all' || sectionCategory === activeCategory;
}
