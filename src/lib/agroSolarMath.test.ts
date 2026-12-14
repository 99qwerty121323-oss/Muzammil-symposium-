import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CROP_YIELD_PROGRESSION,
  DEFAULT_AGRO_SIM,
  EFFICIENCY_PROGRESSION,
  JV_CURVE_DATA,
  simulateAgroPhotovoltaic,
} from './agroSolarMath';

test('poster efficiency and crop yield milestones match reported values', () => {
  assert.equal(EFFICIENCY_PROGRESSION[EFFICIENCY_PROGRESSION.length - 1].value, 24.2);
  assert.equal(CROP_YIELD_PROGRESSION[CROP_YIELD_PROGRESSION.length - 1].value, 17.5);
  assert.ok(JV_CURVE_DATA[0].nanoCurrent > JV_CURVE_DATA[0].convCurrent);
});

test('nano-coated agrivoltaic mode lifts solar efficiency from 16% to 24.2% and boosts harvest', () => {
  const withNano = simulateAgroPhotovoltaic({
    ...DEFAULT_AGRO_SIM,
    nanoCoatingEnabled: true,
  });
  const withoutNano = simulateAgroPhotovoltaic({
    ...DEFAULT_AGRO_SIM,
    nanoCoatingEnabled: false,
  });

  assert.equal(withNano.conversionEfficiencyPct, 24.2);
  assert.equal(withoutNano.conversionEfficiencyPct, 16.0);
  assert.ok(withNano.dailyKwh > withoutNano.dailyKwh);
  assert.ok(withNano.cropYieldBoostPct >= 22);
  assert.ok(withNano.cropYieldTonsPerHa > withoutNano.cropYieldTonsPerHa);
});
