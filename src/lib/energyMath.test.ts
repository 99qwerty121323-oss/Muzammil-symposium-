import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEnergySummary,
  DEFAULT_SIMULATOR_INPUT,
  filterAndSortSources,
  getTimeSeries,
  simulatePlantOutput,
} from './energyMath';

test('getTimeSeries returns 12 intervals for daily and monthly timeframes', () => {
  const daily = getTimeSeries('daily', 'all');
  const monthly = getTimeSeries('monthly', 'all');
  assert.equal(daily.length, 12);
  assert.equal(monthly.length, 12);
  assert.equal(daily[0].label, '00:00');
  assert.equal(monthly[0].label, 'Jan');
});

test('source filter isolates selected source and zeroes others', () => {
  const solarOnly = getTimeSeries('daily', 'solar');
  for (const pt of solarOnly) {
    assert.equal(pt.wind, 0);
    assert.equal(pt.hydro, 0);
    assert.equal(pt.bioenergy, 0);
    assert.equal(pt.total, pt.solar);
  }
});

test('computeEnergySummary calculates accurate breakdown percentages summing to 100%', () => {
  const summary = computeEnergySummary('daily', 'all');
  assert.equal(summary.unit, 'MWh');
  assert.ok(summary.totalOutput > 8000);
  const sumPct = summary.breakdown.reduce((acc, item) => acc + item.sharePct, 0);
  assert.ok(Math.abs(sumPct - 100) <= 0.3, `Expected ~100%, got ${sumPct}`);
});

test('simulatePlantOutput scales generation upward with solar capacity and weather factor', () => {
  const base = simulatePlantOutput(DEFAULT_SIMULATOR_INPUT);
  const boosted = simulatePlantOutput({
    ...DEFAULT_SIMULATOR_INPUT,
    solarMw: 800,
    weatherFactorPct: 100,
  });
  assert.ok(boosted.dailyMwh > base.dailyMwh);
  assert.ok(boosted.homesPowered > base.homesPowered);
  assert.ok(boosted.co2AvoidedTonnesYear > base.co2AvoidedTonnesYear);
});

test('filterAndSortSources searches by keyword and sorts numerically', () => {
  const summary = computeEnergySummary('monthly', 'all');
  const windOnly = filterAndSortSources(summary.breakdown, 'wind', 'output', false);
  assert.equal(windOnly.length, 1);
  assert.equal(windOnly[0].id, 'wind');

  const cheapestFirst = filterAndSortSources(summary.breakdown, '', 'costPerMwh', true);
  assert.equal(cheapestFirst[0].id, 'solar');
  assert.equal(cheapestFirst[cheapestFirst.length - 1].id, 'bioenergy');
});
