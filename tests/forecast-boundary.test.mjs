import assert from 'node:assert/strict';
import test from 'node:test';
import { forecastWait, runForecastAgent } from '../src/agents/forecast.ts';
import { SCENARIO_STAGES } from '../src/data/scenario.ts';

const stage = SCENARIO_STAGES.baseline;
const record = {
  ...stage.records[0],
  waitingWeeksHistory: [6.7, 6.8, 6.9, 7, 7.1, 7.2],
};

test('a crossing exactly at week eight is included in the planning horizon', () => {
  const result = runForecastAgent({
    ...stage,
    records: [record],
    seasonalFactorBySpecialty: { ...stage.seasonalFactorBySpecialty, [record.specialtyId]: 1 },
  });
  assert.match(result.summary, /^1 of 1 /);
  assert.equal(forecastWait(record, 1).weeksUntilLimit, 8);
});

test('a crossing just beyond the horizon still rounds up', () => {
  const waitingWeeksHistory = record.waitingWeeksHistory.map(value => value - 0.001);
  assert.equal(forecastWait({ ...record, waitingWeeksHistory }, 1).weeksUntilLimit, 9);
});
