import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScherrerSize,
  calculateGibbsBarrier,
  evaluateLaMerState,
  generateXrdPattern,
  calculateLangmuirQe,
  calculateSeparationFactorRL,
  calculatePseudoSecondOrder,
  wavelengthToEv,
  canExciteBandgap,
  calculatePhotocatalyticDecay,
  calculateTpcFromAbsorbance,
  calculateAbsorbanceFromTpc,
  filterReferences,
  isSectionVisibleForCategory,
} from './scienceMath';
import { PAPER_REFERENCES } from '../data/paperContent';

test('Debye-Scherrer equation reproduces Azadirachta indica ZnO 12.77 nm crystallite size', () => {
  // At 2-theta = 36.25 deg, FWHM ~ 0.654 deg gives D ~ 12.77 nm with K=0.90, lambda=0.15406 nm
  const d = calculateScherrerSize(0.654, 36.25, 0.9, 0.15406);
  assert.ok(Math.abs(d - 12.77) < 0.15, `Expected ~12.77 nm, got ${d}`);
});

test('Gibbs nucleation barrier decreases when polyphenol capping lowers interfacial energy gamma', () => {
  const bareBarrier = calculateGibbsBarrier(1.0, 1.0);
  const cappedBarrier = calculateGibbsBarrier(0.6, 1.0);
  assert.ok(cappedBarrier < bareBarrier);

  const lowPoly = evaluateLaMerState(0.5, 20);
  const highPoly = evaluateLaMerState(0.5, 130);
  assert.ok(highPoly.barrierNorm < lowPoly.barrierNorm);
  assert.ok(highPoly.predictedDiameterNm < lowPoly.predictedDiameterNm);
  assert.equal(lowPoly.stage, 2);
});

test('XRD diffractogram generator outputs expected peaks for ZnO and CuO', () => {
  const zno = generateXrdPattern('zno');
  const peak = zno.reduce((a, b) => (b.intensity > a.intensity ? b : a));
  assert.ok(Math.abs(peak.twoTheta - 36.25) <= 0.25);

  const cuo = generateXrdPattern('cuo');
  const cuoPeak = cuo.reduce((a, b) => (b.intensity > a.intensity ? b : a));
  assert.ok(Math.abs(cuoPeak.twoTheta - 38.71) <= 0.3);
});

test('Langmuir isotherm, separation factor RL, and pseudo-second-order kinetics validate chemisorption', () => {
  // Green tea nZVI-biochar Pb2+ q_max = 288.18 mg/g
  const qe = calculateLangmuirQe(288.18, 0.142, 100);
  assert.ok(qe > 260 && qe < 288.18);

  const rl = calculateSeparationFactorRL(0.142, 50);
  assert.ok(rl > 0 && rl < 1, 'Favorable adsorption requires 0 < RL < 1');

  const k = calculatePseudoSecondOrder(60, 288.18, 0.0048);
  assert.ok(k.qt > 280 && k.qt <= 288.18);
  assert.ok(k.tOverQt > 0);
});

test('Photocatalytic Urbach bandgap narrowing enables visible light (420 nm) excitation for 2.95 eV ZnO', () => {
  const e420 = wavelengthToEv(420);
  assert.ok(Math.abs(e420 - 2.952) < 0.02);
  assert.equal(canExciteBandgap(420, 2.95), true);
  assert.equal(canExciteBandgap(420, 3.37), false);

  const c60 = calculatePhotocatalyticDecay(100, 0.03, 60);
  assert.ok(c60 < 20 && c60 > 10);
});

test('Folin-Ciocalteu TPC calibration round-trips absorbance and mg GAE/g', () => {
  const abs = calculateAbsorbanceFromTpc(75);
  const tpc = calculateTpcFromAbsorbance(abs);
  assert.ok(Math.abs(tpc - 75) < 1e-6);
});

test('Reference filtering and judge category visibility work accurately', () => {
  assert.equal(PAPER_REFERENCES.length, 12);
  const coreShell = filterReferences(PAPER_REFERENCES, 'Core-Shell', '');
  assert.equal(coreShell.length, 2);
  const subramanian = filterReferences(PAPER_REFERENCES, 'All', '2026');
  assert.equal(subramanian.length, 1);
  assert.equal(subramanian[0].num, 8);

  assert.equal(isSectionVisibleForCategory('synthesis', 'all'), true);
  assert.equal(isSectionVisibleForCategory('synthesis', 'remediation'), false);
  assert.equal(isSectionVisibleForCategory('engineering', 'engineering'), true);
});
